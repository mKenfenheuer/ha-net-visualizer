"""Assemble Thread networks and Matter-over-IP devices.

Sources, combined by extended address:

* Matter nodes on Thread (Thread Network Diagnostics neighbor/route tables)
* Border routers advertised over mDNS (``_meshcop._udp``)
* Thread datasets stored in Home Assistant
* Optional mesh diagnostics from the OpenThread Border Router REST API
"""

from __future__ import annotations

from typing import Any

from .graph import ROUTING_ROLES, assign_tree
from .matter import matter_node_id
from .model import (
    LINK_CHILD,
    LINK_MESH,
    LINK_UPLINK,
    PROTO_IP,
    PROTO_THREAD,
    ROLE_BORDER_ROUTER,
    ROLE_END_DEVICE,
    ROLE_LEADER,
    ROLE_NETWORK,
    ROLE_REED,
    ROLE_ROUTER,
    ROLE_SLEEPY_END_DEVICE,
    ROLE_UNKNOWN,
    SCALE_RSSI,
    SCALE_THREAD_LQ,
    Node,
    Topology,
    to_int,
)

END_DEVICE_ROLES = {ROLE_END_DEVICE, ROLE_SLEEPY_END_DEVICE, ROLE_REED}
UNKNOWN_NETWORK = "unknown"

OTBR_ROLE_MAP = {
    "leader": ROLE_LEADER,
    "router": ROLE_ROUTER,
    "child": ROLE_END_DEVICE,
    "reed": ROLE_REED,
}


def thread_network_id(ext_pan: str | None) -> str:
    """Return the id of a Thread network node."""
    return f"threadnet:{(ext_pan or UNKNOWN_NETWORK).lower()}"


def _norm_ext(value: Any) -> str | None:
    if not value or not isinstance(value, str):
        return None
    text = value.lower().replace(":", "").replace("-", "")
    return text if len(text) == 16 else None


class _ThreadBuilder:
    def __init__(self, topo: Topology, device_meta: dict[str, dict[str, Any]]) -> None:
        self.topo = topo
        self.device_meta = device_meta
        self.by_ext: dict[str, str] = {}
        self.by_rloc: dict[tuple[str | None, int], str] = {}
        self.node_pan: dict[str, str | None] = {}

    # -- node helpers -------------------------------------------------
    def node_for_ext(
        self,
        ext: str,
        pan: str | None,
        role: str = ROLE_UNKNOWN,
        name: str | None = None,
        reported_by: str | None = None,
    ) -> str:
        """Return the node id for an extended address, creating a placeholder."""
        node_id = self.by_ext.get(ext)
        if node_id is None:
            node_id = f"thread:{ext}"
            self.by_ext[ext] = node_id
            self.topo.add_node(
                Node(
                    id=node_id,
                    name=name or f"Thread device {ext[-6:]}",
                    protocol=PROTO_THREAD,
                    role=role,
                    technologies=[PROTO_THREAD],
                    available=None,
                    attrs={"ext_address": ext, "reported_by": reported_by},
                )
            )
        elif role != ROLE_UNKNOWN and self.topo.nodes[node_id].role == ROLE_UNKNOWN:
            self.topo.nodes[node_id].role = role
        if pan and not self.node_pan.get(node_id):
            self.node_pan[node_id] = pan
        return node_id

    def remember_rloc(self, pan: str | None, rloc: int | None, ext: str | None) -> None:
        if rloc is None or ext is None:
            return
        node_id = self.by_ext.get(ext)
        if node_id is not None:
            self.by_rloc[(pan, rloc)] = node_id
            self.topo.nodes[node_id].attrs.setdefault("rloc16", f"0x{rloc:04X}")

    def node_for_rloc(self, pan: str | None, rloc: int) -> str | None:
        return self.by_rloc.get((pan, rloc)) or self.by_rloc.get((None, rloc))


def add_thread_and_ip(
    topo: Topology,
    hub_id: str,
    matter_nodes: list[dict[str, Any]],
    matter_device_ids: dict[int, str],
    border_routers: list[dict[str, Any]],
    datasets: list[dict[str, Any]],
    otbr: dict[str, Any] | None,
    device_meta: dict[str, dict[str, Any]],
) -> None:
    """Add Thread networks, Matter-over-Thread and Matter-over-IP devices."""
    b = _ThreadBuilder(topo, device_meta)
    preferred_ext: set[str] = set()
    dataset_by_pan: dict[str, dict[str, Any]] = {}
    for dataset in datasets:
        pan = (dataset.get("extended_pan_id") or "").lower() or None
        if pan:
            dataset_by_pan.setdefault(pan, dataset)
            if dataset.get("preferred"):
                dataset_by_pan[pan] = dataset
        if dataset.get("preferred") and dataset.get("preferred_extended_address"):
            preferred_ext.add(dataset["preferred_extended_address"].lower())

    ip_members: list[str] = []

    # 1. Matter nodes -------------------------------------------------
    for info in matter_nodes:
        node_id = matter_node_id(info["node_id"])
        device_id = matter_device_ids.get(info["node_id"])
        meta = device_meta.get(device_id or "", {})
        transport = info.get("transport")
        thread = info.get("thread") or {}
        technologies = ["matter", transport] if transport else ["matter"]
        if transport == "thread":
            role = thread.get("role") or ROLE_UNKNOWN
            protocol = PROTO_THREAD
        else:
            role = ROLE_END_DEVICE
            protocol = PROTO_IP
        topo.add_node(
            Node(
                id=node_id,
                name=meta.get("name")
                or info.get("node_label")
                or info.get("product_name")
                or f"Matter node {info['node_id']}",
                protocol=protocol,
                role=role,
                technologies=technologies,
                available=info.get("available"),
                device_id=device_id,
                manufacturer=meta.get("manufacturer") or info.get("vendor_name"),
                model=meta.get("model") or info.get("product_name"),
                sw_version=meta.get("sw_version") or info.get("software_version"),
                area_id=meta.get("area_id"),
                area_name=meta.get("area_name"),
                icon_hint=meta.get("icon_hint"),
                rssi=(info.get("wifi") or {}).get("rssi"),
                attrs={
                    "matter": {
                        k: v
                        for k, v in info.items()
                        if k not in ("thread", "available") and v not in (None, [], {})
                    },
                    **(
                        {
                            "thread": {
                                k: v
                                for k, v in thread.items()
                                if k not in ("neighbors", "routes")
                            }
                        }
                        if thread
                        else {}
                    ),
                    **({"wifi": info["wifi"]} if info.get("wifi") else {}),
                },
            )
        )
        if transport == "thread":
            pan = thread.get("ext_pan_id")
            b.node_pan[node_id] = pan
            ext = thread.get("ext_address")
            if ext:
                b.by_ext[ext] = node_id
                topo.nodes[node_id].attrs["ext_address"] = ext
                b.remember_rloc(pan, thread.get("rloc16"), ext)
        else:
            ip_members.append(node_id)

    # 2. Border routers from mDNS --------------------------------------
    for router in border_routers:
        ext = _norm_ext(router.get("extended_address"))
        if not ext:
            continue
        pan = (router.get("extended_pan_id") or "").lower() or None
        node_id = b.node_for_ext(
            ext,
            pan,
            ROLE_BORDER_ROUTER,
            name=router.get("instance_name") or router.get("model_name"),
        )
        node = topo.nodes[node_id]
        if node.role in (ROLE_UNKNOWN, ROLE_ROUTER, ROLE_LEADER):
            if node.role == ROLE_LEADER:
                node.attrs["leader"] = True
            node.role = ROLE_BORDER_ROUTER
        node.available = True if node.available is None else node.available
        node.manufacturer = node.manufacturer or router.get("vendor_name")
        node.model = node.model or router.get("model_name")
        node.attrs.setdefault("reported_by", None)
        node.attrs["border_router"] = {
            k: router.get(k)
            for k in (
                "instance_name",
                "vendor_name",
                "model_name",
                "brand",
                "network_name",
                "extended_pan_id",
                "border_agent_id",
                "thread_version",
                "server",
                "addresses",
            )
            if router.get(k) is not None
        }
        node.attrs["preferred"] = ext in preferred_ext

    # 3. OpenThread Border Router diagnostics --------------------------
    otbr_pan = None
    if otbr:
        info = otbr.get("node") or {}
        otbr_pan = (info.get("ext_pan_id") or "").lower() or None
        otbr_ext = _norm_ext(info.get("ext_address"))
        if otbr_ext:
            node_id = b.node_for_ext(
                otbr_ext, otbr_pan, ROLE_BORDER_ROUTER, name="OpenThread Border Router"
            )
            node = topo.nodes[node_id]
            node.role = ROLE_BORDER_ROUTER
            node.available = True
            node.attrs["otbr"] = {
                k: v for k, v in info.items() if v is not None
            }
            node.icon_hint = node.icon_hint or "otbr"
            b.remember_rloc(otbr_pan, to_int(info.get("rloc16")), otbr_ext)
        for device in otbr.get("devices") or []:
            ext = _norm_ext(device.get("ext_address"))
            if not ext:
                continue
            role = OTBR_ROLE_MAP.get((device.get("role") or "").lower(), ROLE_UNKNOWN)
            mode = device.get("mode") or {}
            if role == ROLE_END_DEVICE and mode.get("rx_on_when_idle") is False:
                role = ROLE_SLEEPY_END_DEVICE
            node_id = b.node_for_ext(ext, otbr_pan, role, name=device.get("hostname"))
            node = topo.nodes[node_id]
            if device.get("hostname"):
                node.attrs["hostname"] = device["hostname"]
            if device.get("ip_addresses"):
                node.attrs.setdefault("ip_addresses", device["ip_addresses"])
            if node.available is None:
                node.available = True
        for router in otbr.get("routers") or []:
            ext = _norm_ext(router.get("ext_address"))
            if ext:
                b.node_for_ext(ext, otbr_pan, ROLE_ROUTER)
                b.remember_rloc(otbr_pan, to_int(router.get("rloc16")), ext)

    # Collect rloc16 -> ext mappings reported by Matter nodes before linking.
    for info in matter_nodes:
        thread = info.get("thread") or {}
        pan = thread.get("ext_pan_id")
        for entry in thread.get("neighbors", []) + thread.get("routes", []):
            if entry.get("ext_address") and entry.get("ext_address") in b.by_ext:
                b.remember_rloc(pan, entry.get("rloc16"), entry["ext_address"])

    # 4. Links from Matter neighbor and route tables -------------------
    for info in matter_nodes:
        thread = info.get("thread")
        if not thread:
            continue
        reporter = matter_node_id(info["node_id"])
        pan = thread.get("ext_pan_id")
        reporter_role = topo.nodes[reporter].role
        for entry in thread.get("neighbors", []):
            ext = entry.get("ext_address")
            if not ext:
                continue
            if entry.get("is_child"):
                guess = (
                    ROLE_END_DEVICE
                    if entry.get("rx_on_when_idle")
                    else ROLE_SLEEPY_END_DEVICE
                )
            elif entry.get("full_thread_device"):
                guess = ROLE_ROUTER
            else:
                guess = ROLE_UNKNOWN
            target = b.node_for_ext(ext, pan, guess, reported_by=reporter)
            b.remember_rloc(pan, entry.get("rloc16"), ext)
            metrics = {
                "rssi_avg": entry.get("average_rssi"),
                "rssi_last": entry.get("last_rssi"),
                "frame_error_rate": entry.get("frame_error_rate"),
                "message_error_rate": entry.get("message_error_rate"),
            }
            if entry.get("is_child"):
                topo.hint_parent(target, reporter)
                topo.add_link(
                    reporter,
                    target,
                    LINK_CHILD,
                    SCALE_THREAD_LQ,
                    lq_source=entry.get("lqi"),
                    **{f"{k}_source": v for k, v in metrics.items()},
                )
            elif reporter_role in END_DEVICE_ROLES:
                topo.hint_parent(reporter, target)
                topo.add_link(
                    target,
                    reporter,
                    LINK_CHILD,
                    SCALE_THREAD_LQ,
                    lq_target=entry.get("lqi"),
                    **{f"{k}_target": v for k, v in metrics.items()},
                )
            else:
                topo.add_link(
                    reporter,
                    target,
                    LINK_MESH,
                    SCALE_THREAD_LQ,
                    lq_source=entry.get("lqi"),
                    **{f"{k}_source": v for k, v in metrics.items()},
                )
        for entry in thread.get("routes", []):
            if not entry.get("link_established"):
                continue
            ext = entry.get("ext_address")
            target = b.by_ext.get(ext) if ext else None
            if target is None and entry.get("rloc16") is not None:
                target = b.node_for_rloc(pan, entry["rloc16"])
            if target is None and ext:
                target = b.node_for_ext(ext, pan, ROLE_ROUTER, reported_by=reporter)
            if target is None or target == reporter:
                continue
            topo.add_link(
                reporter,
                target,
                LINK_MESH,
                SCALE_THREAD_LQ,
                lq_source=entry.get("lq_in"),
                lq_target=entry.get("lq_out"),
                path_cost_source=entry.get("path_cost"),
            )

    # 5. Links from OTBR mesh diagnostics -------------------------------
    if otbr:
        for router in otbr.get("routers") or []:
            ext = _norm_ext(router.get("ext_address"))
            rloc = to_int(router.get("rloc16"))
            source = b.by_ext.get(ext) if ext else None
            if source is None and rloc is not None:
                source = b.node_for_rloc(otbr_pan, rloc)
            if source is None:
                continue
            for route in router.get("route") or []:
                lq_in = to_int(route.get("lq_in")) or 0
                lq_out = to_int(route.get("lq_out")) or 0
                router_id = to_int(route.get("router_id"))
                if router_id is None or (lq_in == 0 and lq_out == 0):
                    continue
                target = b.node_for_rloc(otbr_pan, router_id << 10)
                if target is None or target == source:
                    continue
                topo.add_link(
                    source,
                    target,
                    LINK_MESH,
                    SCALE_THREAD_LQ,
                    lq_source=lq_in,
                    lq_target=lq_out,
                )
            if rloc is None:
                continue
            for child in router.get("children") or []:
                child_id = to_int(child.get("child_id"))
                if child_id is None:
                    continue
                child_rloc = (rloc & 0xFC00) | child_id
                target = b.node_for_rloc(otbr_pan, child_rloc)
                if target is None:
                    target = f"thread:rloc:{otbr_pan or UNKNOWN_NETWORK}:{child_rloc:04x}"
                    mode = child.get("mode") or {}
                    topo.add_node(
                        Node(
                            id=target,
                            name=f"Thread child 0x{child_rloc:04X}",
                            protocol=PROTO_THREAD,
                            role=ROLE_END_DEVICE
                            if mode.get("rx_on_when_idle")
                            else ROLE_SLEEPY_END_DEVICE,
                            technologies=[PROTO_THREAD],
                            available=True,
                            attrs={"rloc16": f"0x{child_rloc:04X}", "reported_by": source},
                        )
                    )
                    b.node_pan[target] = otbr_pan
                    b.by_rloc[(otbr_pan, child_rloc)] = target
                topo.hint_parent(target, source)
                topo.add_link(
                    source,
                    target,
                    LINK_CHILD,
                    SCALE_THREAD_LQ,
                    lq_source=to_int(child.get("link_quality")),
                )

    # 6. Networks and trees -------------------------------------------
    thread_nodes = [
        n for n in topo.nodes.values() if n.protocol == PROTO_THREAD
    ]
    # Inherit the network from the reporting node where unknown.
    for node in thread_nodes:
        if b.node_pan.get(node.id):
            continue
        reporter = node.attrs.get("reported_by")
        if reporter and b.node_pan.get(reporter):
            b.node_pan[node.id] = b.node_pan[reporter]

    members_by_pan: dict[str | None, set[str]] = {}
    for node in thread_nodes:
        members_by_pan.setdefault(b.node_pan.get(node.id), set()).add(node.id)

    for pan, members in members_by_pan.items():
        net_id = thread_network_id(pan)
        dataset = dataset_by_pan.get(pan or "") or {}
        br_names = [
            topo.nodes[m].attrs.get("border_router", {}).get("network_name")
            for m in members
        ]
        matter_names = [
            topo.nodes[m].attrs.get("thread", {}).get("network_name") for m in members
        ]
        name = (
            dataset.get("network_name")
            or next((n for n in br_names + matter_names if n), None)
            or "Unknown Thread network"
        )
        channel = dataset.get("channel") or next(
            (
                topo.nodes[m].attrs.get("thread", {}).get("channel")
                for m in members
                if topo.nodes[m].attrs.get("thread", {}).get("channel") is not None
            ),
            None,
        )
        partitions = sorted(
            {
                p
                for m in members
                if (p := topo.nodes[m].attrs.get("thread", {}).get("partition_id"))
                is not None
            }
        )
        attrs = {
            "extended_pan_id": pan,
            "network_name": name,
            "channel": channel,
            "pan_id": dataset.get("pan_id"),
            "dataset_known": bool(dataset),
            "preferred": bool(dataset.get("preferred")),
            "partition_ids": partitions,
            "border_routers": sum(
                1 for m in members if topo.nodes[m].role == ROLE_BORDER_ROUTER
            ),
        }
        topo.networks[net_id] = {
            "id": net_id,
            "protocol": PROTO_THREAD,
            "name": name,
            "attrs": attrs,
        }
        topo.add_node(
            Node(
                id=net_id,
                name=name,
                protocol=PROTO_THREAD,
                role=ROLE_NETWORK,
                network=net_id,
                technologies=[PROTO_THREAD],
                available=True,
                virtual=True,
                parent=hub_id,
                attrs=attrs,
            )
        )
        uplink = topo.add_link(hub_id, net_id, LINK_UPLINK)
        if uplink is not None:
            uplink.tree = True
        for member in members:
            topo.nodes[member].network = net_id

        root = _pick_root(topo, members, preferred_ext, b)
        if root is not None:
            topo.nodes[root].parent = net_id
            link = topo.add_link(net_id, root, LINK_UPLINK)
            if link is not None:
                link.tree = True
        assign_tree(topo, members, root, net_id)

    # 7. Matter over Wi-Fi / Ethernet ---------------------------------
    if ip_members:
        net_id = "ipnet"
        topo.networks[net_id] = {
            "id": net_id,
            "protocol": PROTO_IP,
            "name": "Wi-Fi / Ethernet",
            "attrs": {},
        }
        topo.add_node(
            Node(
                id=net_id,
                name="Wi-Fi / Ethernet",
                protocol=PROTO_IP,
                role=ROLE_NETWORK,
                network=net_id,
                technologies=["wifi", "ethernet"],
                available=True,
                virtual=True,
                parent=hub_id,
            )
        )
        uplink = topo.add_link(hub_id, net_id, LINK_UPLINK)
        if uplink is not None:
            uplink.tree = True
        for member in ip_members:
            node = topo.nodes[member]
            node.network = net_id
            node.parent = net_id
            link = topo.add_link(
                net_id, member, LINK_UPLINK, SCALE_RSSI, rssi_target=node.rssi
            )
            if link is not None:
                link.tree = True


def _pick_root(
    topo: Topology, members: set[str], preferred_ext: set[str], b: _ThreadBuilder
) -> str | None:
    """Choose the node the Thread tree hangs from."""
    for ext in preferred_ext:
        node_id = b.by_ext.get(ext)
        if node_id in members:
            return node_id
    ranked = sorted(
        members,
        key=lambda m: (
            "otbr" not in topo.nodes[m].attrs,
            topo.nodes[m].role != ROLE_BORDER_ROUTER,
            topo.nodes[m].role != ROLE_LEADER,
            topo.nodes[m].role not in ROUTING_ROLES,
            m,
        ),
    )
    if ranked and topo.nodes[ranked[0]].role in ROUTING_ROLES:
        return ranked[0]
    return None
