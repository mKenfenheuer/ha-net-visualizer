"""Integration tests against a Home Assistant core instance."""

from __future__ import annotations

from unittest.mock import patch

from homeassistant import config_entries
from homeassistant.components import frontend
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.net_visualizer.const import DOMAIN, PANEL_URL_PATH


async def test_config_flow(hass: HomeAssistant) -> None:
    """The user step creates a single entry."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] is FlowResultType.FORM
    with patch(
        "custom_components.net_visualizer.async_setup_entry", return_value=True
    ):
        result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["type"] is FlowResultType.CREATE_ENTRY

    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "single_instance_allowed"


async def _setup(hass: HomeAssistant, options: dict | None = None) -> MockConfigEntry:
    entry = MockConfigEntry(domain=DOMAIN, options=options or {})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def test_setup_registers_panel(hass: HomeAssistant) -> None:
    """Setup adds the sidebar panel, unload removes it."""
    entry = await _setup(hass, {"panel_title": "Meshes"})
    assert entry.state is ConfigEntryState.LOADED
    panels = hass.data[frontend.DATA_PANELS]
    assert PANEL_URL_PATH in panels
    panel = panels[PANEL_URL_PATH]
    assert panel.sidebar_title == "Meshes"
    assert panel.require_admin is True
    module_url = panel.config["_panel_custom"]["module_url"]
    assert module_url.startswith("/net_visualizer_static/net-visualizer-panel.js?v=")

    assert await hass.config_entries.async_unload(entry.entry_id)
    assert PANEL_URL_PATH not in hass.data[frontend.DATA_PANELS]


async def test_options_flow(hass: HomeAssistant) -> None:
    """Changing options reloads the entry with the new title."""
    entry = await _setup(hass)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {"panel_title": "Funk", "otbr_diagnostics": False}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    assert hass.data[frontend.DATA_PANELS][PANEL_URL_PATH].sidebar_title == "Funk"


async def test_websocket_topology_without_sources(hass: HomeAssistant, hass_ws_client) -> None:
    """Without ZHA/Matter/Thread the snapshot holds only the hub."""
    await _setup(hass)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "net_visualizer/topology"})
    msg = await client.receive_json()
    assert msg["success"], msg
    result = msg["result"]
    assert [n["id"] for n in result["nodes"]] == ["hub"]
    assert result["sources"]["zha"] == {"available": False, "error": "not_loaded"}
    assert result["sources"]["otbr"]["error"] == "not_configured"

    await client.send_json_auto_id({"type": "net_visualizer/ping", "node_id": "hub"})
    msg = await client.receive_json()
    assert msg["success"]
    assert msg["result"]["success"] is True

    await client.send_json_auto_id(
        {"type": "net_visualizer/ping", "node_id": "thread:0011223344556677"}
    )
    msg = await client.receive_json()
    assert msg["result"]["success"] is False


async def test_websocket_requires_admin(
    hass: HomeAssistant, hass_ws_client, hass_read_only_access_token
) -> None:
    """Non-admin users cannot query the topology."""
    await _setup(hass)
    client = await hass_ws_client(hass, hass_read_only_access_token)
    await client.send_json_auto_id({"type": "net_visualizer/topology"})
    msg = await client.receive_json()
    assert not msg["success"]
    assert msg["error"]["code"] == "unauthorized"


async def test_static_bundle_served(hass: HomeAssistant, hass_client) -> None:
    """The panel bundle is reachable over HTTP."""
    await _setup(hass)
    client = await hass_client()
    resp = await client.get("/net_visualizer_static/net-visualizer-panel.js")
    assert resp.status == 200
    assert "net-visualizer-panel" in await resp.text()
