"""Reachability tests for single devices.

* Zigbee: read ``zcl_version`` from the Basic cluster, bypassing the cache.
  Devices without a Basic cluster get a ZDO Node Descriptor request.
* Matter: ``ping_node`` of the Matter server (ICMP from the server to every
  known address), or an uncached attribute read.
* Other Thread / IP nodes: ICMP echo from the Home Assistant host.
"""

from __future__ import annotations

import asyncio
import ipaddress
import re
import time
from typing import Any

from homeassistant.core import HomeAssistant

from .sources import matter_client, zha_gateway

ZIGBEE_TIMEOUT = 15
MATTER_TIMEOUT = 30
ICMP_TIMEOUT = 5

_ICMP_TIME = re.compile(r"time[=<]\s*([\d.]+)\s*ms")


def _result(
    success: bool,
    started: float,
    method: str,
    *,
    error: str | None = None,
    details: Any = None,
) -> dict[str, Any]:
    return {
        "success": success,
        "rtt_ms": round((time.monotonic() - started) * 1000, 1),
        "method": method,
        "error": error,
        "details": details,
    }


async def async_ping(
    hass: HomeAssistant,
    node_id: str,
    method: str | None = None,
    address: str | None = None,
) -> dict[str, Any]:
    """Ping a topology node and return the result."""
    if node_id == "hub":
        return _result(True, time.monotonic(), "local")
    if node_id.startswith("zigbee:"):
        return await _ping_zigbee(hass, node_id.removeprefix("zigbee:"))
    if node_id.startswith("matter:"):
        return await _ping_matter(hass, int(node_id.removeprefix("matter:")), method)
    if address:
        return await _ping_icmp(address)
    return _result(
        False, time.monotonic(), "none", error="No address known for this device"
    )


async def _ping_zigbee(hass: HomeAssistant, ieee: str) -> dict[str, Any]:
    from zigpy.types import EUI64  # noqa: PLC0415 - only present with ZHA

    started = time.monotonic()
    try:
        gateway = zha_gateway(hass)
    except Exception as err:  # noqa: BLE001
        return _result(False, started, "zcl", error=f"ZHA not available: {err}")
    device = gateway.devices.get(EUI64.convert(ieee))
    if device is None:
        return _result(False, started, "zcl", error="Device unknown to ZHA")
    if getattr(device, "is_coordinator", False):
        return _result(True, started, "local")
    zigpy_device = device.device

    cluster = None
    for endpoint_id, endpoint in zigpy_device.endpoints.items():
        if endpoint_id == 0:
            continue
        cluster = endpoint.in_clusters.get(0x0000)
        if cluster is not None:
            break

    started = time.monotonic()
    try:
        async with asyncio.timeout(ZIGBEE_TIMEOUT):
            if cluster is not None:
                success, failure = await cluster.read_attributes(
                    ["zcl_version"], allow_cache=False
                )
                details = {
                    "endpoint": cluster.endpoint.endpoint_id,
                    "cluster": "basic",
                    "attribute": "zcl_version",
                    "value": _plain(success.get("zcl_version")),
                    "status": _plain(failure.get("zcl_version")),
                }
                # An unsupported-attribute status still proves a round trip.
                return _result(True, started, "zcl", details=details)
            await zigpy_device.zdo.Node_Desc_req(zigpy_device.nwk)
            return _result(True, started, "zdo", details={"request": "Node_Desc_req"})
    except TimeoutError:
        return _result(False, started, "zcl", error="Timeout")
    except Exception as err:  # noqa: BLE001 - zigpy raises many delivery errors
        return _result(False, started, "zcl", error=str(err) or type(err).__name__)


async def _ping_matter(
    hass: HomeAssistant, node_id: int, method: str | None
) -> dict[str, Any]:
    started = time.monotonic()
    try:
        client = matter_client(hass)
    except Exception as err:  # noqa: BLE001
        return _result(False, started, "matter", error=f"Matter not available: {err}")
    try:
        async with asyncio.timeout(MATTER_TIMEOUT):
            if method == "read":
                started = time.monotonic()
                value = await client.read_attribute(node_id, "0/40/1")
                return _result(
                    True,
                    started,
                    "read",
                    details={"attribute": "0/40/1 (VendorName)", "value": _plain(value)},
                )
            started = time.monotonic()
            result = await client.ping_node(node_id)
    except TimeoutError:
        return _result(False, started, method or "icmp", error="Timeout")
    except Exception as err:  # noqa: BLE001 - client raises server side errors
        return _result(False, started, method or "icmp", error=str(err) or type(err).__name__)
    addresses = {str(k): bool(v) for k, v in dict(result or {}).items()}
    return _result(
        any(addresses.values()),
        started,
        "icmp",
        details={"addresses": addresses},
        error=None if any(addresses.values()) else "No address answered",
    )


async def _ping_icmp(address: str) -> dict[str, Any]:
    started = time.monotonic()
    try:
        ip = ipaddress.ip_address(address.split("%", 1)[0])
    except ValueError:
        return _result(False, started, "icmp", error=f"Invalid address {address}")
    command = ["ping", "-c", "1", "-W", str(ICMP_TIMEOUT)]
    if ip.version == 6:
        command.insert(1, "-6")
    command.append(address)
    try:
        proc = await asyncio.create_subprocess_exec(
            *command,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.STDOUT,
        )
        async with asyncio.timeout(ICMP_TIMEOUT + 2):
            output, _ = await proc.communicate()
    except (OSError, TimeoutError) as err:
        return _result(False, started, "icmp", error=str(err) or "Timeout")
    text = output.decode(errors="replace")
    result = _result(
        proc.returncode == 0,
        started,
        "icmp",
        details={"address": address},
        error=None if proc.returncode == 0 else text.strip().splitlines()[-1:] or None,
    )
    if match := _ICMP_TIME.search(text):
        result["rtt_ms"] = float(match.group(1))
    if isinstance(result["error"], list):
        result["error"] = result["error"][0] if result["error"] else "No reply"
    return result


def _plain(value: Any) -> Any:
    if value is None or isinstance(value, (str, int, float, bool)):
        return value
    if hasattr(value, "name"):
        return value.name
    return str(value)
