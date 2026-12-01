"""Register the sidebar panel and its static files."""

from __future__ import annotations

import hashlib
from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant

from .const import (
    DOMAIN,
    FRONTEND_FILE,
    PANEL_COMPONENT,
    PANEL_ICON,
    PANEL_URL_PATH,
    STATIC_URL,
)

FRONTEND_DIR = Path(__file__).parent / "frontend"
_STATIC_REGISTERED = f"{DOMAIN}_static_registered"


def _file_hash() -> str:
    return hashlib.sha256((FRONTEND_DIR / FRONTEND_FILE).read_bytes()).hexdigest()[:12]


async def async_register_panel(hass: HomeAssistant, title: str) -> None:
    """Serve the panel bundle and add the sidebar entry."""
    if not hass.data.get(_STATIC_REGISTERED):
        # Static routes cannot be removed again, so register them only once.
        await hass.http.async_register_static_paths(
            [StaticPathConfig(STATIC_URL, str(FRONTEND_DIR), cache_headers=False)]
        )
        hass.data[_STATIC_REGISTERED] = True
    version = await hass.async_add_executor_job(_file_hash)
    await panel_custom.async_register_panel(
        hass,
        webcomponent_name=PANEL_COMPONENT,
        frontend_url_path=PANEL_URL_PATH,
        module_url=f"{STATIC_URL}/{FRONTEND_FILE}?v={version}",
        sidebar_title=title,
        sidebar_icon=PANEL_ICON,
        require_admin=True,
        config={"version": version},
        embed_iframe=False,
    )


def async_unregister_panel(hass: HomeAssistant) -> None:
    """Remove the sidebar entry."""
    frontend.async_remove_panel(hass, PANEL_URL_PATH)
