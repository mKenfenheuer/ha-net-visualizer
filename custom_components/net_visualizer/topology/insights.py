"""Detect common problems in a topology snapshot.

Issues carry a translation ``key`` and ``params``; the panel renders the text.
"""

from __future__ import annotations

from typing import Any

from .model import (
    LEVEL_POOR,
    LINK_INFERRED,
    PROTO_THREAD,
    PROTO_ZIGBEE,
    ROLE_NETWORK,
    ROLE_ROUTER,
    Topology,
    quality_level,
)

SEVERITY_ERROR = "error"
SEVERITY_WARNING = "warning"
SEVERITY_INFO = "info"

_SEVERITY_ORDER = {SEVERITY_ERROR: 0, SEVERITY_WARNING: 1, SEVERITY_INFO: 2}


def _issue(
    severity: str, key: str, node_ids: list[str], **params: Any
) -> dict[str, Any]:
    return {
        "severity": severity,
        "key": key,
        "params": {"count": len(node_ids), **params},
        "node_ids": sorted(node_ids),
    }


def compute_issues(topo: Topology) -> list[dict[str, Any]]:
    """Return a list of issues, most severe first."""
    issues: list[dict[str, Any]] = []
    devices = [n for n in topo.nodes.values() if not n.virtual]

    # Thread partitions: one network, several partition ids = split mesh.
    for network in topo.networks.values():
        partitions = network["attrs"].get("partition_ids") or []
        if network["protocol"] == PROTO_THREAD and len(partitions) > 1:
            members = [n.id for n in devices if n.network == network["id"]]
            issues.append(
                _issue(
                    SEVERITY_ERROR,
                    "thread_partitioned",
                    members,
                    network=network["name"],
                    partitions=len(partitions),
                )
            )

    # Several Thread networks in range.
    thread_networks = [
        n
        for n in topo.networks.values()
        if n["protocol"] == PROTO_THREAD and n["attrs"].get("extended_pan_id")
    ]
    if len(thread_networks) > 1:
        issues.append(
            _issue(
                SEVERITY_WARNING,
                "thread_multiple_networks",
                [n["id"] for n in thread_networks],
                networks=", ".join(sorted(n["name"] for n in thread_networks)),
            )
        )

    # Offline devices per protocol.
    for protocol in sorted({n.protocol for n in devices}):
        offline = [
            n.id
            for n in devices
            if n.protocol == protocol and n.available is False
        ]
        if offline:
            issues.append(
                _issue(SEVERITY_WARNING, "offline", offline, protocol=protocol)
            )

    # Weak links on the tree (the path a device most likely uses).
    weak = []
    for node in devices:
        if node.parent is None:
            continue
        link = topo.link_between(node.id, node.parent)
        if link is None or link.kind == LINK_INFERRED:
            continue
        if quality_level(link.quality) == LEVEL_POOR:
            weak.append(node.id)
    if weak:
        issues.append(_issue(SEVERITY_WARNING, "weak_links", weak))

    # Neighbor table entries ZHA does not know (removed or foreign devices).
    unknown = [n.id for n in devices if n.attrs.get("unknown_to_zha")]
    if unknown:
        issues.append(_issue(SEVERITY_INFO, "zigbee_unknown_neighbors", unknown))

    # Routers without neighbor data: the last topology scan is missing or old.
    stale = [
        n.id
        for n in devices
        if n.protocol == PROTO_ZIGBEE
        and n.role == ROLE_ROUTER
        and n.available
        and not n.attrs.get("unknown_to_zha")
        and n.attrs.get("neighbor_count") == 0
    ]
    if stale:
        issues.append(_issue(SEVERITY_INFO, "zigbee_no_neighbors", stale))

    # Devices placed without any link information.
    inferred = [
        n.id
        for n in devices
        if n.parent is not None
        and n.role != ROLE_NETWORK
        and (link := topo.link_between(n.id, n.parent)) is not None
        and link.kind == LINK_INFERRED
    ]
    if inferred:
        issues.append(_issue(SEVERITY_INFO, "placement_inferred", inferred))

    issues.sort(key=lambda i: (_SEVERITY_ORDER[i["severity"]], -i["params"]["count"]))
    return issues
