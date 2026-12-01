"""Collect raw data from ZHA, Matter, Thread and the OTBR integration.

ZHA and Matter expose no public Python API for other integrations, so this
module reaches into their helpers. Every access is wrapped: if an
integration is missing, not loaded, or its internals changed, the snapshot
still builds and ``sources`` explains what is missing.
"""

from __future__ import annotations

from dataclasses import asdict, is_dataclass
import logging
import re
from typing import Any

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import (
    area_registry as ar,
    device_registry as dr,
    entity_registry as er,
)
from homeassistant.helpers.json import json_bytes
from homeassistant.util.json import json_loads

_LOGGER = logging.getLogger(__name__)

MATTER_DEVICE_ID = re.compile(r"deviceid_([0-9A-Fa-f]+)-([0-9A-Fa-f]+)-MatterNodeDevice$")

# Clusters on endpoint 0 the topology needs (kept small for the snapshot).
MATTER_CLUSTERS = {"40", "49", "51", "53", "54", "55"}

ICON_DOMAINS = [
    "light",
    "switch",
    "cover",
    "climate",
    "lock",
    "fan",
    "media_player",
    "vacuum",
    "valve",
    "siren",
    "binary_sensor",
    "sensor",
    "button",
]


def loaded(hass: HomeAssistant, domain: str) -> bool:
    """Return True if a config entry of ``domain`` is loaded."""
    return any(
        entry.state is ConfigEntryState.LOADED
        for entry in hass.config_entries.async_entries(domain)
    )


# -- Registries ----------------------------------------------------------


@callback
def device_meta(hass: HomeAssistant, domains: set[str]) -> dict[str, dict[str, Any]]:
    """Return name/area/model and an icon hint for devices of ``domains``."""
    dev_reg = dr.async_get(hass)
    area_reg = ar.async_get(hass)
    ent_reg = er.async_get(hass)
    devices = {
        device.id: device
        for domain in domains
        for entry in hass.config_entries.async_entries(domain)
        for device in dr.async_entries_for_config_entry(dev_reg, entry.entry_id)
    }
    result: dict[str, dict[str, Any]] = {}
    for device in devices.values():
        area = area_reg.async_get_area(device.area_id) if device.area_id else None
        result[device.id] = {
            "name": device.name_by_user or device.name,
            "manufacturer": device.manufacturer,
            "model": device.model,
            "sw_version": device.sw_version,
            "area_id": device.area_id,
            "area_name": area.name if area else None,
            "icon_hint": _icon_hint(er.async_entries_for_device(ent_reg, device.id)),
        }
    return result


def _icon_hint(entries: list[er.RegistryEntry]) -> str | None:
    best: tuple[int, str] | None = None
    for entry in entries:
        if entry.disabled_by or entry.entity_category is not None:
            continue
        if entry.domain not in ICON_DOMAINS:
            continue
        rank = ICON_DOMAINS.index(entry.domain)
        hint = entry.domain
        device_class = entry.device_class or entry.original_device_class
        if device_class:
            hint = f"{entry.domain}.{device_class}"
        if best is None or rank < best[0]:
            best = (rank, hint)
    return best[1] if best else None


# -- ZHA -----------------------------------------------------------------


def zha_gateway(hass: HomeAssistant) -> Any:
    """Return the ZHA gateway (zha library ``Gateway``) or raise."""
    try:
        from homeassistant.components.zha.helpers import (  # noqa: PLC0415
            get_zha_gateway,
        )
    except ImportError:  # Home Assistant before 2024.8
        from homeassistant.components.zha.core.helpers import (  # type: ignore[no-redef]  # noqa: PLC0415
            get_zha_gateway,
        )
    return get_zha_gateway(hass)


@callback
def zha_devices(hass: HomeAssistant) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    """Return ZHA device info dicts and network settings."""
    try:
        from homeassistant.components.zha.helpers import (  # noqa: PLC0415
            get_zha_gateway_proxy,
        )

        proxy = get_zha_gateway_proxy(hass)
        raw = [p.zha_device_info for p in proxy.device_proxies.values()]
    except ImportError:
        gateway = zha_gateway(hass)
        raw = [d.zha_device_info for d in gateway.devices.values()]
    # In-process the info holds zigpy objects (EUI64, NodeDescriptor, ...).
    # Round-trip through Home Assistant's JSON encoder so the data has exactly
    # the shape the ``zha/devices`` WebSocket command returns.
    devices = [json_loads(json_bytes(info)) for info in raw]

    network: dict[str, Any] = {}
    try:
        gateway = zha_gateway(hass)
        info = gateway.application_controller.state.network_info
        network = {
            "channel": info.channel,
            "pan_id": f"0x{int(info.pan_id):04X}",
            "extended_pan_id": str(info.extended_pan_id),
            "nwk_update_id": info.nwk_update_id,
        }
        for entry in hass.config_entries.async_entries("zha"):
            if entry.state is ConfigEntryState.LOADED:
                network["radio_type"] = entry.data.get("radio_type")
                device = entry.data.get("device") or {}
                network["radio_path"] = device.get("path")
    except Exception:  # noqa: BLE001 - optional detail from ZHA internals
        _LOGGER.debug("Could not read Zigbee network info", exc_info=True)
    return devices, network


@callback
def zha_device_raw(hass: HomeAssistant, ieee: str) -> dict[str, Any] | None:
    """Return the full ZHA device info for one device."""
    devices, _ = zha_devices(hass)
    for device in devices:
        if str(device.get("ieee", "")).lower() == ieee.lower():
            return device
    return None


# -- Matter --------------------------------------------------------------


def matter_client(hass: HomeAssistant) -> Any:
    """Return the Matter server client or raise."""
    from homeassistant.components.matter.helpers import get_matter  # noqa: PLC0415

    return get_matter(hass).matter_client


def _plain(value: Any) -> Any:
    """Convert dataclasses and bytes from the Matter client to JSON values."""
    if is_dataclass(value) and not isinstance(value, type):
        return _plain(asdict(value))
    if isinstance(value, dict):
        return {str(k): _plain(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [_plain(v) for v in value]
    if isinstance(value, (bytes, bytearray)):
        return bytes(value).hex()
    if isinstance(value, (str, int, float, bool)) or value is None:
        return value
    return str(value)


@callback
def matter_nodes(hass: HomeAssistant) -> list[dict[str, Any]]:
    """Return a compact snapshot of all Matter nodes."""
    client = matter_client(hass)
    result = []
    for node in client.get_nodes():
        node_data = getattr(node, "node_data", None)
        attributes = getattr(node_data, "attributes", None) or {}
        result.append(
            {
                "node_id": node.node_id,
                "available": node.available,
                "is_bridge": getattr(node_data, "is_bridge", False),
                "date_commissioned": _plain(getattr(node_data, "date_commissioned", None)),
                "last_interview": _plain(getattr(node_data, "last_interview", None)),
                "attributes": {
                    key: _plain(value)
                    for key, value in attributes.items()
                    if key.startswith("0/") and key.split("/")[1] in MATTER_CLUSTERS
                },
            }
        )
    return result


@callback
def matter_node_raw(hass: HomeAssistant, node_id: int) -> dict[str, Any] | None:
    """Return all attributes of one Matter node, grouped by endpoint/cluster."""
    client = matter_client(hass)
    try:
        node = client.get_node(node_id)
    except Exception:  # noqa: BLE001 - NodeNotExists in current clients
        return None
    if node is None:
        return None
    node_data = getattr(node, "node_data", None)
    grouped: dict[str, dict[str, dict[str, Any]]] = {}
    for key, value in (getattr(node_data, "attributes", None) or {}).items():
        endpoint, cluster, attribute = key.split("/")
        grouped.setdefault(endpoint, {}).setdefault(cluster, {})[attribute] = _plain(value)
    return {
        "node_id": node.node_id,
        "available": node.available,
        "is_bridge": getattr(node_data, "is_bridge", False),
        "date_commissioned": _plain(getattr(node_data, "date_commissioned", None)),
        "last_interview": _plain(getattr(node_data, "last_interview", None)),
        "interview_version": getattr(node_data, "interview_version", None),
        "endpoints": grouped,
    }


@callback
def matter_device_ids(hass: HomeAssistant) -> dict[int, str]:
    """Map Matter node ids to Home Assistant device ids."""
    dev_reg = dr.async_get(hass)
    result: dict[int, str] = {}
    for entry in hass.config_entries.async_entries("matter"):
        for device in dr.async_entries_for_config_entry(dev_reg, entry.entry_id):
            for domain, identifier in device.identifiers:
                if domain != "matter":
                    continue
                if match := MATTER_DEVICE_ID.search(identifier):
                    result[int(match.group(2), 16)] = device.id
    return result


# -- Thread --------------------------------------------------------------


async def thread_datasets(hass: HomeAssistant) -> list[dict[str, Any]]:
    """Return the Thread datasets Home Assistant knows."""
    from homeassistant.components.thread import dataset_store  # noqa: PLC0415

    store = await dataset_store.async_get_store(hass)
    preferred = getattr(store, "preferred_dataset", None)
    result = []
    for dataset_id, entry in store.datasets.items():
        result.append(
            {
                "dataset_id": dataset_id,
                "extended_pan_id": getattr(entry, "extended_pan_id", None),
                "network_name": getattr(entry, "network_name", None),
                "channel": getattr(entry, "channel", None),
                "pan_id": getattr(entry, "pan_id", None),
                "preferred": dataset_id == preferred,
                "preferred_extended_address": getattr(
                    entry, "preferred_extended_address", None
                ),
                "preferred_border_agent_id": getattr(
                    entry, "preferred_border_agent_id", None
                ),
                "source": getattr(entry, "source", None),
            }
        )
    return result


class ThreadRouterTracker:
    """Keep a live list of Thread border routers advertised via mDNS."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialise the tracker."""
        self._hass = hass
        self._discovery: Any = None
        self.routers: dict[str, dict[str, Any]] = {}
        self.error: str | None = None

    async def async_start(self) -> None:
        """Start browsing for ``_meshcop._udp`` services."""
        try:
            from homeassistant.components.thread.discovery import (  # noqa: PLC0415
                ThreadRouterDiscovery,
            )

            self._discovery = ThreadRouterDiscovery(
                self._hass, self._router_discovered, self._router_removed
            )
            await self._discovery.async_start()
        except Exception as err:  # noqa: BLE001 - discovery is optional
            self.error = str(err)
            self._discovery = None
            _LOGGER.debug("Thread router discovery unavailable", exc_info=True)

    async def async_stop(self) -> None:
        """Stop browsing."""
        if self._discovery is not None:
            await self._discovery.async_stop()
            self._discovery = None

    @callback
    def _router_discovered(self, key: str, data: Any) -> None:
        self.routers[key] = asdict(data) if is_dataclass(data) else dict(data)

    @callback
    def _router_removed(self, key: str) -> None:
        self.routers.pop(key, None)
