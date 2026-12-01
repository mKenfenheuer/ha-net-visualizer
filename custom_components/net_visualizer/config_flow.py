"""Config flow for the Mesh Network Visualizer."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlow,
)
from homeassistant.core import callback

from .const import CONF_OTBR_DIAGNOSTICS, CONF_PANEL_TITLE, DEFAULT_PANEL_TITLE, DOMAIN


class NetVisualizerConfigFlow(ConfigFlow, domain=DOMAIN):
    """Handle the setup of the integration."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Confirm the setup; there is nothing to configure up front."""
        if user_input is not None:
            return self.async_create_entry(title="Mesh Network Visualizer", data={})
        return self.async_show_form(step_id="user")

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        """Return the options flow."""
        return NetVisualizerOptionsFlow()


class NetVisualizerOptionsFlow(OptionsFlow):
    """Panel title and OTBR diagnostics."""

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Show the options form."""
        if user_input is not None:
            return self.async_create_entry(data=user_input)
        options = self.config_entry.options
        return self.async_show_form(
            step_id="init",
            data_schema=vol.Schema(
                {
                    vol.Required(
                        CONF_PANEL_TITLE,
                        default=options.get(CONF_PANEL_TITLE, DEFAULT_PANEL_TITLE),
                    ): str,
                    vol.Required(
                        CONF_OTBR_DIAGNOSTICS,
                        default=options.get(CONF_OTBR_DIAGNOSTICS, True),
                    ): bool,
                }
            ),
        )
