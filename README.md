<picture>
  <source media="(prefers-color-scheme: dark)" srcset="custom_components/net_visualizer/brand/dark_logo@2x.png">
  <img alt="Mesh Network Visualizer" src="custom_components/net_visualizer/brand/logo@2x.png" height="96">
</picture>

# Mesh Network Visualizer for Home Assistant

[![HACS validation](https://github.com/mKenfenheuer/ha-net-visualizer/actions/workflows/hacs.yml/badge.svg)](https://github.com/mKenfenheuer/ha-net-visualizer/actions/workflows/hacs.yml)
[![hassfest](https://github.com/mKenfenheuer/ha-net-visualizer/actions/workflows/hassfest.yml/badge.svg)](https://github.com/mKenfenheuer/ha-net-visualizer/actions/workflows/hassfest.yml)
[![Tests](https://github.com/mKenfenheuer/ha-net-visualizer/actions/workflows/test.yml/badge.svg)](https://github.com/mKenfenheuer/ha-net-visualizer/actions/workflows/test.yml)

A custom integration that adds a sidebar panel for your Zigbee (ZHA), Thread and Matter networks. The panel draws each network as a tree from Home Assistant down to the last sensor, colours every link by its radio quality and lets you ping single devices from the browser.

The layout follows the UniFi Network topology view: one network at a time, a filter sidebar on the left, a detail drawer on the right and drag-to-pan with zoom in between. Colours, fonts and dark mode come from the active Home Assistant theme.

![Topology view of a Thread network](screenshots/topology.png)

## Features

**Topology view** Shows every device of the selected network. Routers, end devices and sleepy end devices hang below the router that serves them. Chips on the links show the raw value (`LQI 196` for Zigbee, `LQ 3/2` for Thread, `-71 dBm` for Wi-Fi) and are coloured green, amber or red.

**Infrastructure view** Hides end devices and draws coordinators, border routers and routers as cards, so a weak backbone link stands out.

**Network selector** The header switches between the Zigbee network, each Thread network (by network name) and Matter devices on Wi-Fi or Ethernet. The panel remembers the last choice.

**Filters** Search (name, model, IEEE, extended address, IP), device status, role, link quality, area and manufacturer. Filtered-out parents stay visible as dimmed context, so a match never floats without its path.

**Issue banner** Flags conditions that usually explain flaky devices:

- several Thread networks in range, for example a Google TV or HomePod that formed its own network instead of joining the preferred one
- a Thread network split into partitions
- offline devices per protocol
- weak links between a device and its parent
- Zigbee neighbor tables that reference devices ZHA does not know
- Zigbee routers without neighbor data (stale topology scan)

**Device drawer** Overview with protocol details (IEEE and NWK address, extended address, RLOC16, Matter node ID, fabric data, uptime, reboot count, IP addresses), a list of all radio links with their quality, the device's entities, the raw data the integration received, and actions such as opening the device page or re-interviewing a Matter node.

![Infrastructure view with link quality](screenshots/infrastructure.png)

**Ping** Repeats a reachability test with a chosen count and interval and shows sent, received, loss and min/avg/max round-trip time with a small chart:

| Device | Method |
| --- | --- |
| Zigbee | Reads `zcl_version` from the Basic cluster with the cache bypassed |
| Matter | ICMP through the Matter server, or an uncached attribute read |
| Thread border router | ICMP from the Home Assistant host |

Sleepy end devices only wake up every few seconds or minutes, so timeouts are normal for them.

![Device details of a Matter device on Thread](screenshots/details.png)

![Ping of a Zigbee router in dark mode](screenshots/ping-dark.png)

The screenshots show synthetic demo data from `frontend/dev/demo.json`.

## Data sources

| Source | What the panel uses |
| --- | --- |
| ZHA | Devices, neighbor tables (LQI, relationship), last seen, availability |
| Matter | Thread Network Diagnostics (role, neighbor and route table, partition), General Diagnostics, Wi-Fi Diagnostics |
| Thread integration | Stored datasets (preferred network) and border routers advertised over mDNS |
| OpenThread Border Router | Optional mesh diagnostics through the OTBR REST API (deep scan) |

Matter devices on Thread are matched to the mesh by their extended address. Devices that appear in a neighbor table but belong to no integration, for example a HomePod or a Nanoleaf paired only with Apple Home, show up as placeholders with their extended address.

## Requirements

- Home Assistant 2025.1 or newer
- At least one of ZHA, Matter or Thread set up

## Installation

### HACS

[![Open your Home Assistant instance and open the repository inside HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=mKenfenheuer&repository=ha-net-visualizer&category=integration)

1. Search for **Mesh Network Visualizer** in HACS and install it. Until the repository is part of the HACS default list, add it first under **⋮ → Custom repositories** with the URL `https://github.com/mKenfenheuer/ha-net-visualizer` and the type **Integration**.
2. Restart Home Assistant.
3. Go to **Settings → Devices & services → Add integration** and select **Mesh Network Visualizer**.

[![Open your Home Assistant instance and start setting up the integration.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=net_visualizer)

### Manual

Download `net_visualizer.zip` from the [latest release](https://github.com/mKenfenheuer/ha-net-visualizer/releases/latest), unpack it into `custom_components/net_visualizer` in your configuration directory, restart Home Assistant and add the integration as in step 3.

The panel **Mesh Networks** appears in the sidebar for administrators.

## Options

| Option | Default | Effect |
| --- | --- | --- |
| Sidebar title | Mesh Networks | Name of the panel in the sidebar |
| Query the OpenThread Border Router | on | Enables the deep scan button for Thread networks |

## Using the panel

- **Refresh** reloads the snapshot. The panel also refreshes every 60 seconds while it is visible.
- **Zigbee topology scan** (Zigbee network only) asks every router for its neighbor table. ZHA needs a few minutes for this; refresh afterwards.
- **Deep scan** (Thread networks only) asks the border router for route and child tables of all routers. It sends Thread traffic for a few seconds, so the result is cached.
- Drag to pan, use the mouse wheel or pinch to zoom. The buttons at the bottom left centre the selection, fit the whole tree, zoom in and zoom out.
- **Selection spotlight** dims everything except the selected device, its path to Home Assistant, its children and its direct radio neighbours.

## Limitations

ZHA and Matter offer no public Python API for other integrations. The integration reads their internal helpers (`get_zha_gateway_proxy`, `get_matter`) and catches every error, so a breaking change in Home Assistant hides the affected network instead of failing the panel. The **Data sources** section in the sidebar shows which source is connected.

Thread links between two non-Matter devices are only known when the OpenThread Border Router answers the deep scan. Both the legacy `/diagnostics` endpoint and the newer `/api/actions` interface of ot-br-posix are supported.

Neighbor tables are snapshots. A Zigbee end device that moved to a new parent appears under the old one until the next topology scan.

## Development

The backend lives in `custom_components/net_visualizer`. The topology logic in `topology/` is plain Python without Home Assistant imports.

```bash
python -m venv .venv
.venv/bin/pip install -r requirements-test.txt
.venv/bin/pytest
```

The panel is written in TypeScript with Lit and bundled with esbuild into `custom_components/net_visualizer/frontend/net-visualizer-panel.js`. Commit the built file together with source changes.

```bash
cd frontend
npm install
npm run typecheck
npm test
npm run build
```

`frontend/dev/index.html` renders the panel with a mocked `hass` object and the synthetic network in `frontend/dev/demo.json`. Serve the repository root (`python -m http.server`) and open `/frontend/dev/index.html`. Query parameters: `dark=1`, `lang=de`, `view=infrastructure`, `narrow=1`, `select=<node id>`. Regenerate the demo data with `python frontend/dev/make_demo.py`.

## Releases

Bump `version` in `manifest.json`, then publish a GitHub release with the tag `v<version>`. The release workflow checks that both match and attaches `net_visualizer.zip`, which HACS installs.

## License

GPL-3.0, see [LICENSE](LICENSE).
