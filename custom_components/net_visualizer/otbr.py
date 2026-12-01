"""Read Thread mesh diagnostics from the OpenThread Border Router REST API.

Two API generations exist:

* Legacy (ot-br-posix up to early 2025): ``GET /diagnostics`` returns
  PascalCase diagnostic TLVs of all routers in one call.
* Current: tasks are posted to ``/api/actions`` and results read from
  ``/api/devices`` and ``/api/diagnostics`` (JSON:API, camelCase).

Both are normalised to::

    {
        "node": {"ext_address", "rloc16", "ext_pan_id", "network_name", ...},
        "routers": [{"ext_address", "rloc16", "route": [...], "children": [...]}],
        "devices": [{"ext_address", "role", "hostname", "mode", "ip_addresses"}],
        "api": "legacy" | "actions" | None,
        "error": str | None,
    }
"""

from __future__ import annotations

import asyncio
import logging
import time
from typing import Any

import aiohttp

from .const import OTBR_CACHE_SECONDS, OTBR_REQUEST_TIMEOUT
from .topology.model import to_int

_LOGGER = logging.getLogger(__name__)

JSONAPI = "application/vnd.api+json"
TASK_DONE = {"completed", "stopped", "failed"}


class OtbrError(Exception):
    """Raised when the border router REST API fails."""


def _ci(data: Any, *names: str) -> Any:
    """Case-insensitive dict lookup across several candidate names."""
    if not isinstance(data, dict):
        return None
    lowered = {str(k).lower(): v for k, v in data.items()}
    for name in names:
        if name.lower() in lowered:
            return lowered[name.lower()]
    return None


def _ext(value: Any) -> str | None:
    if isinstance(value, str):
        text = value.lower().replace(":", "")
        return text if len(text) == 16 else None
    if isinstance(value, int):
        return f"{value:016x}"
    return None


def _mode(data: Any) -> dict[str, Any]:
    return {
        "rx_on_when_idle": _ci(data, "rxOnWhenIdle"),
        "full_thread_device": _ci(data, "fullThreadDevice", "DeviceType"),
        "full_network_data": _ci(data, "fullNetworkData", "NetworkData"),
    }


def normalise_node(data: dict[str, Any]) -> dict[str, Any]:
    """Normalise the ``/node`` (or ``/api/node``) document."""
    leader = _ci(data, "leaderData") or {}
    rloc = to_int(_ci(data, "rloc16"))
    return {
        "ext_address": _ext(_ci(data, "extAddress")),
        "rloc16": rloc,
        "rloc16_hex": None if rloc is None else f"0x{rloc:04X}",
        "ext_pan_id": (_ci(data, "extPanId") or "").lower() or None,
        "network_name": _ci(data, "networkName"),
        "state": _ci(data, "state"),
        "routers": to_int(_ci(data, "numOfRouter", "numOfRouters", "routerCount")),
        "border_agent_id": _ci(data, "baId"),
        "rloc_address": _ci(data, "rlocAddress"),
        "partition_id": _ci(leader, "partitionId"),
        "leader_router_id": _ci(leader, "leaderRouterId"),
    }


def normalise_diagnostic(data: dict[str, Any]) -> dict[str, Any]:
    """Normalise one network diagnostic entry (legacy or current)."""
    route = _ci(data, "route") or {}
    route_data = _ci(route, "routeData") or []
    leader = _ci(data, "leaderData") or {}
    return {
        "ext_address": _ext(_ci(data, "extAddress")),
        "rloc16": to_int(_ci(data, "rloc16")),
        "mode": _mode(_ci(data, "mode") or {}),
        "partition_id": _ci(leader, "partitionId"),
        "ip_addresses": _ci(data, "ip6AddressList", "ipv6Addresses") or [],
        "route": [
            {
                "router_id": to_int(_ci(r, "routeId", "routerId")),
                "lq_in": to_int(_ci(r, "linkQualityIn")),
                "lq_out": to_int(_ci(r, "linkQualityOut")),
                "cost": to_int(_ci(r, "routeCost")),
            }
            for r in route_data
        ],
        "children": [
            {
                "child_id": to_int(_ci(c, "childId")),
                "timeout": to_int(_ci(c, "timeout")),
                "link_quality": to_int(_ci(c, "linkQuality")),
                "mode": _mode(_ci(c, "mode") or {}),
            }
            for c in _ci(data, "childTable") or []
        ],
    }


class OtbrClient:
    """Small client for the border router REST API with a result cache."""

    def __init__(self, session: aiohttp.ClientSession, url: str) -> None:
        """Initialise the client."""
        self._session = session
        self._url = url.rstrip("/")
        self._cache: dict[str, Any] | None = None
        self._cache_time = 0.0
        self._lock = asyncio.Lock()

    async def _request(
        self, method: str, path: str, *, json_body: Any = None, jsonapi: bool = False
    ) -> Any:
        headers = {"Accept": JSONAPI if jsonapi else "application/json"}
        if json_body is not None:
            headers["Content-Type"] = JSONAPI if jsonapi else "application/json"
        try:
            async with asyncio.timeout(OTBR_REQUEST_TIMEOUT):
                async with self._session.request(
                    method, f"{self._url}{path}", json=json_body, headers=headers
                ) as resp:
                    if resp.status == 404:
                        raise OtbrError(f"{path} not found")
                    if resp.status >= 400:
                        raise OtbrError(f"{path} returned HTTP {resp.status}")
                    return await resp.json(content_type=None)
        except (aiohttp.ClientError, TimeoutError) as err:
            raise OtbrError(f"{path}: {err}") from err

    async def async_node(self) -> dict[str, Any]:
        """Return the border router's own node information."""
        return normalise_node(await self._request("GET", "/node"))

    async def async_get(self, deep: bool) -> dict[str, Any]:
        """Return node info, plus mesh diagnostics when ``deep`` is set.

        Deep results are cached because a mesh-wide query takes several
        seconds and sends traffic to every router.
        """
        async with self._lock:
            now = time.monotonic()
            if not deep and self._cache is not None:
                return self._cache
            if (
                deep
                and self._cache is not None
                and self._cache.get("api")
                and now - self._cache_time < OTBR_CACHE_SECONDS / 10
            ):
                return self._cache
            result: dict[str, Any] = {
                "node": {},
                "routers": [],
                "devices": [],
                "api": None,
                "error": None,
                "fetched_at": time.time(),
            }
            try:
                result["node"] = await self.async_node()
            except OtbrError as err:
                result["error"] = str(err)
                self._cache, self._cache_time = result, now
                return result
            if deep:
                try:
                    await self._async_legacy(result)
                except OtbrError as legacy_err:
                    _LOGGER.debug("Legacy OTBR diagnostics unavailable: %s", legacy_err)
                    try:
                        await self._async_actions(result)
                    except OtbrError as err:
                        result["error"] = str(err)
            elif self._cache is not None:
                # Keep the last deep result, refresh only the node info.
                for key in ("routers", "devices", "api"):
                    result[key] = self._cache.get(key)
            self._cache, self._cache_time = result, now
            return result

    async def _async_legacy(self, result: dict[str, Any]) -> None:
        data = await self._request("GET", "/diagnostics")
        if not isinstance(data, list):
            raise OtbrError("unexpected /diagnostics payload")
        for entry in data:
            diag = normalise_diagnostic(entry)
            if diag["route"]:
                result["routers"].append(diag)
            if diag["ext_address"]:
                result["devices"].append(
                    {
                        "ext_address": diag["ext_address"],
                        "role": "router" if diag["route"] else "child",
                        "mode": diag["mode"],
                        "ip_addresses": diag["ip_addresses"],
                    }
                )
        result["api"] = "legacy"

    async def _async_task(self, task: dict[str, Any], timeout: float) -> dict[str, Any]:
        posted = await self._request(
            "POST", "/api/actions", json_body={"data": [task]}, jsonapi=True
        )
        items = (posted or {}).get("data") or []
        if not items or "id" not in items[0]:
            raise OtbrError("border router did not accept the task")
        task_id = items[0]["id"]
        deadline = time.monotonic() + timeout
        while time.monotonic() < deadline:
            current = await self._request("GET", f"/api/actions/{task_id}", jsonapi=True)
            item = (current or {}).get("data") or {}
            status = (item.get("attributes") or {}).get("status")
            if status in TASK_DONE:
                return item
            await asyncio.sleep(1)
        return {"attributes": {"status": "timeout"}}

    async def _async_actions(self, result: dict[str, Any]) -> None:
        started = time.time()
        await self._async_task(
            {
                "type": "updateDeviceCollectionTask",
                "attributes": {
                    "maxAge": 30,
                    "maxRetries": 3,
                    "deviceCount": max(result["node"].get("routers") or 0, 10),
                    "timeout": 60,
                },
            },
            timeout=65,
        )
        devices = await self._request("GET", "/api/devices", jsonapi=True)
        routers: list[str] = []
        for item in (devices or {}).get("data") or []:
            attrs = item.get("attributes") or {}
            ext = _ext(attrs.get("extAddress") or item.get("id"))
            if not ext:
                continue
            role = (attrs.get("role") or "").lower()
            result["devices"].append(
                {
                    "ext_address": ext,
                    "role": role,
                    "hostname": attrs.get("hostname"),
                    "mode": _mode(attrs.get("mode") or {}),
                    "ip_addresses": attrs.get("omrIpv6Address") or [],
                }
            )
            if role in ("leader", "router") or item.get("type") == "threadBorderRouter":
                routers.append(ext)
        result["api"] = "actions"

        # Ask every router for its route and child table, in parallel.
        tasks = [
            self._async_task(
                {
                    "type": "getNetworkDiagnosticTask",
                    "attributes": {
                        "destination": ext,
                        "types": ["extAddress", "rloc16", "route", "childTable"],
                        "timeout": 20,
                    },
                },
                timeout=25,
            )
            for ext in routers
        ]
        await asyncio.gather(*tasks, return_exceptions=True)
        diagnostics = await self._request("GET", "/api/diagnostics", jsonapi=True)
        seen: set[str] = set()
        # Newest first so stale results of earlier runs are ignored.
        for item in sorted(
            (diagnostics or {}).get("data") or [],
            key=lambda i: (i.get("attributes") or {}).get("created") or "",
            reverse=True,
        ):
            if item.get("type") != "threadNetworkDiagnostic":
                continue
            diag = normalise_diagnostic(item.get("attributes") or {})
            if not diag["ext_address"] or diag["ext_address"] in seen:
                continue
            seen.add(diag["ext_address"])
            if diag["route"] or diag["children"]:
                result["routers"].append(diag)
        _LOGGER.debug(
            "OTBR actions diagnostics: %d devices, %d routers in %.1fs",
            len(result["devices"]),
            len(result["routers"]),
            time.time() - started,
        )
