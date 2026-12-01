"""Build a protocol independent topology snapshot."""

from __future__ import annotations

import logging
from typing import Any

from .graph import compute_depths
from .insights import compute_issues
from .matter import parse_matter_node
from .model import PROTO_HUB, ROLE_HUB, Node, Topology
from .thread import add_thread_and_ip
from .zigbee import add_zigbee

HUB_ID = "hub"

_LOGGER = logging.getLogger(__name__)


def build_topology(
    *,
    hub_name: str,
    zigbee_devices: list[dict[str, Any]] | None = None,
    zigbee_network: dict[str, Any] | None = None,
    matter_nodes: list[dict[str, Any]] | None = None,
    matter_device_ids: dict[int, str] | None = None,
    border_routers: list[dict[str, Any]] | None = None,
    datasets: list[dict[str, Any]] | None = None,
    otbr: dict[str, Any] | None = None,
    device_meta: dict[str, dict[str, Any]] | None = None,
    sources: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Combine all sources into one JSON serialisable snapshot."""
    topo = Topology()
    meta = device_meta or {}
    topo.add_node(
        Node(
            id=HUB_ID,
            name=hub_name,
            protocol=PROTO_HUB,
            role=ROLE_HUB,
            available=True,
            virtual=True,
        )
    )
    status = sources if sources is not None else {}
    # One broken source must not take down the whole panel.
    try:
        add_zigbee(topo, zigbee_devices or [], HUB_ID, zigbee_network, meta)
    except Exception as err:  # noqa: BLE001
        _LOGGER.exception("Could not build the Zigbee topology")
        status["zha"] = {"available": False, "error": f"{type(err).__name__}: {err}"}
    try:
        add_thread_and_ip(
            topo,
            HUB_ID,
            [parse_matter_node(n) for n in matter_nodes or []],
            matter_device_ids or {},
            border_routers or [],
            datasets or [],
            otbr,
            meta,
        )
    except Exception as err:  # noqa: BLE001
        _LOGGER.exception("Could not build the Thread/Matter topology")
        status["matter"] = {"available": False, "error": f"{type(err).__name__}: {err}"}
    compute_depths(topo, HUB_ID)
    return {
        "nodes": [n.as_dict() for n in topo.nodes.values()],
        "links": [link.as_dict() for link in topo.links.values()],
        "networks": list(topo.networks.values()),
        "issues": compute_issues(topo),
        "sources": status,
    }
