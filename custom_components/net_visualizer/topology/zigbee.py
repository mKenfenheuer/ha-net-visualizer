"""Build the Zigbee part of the topology from ZHA device information.

The input is the list ZHA returns for its ``zha/devices`` WebSocket command
(``ZHADeviceProxy.zha_device_info``). Neighbor values arrive as strings, the
device level ``nwk`` as int, so every value goes through ``to_int``.
"""

from __future__ import annotations

from typing import Any

from .graph import assign_tree
from .model import (
    LINK_CHILD,
    LINK_MESH,
    LINK_UPLINK,
    PROTO_ZIGBEE,
    ROLE_COORDINATOR,
    ROLE_END_DEVICE,
    ROLE_ROUTER,
    ROLE_SLEEPY_END_DEVICE,
    ROLE_UNKNOWN,
    SCALE_ZIGBEE_LQI,
    Node,
    Topology,
    to_int,
)

MAC_CAP_RX_ON_WHEN_IDLE = 0x08


def zigbee_node_id(ieee: str) -> str:
    """Return the topology id for an IEEE address."""
    return f"zigbee:{ieee.lower()}"


def _role(device_type: str | None, rx_on_when_idle: bool | None) -> str:
    match (device_type or "").lower():
        case "coordinator":
            return ROLE_COORDINATOR
        case "router":
            return ROLE_ROUTER
        case "enddevice" | "end_device":
            return (
                ROLE_SLEEPY_END_DEVICE if rx_on_when_idle is False else ROLE_END_DEVICE
            )
    return ROLE_UNKNOWN


def _field(obj: Any, name: str) -> Any:
    """Read a key from a dict or an attribute from an object."""
    if isinstance(obj, dict):
        return obj.get(name)
    return getattr(obj, name, None)


def _rx_on_when_idle(device: dict[str, Any]) -> bool | None:
    descriptor = _field(device.get("signature") or {}, "node_descriptor")
    flags = to_int(_field(descriptor, "mac_capability_flags"))
    if flags is None:
        return None
    return bool(flags & MAC_CAP_RX_ON_WHEN_IDLE)


def _nwk_hex(value: Any) -> str | None:
    nwk = to_int(value)
    return None if nwk is None else f"0x{nwk:04X}"


def add_zigbee(
    topo: Topology,
    devices: list[dict[str, Any]],
    hub_id: str,
    network_info: dict[str, Any] | None,
    device_meta: dict[str, dict[str, Any]],
) -> None:
    """Add ZHA devices, their radio links and the derived tree."""
    if not devices:
        return
    info = network_info or {}
    ext_pan = info.get("extended_pan_id")
    network_id = f"zigbee:{ext_pan}" if ext_pan else "zigbee:default"
    topo.networks[network_id] = {
        "id": network_id,
        "protocol": PROTO_ZIGBEE,
        "name": "Zigbee",
        "attrs": {k: v for k, v in info.items() if v is not None},
    }

    known: set[str] = set()
    root: str | None = None
    for device in devices:
        ieee = str(device.get("ieee") or "")
        if not ieee:
            continue
        node_id = zigbee_node_id(ieee)
        known.add(node_id)
        meta = device_meta.get(device.get("device_reg_id") or "", {})
        rx_on = _rx_on_when_idle(device)
        role = _role(device.get("device_type"), rx_on)
        topo.add_node(
            Node(
                id=node_id,
                name=device.get("user_given_name")
                or meta.get("name")
                or device.get("name")
                or ieee,
                protocol=PROTO_ZIGBEE,
                role=role,
                network=network_id,
                technologies=[PROTO_ZIGBEE],
                available=device.get("available"),
                device_id=device.get("device_reg_id"),
                manufacturer=device.get("manufacturer") or meta.get("manufacturer"),
                model=device.get("model") or meta.get("model"),
                sw_version=meta.get("sw_version"),
                area_id=device.get("area_id") or meta.get("area_id"),
                area_name=meta.get("area_name"),
                icon_hint=meta.get("icon_hint"),
                lqi=to_int(device.get("lqi")),
                rssi=to_int(device.get("rssi")),
                last_seen=device.get("last_seen"),
                attrs={
                    "ieee": ieee,
                    "nwk": _nwk_hex(device.get("nwk")),
                    "device_type": device.get("device_type"),
                    "power_source": device.get("power_source"),
                    "rx_on_when_idle": rx_on,
                    "manufacturer_code": device.get("manufacturer_code"),
                    "quirk_applied": device.get("quirk_applied"),
                    "quirk_class": device.get("quirk_class"),
                    "active_coordinator": device.get("active_coordinator"),
                    "neighbor_count": len(device.get("neighbors") or []),
                    "route_count": len(device.get("routes") or []),
                },
            )
        )
        if role == ROLE_COORDINATOR and (
            device.get("active_coordinator") or root is None
        ):
            root = node_id

    for device in devices:
        ieee = str(device.get("ieee") or "")
        if not ieee:
            continue
        reporter = zigbee_node_id(ieee)
        for neighbor in device.get("neighbors") or []:
            n_ieee = str(neighbor.get("ieee") or "")
            if not n_ieee:
                continue
            relationship = (neighbor.get("relationship") or "").lower()
            if relationship == "previouschild":
                continue
            target = zigbee_node_id(n_ieee)
            rx_raw = str(neighbor.get("rx_on_when_idle", "")).lower()
            rx_on = True if rx_raw == "on" else False if rx_raw == "off" else None
            if target not in known:
                # The neighbor table references a device ZHA does not know,
                # for example a removed device or one paired elsewhere.
                known.add(target)
                topo.add_node(
                    Node(
                        id=target,
                        name=f"Unknown device {n_ieee[-8:]}",
                        protocol=PROTO_ZIGBEE,
                        role=_role(neighbor.get("device_type"), rx_on),
                        network=network_id,
                        technologies=[PROTO_ZIGBEE],
                        available=None,
                        attrs={
                            "ieee": n_ieee,
                            "nwk": _nwk_hex(neighbor.get("nwk")),
                            "device_type": neighbor.get("device_type"),
                            "unknown_to_zha": True,
                            "reported_by": reporter,
                        },
                    )
                )
            lqi = to_int(neighbor.get("lqi"))
            depth = to_int(neighbor.get("depth"))
            if relationship == "child":
                topo.hint_parent(target, reporter)
                topo.add_link(
                    reporter, target, LINK_CHILD, SCALE_ZIGBEE_LQI, lqi_source=lqi
                )
            elif relationship == "parent":
                topo.hint_parent(reporter, target)
                topo.add_link(
                    target, reporter, LINK_CHILD, SCALE_ZIGBEE_LQI, lqi_target=lqi
                )
            else:
                topo.add_link(
                    reporter,
                    target,
                    LINK_MESH,
                    SCALE_ZIGBEE_LQI,
                    lqi_source=lqi,
                    relationship_source=neighbor.get("relationship"),
                )
            if depth is not None:
                topo.nodes[target].attrs.setdefault("depth_reported", depth)

    members = {n for n in known if n in topo.nodes}
    if root is not None:
        topo.nodes[root].parent = hub_id
        link = topo.add_link(hub_id, root, LINK_UPLINK)
        if link is not None:
            link.tree = True
    assign_tree(topo, members, root, hub_id)
