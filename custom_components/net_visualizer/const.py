"""Constants for the Mesh Network Visualizer integration."""

from __future__ import annotations

DOMAIN = "net_visualizer"

PANEL_URL_PATH = "mesh-networks"
PANEL_COMPONENT = "net-visualizer-panel"
PANEL_ICON = "mdi:graph-outline"
DEFAULT_PANEL_TITLE = "Mesh Networks"

STATIC_URL = "/net_visualizer_static"
FRONTEND_FILE = "net-visualizer-panel.js"

CONF_PANEL_TITLE = "panel_title"
CONF_OTBR_DIAGNOSTICS = "otbr_diagnostics"

# Seconds a deep Thread diagnostic result from the border router stays valid.
OTBR_CACHE_SECONDS = 300
OTBR_REQUEST_TIMEOUT = 20
