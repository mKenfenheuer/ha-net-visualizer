"""Mesh Network Visualizer: topology and debugging for Zigbee, Thread and Matter."""

from __future__ import annotations

from dataclasses import dataclass

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.typing import ConfigType

from .const import CONF_OTBR_DIAGNOSTICS, CONF_PANEL_TITLE, DEFAULT_PANEL_TITLE, DOMAIN
from .otbr import OtbrClient
from .panel import async_register_panel, async_unregister_panel
from .sources import ThreadRouterTracker
from .websocket_api import async_register_commands

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


@dataclass
class NetVisualizerRuntime:
    """Objects that live as long as the config entry."""

    routers: ThreadRouterTracker
    otbr: OtbrClient | None


type NetVisualizerConfigEntry = ConfigEntry[NetVisualizerRuntime]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register WebSocket commands once per Home Assistant run."""
    async_register_commands(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: NetVisualizerConfigEntry) -> bool:
    """Set up the panel and background discovery."""
    routers = ThreadRouterTracker(hass)
    await routers.async_start()

    otbr = None
    if entry.options.get(CONF_OTBR_DIAGNOSTICS, True):
        otbr_entries = hass.config_entries.async_entries("otbr")
        if otbr_entries and (url := otbr_entries[0].data.get("url")):
            otbr = OtbrClient(async_get_clientsession(hass), url)

    entry.runtime_data = NetVisualizerRuntime(routers=routers, otbr=otbr)
    await async_register_panel(
        hass, entry.options.get(CONF_PANEL_TITLE) or DEFAULT_PANEL_TITLE
    )
    entry.async_on_unload(entry.add_update_listener(_async_options_updated))
    return True


async def async_unload_entry(hass: HomeAssistant, entry: NetVisualizerConfigEntry) -> bool:
    """Remove the panel and stop discovery."""
    async_unregister_panel(hass)
    await entry.runtime_data.routers.async_stop()
    return True


async def _async_options_updated(
    hass: HomeAssistant, entry: NetVisualizerConfigEntry
) -> None:
    await hass.config_entries.async_reload(entry.entry_id)
