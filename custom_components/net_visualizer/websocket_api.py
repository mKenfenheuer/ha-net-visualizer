"""WebSocket commands used by the panel."""

from __future__ import annotations

import logging
import time
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback

from . import sources
from .const import DOMAIN
from .ping import async_ping
from .topology import build_topology

_LOGGER = logging.getLogger(__name__)


@callback
def async_register_commands(hass: HomeAssistant) -> None:
    """Register the WebSocket commands."""
    websocket_api.async_register_command(hass, ws_topology)
    websocket_api.async_register_command(hass, ws_ping)
    websocket_api.async_register_command(hass, ws_node_details)


def _runtime(hass: HomeAssistant) -> Any:
    for entry in hass.config_entries.async_entries(DOMAIN):
        runtime = getattr(entry, "runtime_data", None)
        if runtime is not None:
            return runtime
    return None


async def async_snapshot(hass: HomeAssistant, deep: bool) -> dict[str, Any]:
    """Collect all sources and build a topology snapshot."""
    started = time.monotonic()
    runtime = _runtime(hass)
    status: dict[str, Any] = {}

    zigbee_devices: list[dict[str, Any]] = []
    zigbee_network: dict[str, Any] = {}
    if sources.loaded(hass, "zha"):
        try:
            zigbee_devices, zigbee_network = sources.zha_devices(hass)
            status["zha"] = {"available": True, "devices": len(zigbee_devices)}
        except Exception as err:  # noqa: BLE001 - ZHA internals may change
            _LOGGER.warning("Could not read ZHA devices: %s", err)
            status["zha"] = {"available": False, "error": str(err)}
    else:
        status["zha"] = {"available": False, "error": "not_loaded"}

    matter_nodes: list[dict[str, Any]] = []
    matter_ids: dict[int, str] = {}
    if sources.loaded(hass, "matter"):
        try:
            matter_nodes = sources.matter_nodes(hass)
            matter_ids = sources.matter_device_ids(hass)
            status["matter"] = {"available": True, "nodes": len(matter_nodes)}
        except Exception as err:  # noqa: BLE001 - Matter internals may change
            _LOGGER.warning("Could not read Matter nodes: %s", err)
            status["matter"] = {"available": False, "error": str(err)}
    else:
        status["matter"] = {"available": False, "error": "not_loaded"}

    datasets: list[dict[str, Any]] = []
    if sources.loaded(hass, "thread"):
        try:
            datasets = await sources.thread_datasets(hass)
        except Exception as err:  # noqa: BLE001
            _LOGGER.debug("Could not read Thread datasets", exc_info=True)
            status["thread_datasets"] = {"available": False, "error": str(err)}
    routers = list(runtime.routers.routers.values()) if runtime else []
    status["thread"] = {
        "available": sources.loaded(hass, "thread"),
        "border_routers": len(routers),
        "datasets": len(datasets),
        **({"error": runtime.routers.error} if runtime and runtime.routers.error else {}),
    }

    otbr: dict[str, Any] | None = None
    if runtime and runtime.otbr is not None:
        otbr = await runtime.otbr.async_get(deep)
        status["otbr"] = {
            "available": not otbr.get("error") or bool(otbr.get("node")),
            "api": otbr.get("api"),
            "routers": len(otbr.get("routers") or []),
            "devices": len(otbr.get("devices") or []),
            "fetched_at": otbr.get("fetched_at"),
            **({"error": otbr["error"]} if otbr.get("error") else {}),
        }
    else:
        status["otbr"] = {"available": False, "error": "not_configured"}

    meta = sources.device_meta(hass, {"zha", "matter"})
    snapshot = await hass.async_add_executor_job(
        lambda: build_topology(
            hub_name=hass.config.location_name or "Home Assistant",
            zigbee_devices=zigbee_devices,
            zigbee_network=zigbee_network,
            matter_nodes=matter_nodes,
            matter_device_ids=matter_ids,
            border_routers=routers,
            datasets=datasets,
            otbr=otbr,
            device_meta=meta,
            sources=status,
        )
    )
    snapshot["generated_at"] = time.time()
    snapshot["duration_ms"] = round((time.monotonic() - started) * 1000)
    return snapshot


@websocket_api.websocket_command(
    {
        vol.Required("type"): "net_visualizer/topology",
        vol.Optional("deep", default=False): bool,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_topology(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return the current topology snapshot."""
    connection.send_result(msg["id"], await async_snapshot(hass, msg["deep"]))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "net_visualizer/ping",
        vol.Required("node_id"): str,
        vol.Optional("method"): vol.In(["icmp", "read"]),
        vol.Optional("address"): str,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_ping(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Ping a single node."""
    connection.send_result(
        msg["id"],
        await async_ping(hass, msg["node_id"], msg.get("method"), msg.get("address")),
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "net_visualizer/node_details",
        vol.Required("node_id"): str,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_node_details(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Return the raw data the integration has for a node."""
    node_id: str = msg["node_id"]
    raw: dict[str, Any] | None = None
    try:
        if node_id.startswith("zigbee:"):
            raw = sources.zha_device_raw(hass, node_id.removeprefix("zigbee:"))
        elif node_id.startswith("matter:"):
            raw = sources.matter_node_raw(hass, int(node_id.removeprefix("matter:")))
    except Exception as err:  # noqa: BLE001
        connection.send_error(msg["id"], "source_unavailable", str(err))
        return
    connection.send_result(msg["id"], {"node_id": node_id, "raw": raw})
