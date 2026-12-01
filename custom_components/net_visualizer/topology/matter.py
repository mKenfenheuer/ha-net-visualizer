"""Parse Matter node attributes into network facts.

Input per node is a dict with ``node_id``, ``available``, ``attributes``
(the raw ``"endpoint/cluster/attribute"`` map of the Matter server) and a
few optional fields. Struct values use numeric field ids as string keys;
byte strings arrive base64 encoded.
"""

from __future__ import annotations

import base64
import binascii
import ipaddress
from typing import Any

from .model import (
    ROLE_END_DEVICE,
    ROLE_LEADER,
    ROLE_REED,
    ROLE_ROUTER,
    ROLE_SLEEPY_END_DEVICE,
    ROLE_UNKNOWN,
    to_int,
)

# Cluster ids
CL_BASIC = 40
CL_NETWORK_COMMISSIONING = 49
CL_GENERAL_DIAGNOSTICS = 51
CL_THREAD_DIAGNOSTICS = 53
CL_WIFI_DIAGNOSTICS = 54
CL_ETHERNET_DIAGNOSTICS = 55

FEATURE_MAP = 65532

THREAD_ROLES = {
    2: ROLE_SLEEPY_END_DEVICE,
    3: ROLE_END_DEVICE,
    4: ROLE_REED,
    5: ROLE_ROUTER,
    6: ROLE_LEADER,
}

INTERFACE_TYPES = {0: "unspecified", 1: "wifi", 2: "ethernet", 3: "cellular", 4: "thread"}

BOOT_REASONS = {
    0: "unspecified",
    1: "power_on_reboot",
    2: "brown_out_reset",
    3: "software_watchdog_reset",
    4: "hardware_watchdog_reset",
    5: "software_update_completed",
    6: "software_reset",
}


def matter_node_id(node_id: int) -> str:
    """Return the topology id of a Matter node."""
    return f"matter:{node_id}"


def field(struct: Any, index: int, *names: str) -> Any:
    """Read a struct field by numeric id or by one of its names."""
    if not isinstance(struct, dict):
        return None
    for key in (str(index), index, *names):
        if key in struct:
            return struct[key]
    return None


def decode_bytes(value: Any) -> bytes | None:
    """Decode a Matter octet string (base64, hex or int)."""
    if value is None:
        return None
    if isinstance(value, (bytes, bytearray)):
        return bytes(value)
    if isinstance(value, int):
        return value.to_bytes(8, "big") if value >= 0 else None
    if isinstance(value, str):
        text = value.strip()
        if not text:
            return b""
        hex_text = text.replace(":", "")
        # Hex forms of a MAC, an extended address or an IPv6 address. The
        # base64 forms of these lengths always carry padding, so they cannot
        # be mistaken for hex.
        if len(hex_text) in (12, 16, 32) and all(
            c in "0123456789abcdefABCDEF" for c in hex_text
        ):
            return bytes.fromhex(hex_text)
        try:
            return base64.b64decode(text, validate=True)
        except (binascii.Error, ValueError):
            try:
                return bytes.fromhex(hex_text)
            except ValueError:
                return None
    return None


def ext_address(value: Any) -> str | None:
    """Normalise an extended (EUI-64 style) address to 16 lowercase hex digits."""
    if value is None:
        return None
    if isinstance(value, int):
        return f"{value:016x}"
    raw = decode_bytes(value)
    if raw is None or len(raw) != 8:
        return None
    return raw.hex()


def _ip_list(values: Any) -> list[str]:
    result: list[str] = []
    for value in values or []:
        raw = decode_bytes(value)
        if raw is None:
            continue
        try:
            result.append(str(ipaddress.ip_address(raw)))
        except ValueError:
            continue
    return result


def _hex16(value: Any) -> str | None:
    number = to_int(value)
    return None if number is None else f"0x{number:04X}"


def parse_matter_node(raw: dict[str, Any]) -> dict[str, Any]:
    """Extract the network relevant facts from a Matter node."""
    attrs: dict[str, Any] = raw.get("attributes") or {}

    def get(cluster: int, attribute: int, endpoint: int = 0) -> Any:
        return attrs.get(f"{endpoint}/{cluster}/{attribute}")

    info: dict[str, Any] = {
        "node_id": raw.get("node_id"),
        "available": raw.get("available"),
        "is_bridge": bool(raw.get("is_bridge")),
        "date_commissioned": raw.get("date_commissioned"),
        "last_interview": raw.get("last_interview"),
        "vendor_name": get(CL_BASIC, 1),
        "vendor_id": get(CL_BASIC, 2),
        "product_name": get(CL_BASIC, 3),
        "product_id": get(CL_BASIC, 4),
        "node_label": get(CL_BASIC, 5),
        "hardware_version": get(CL_BASIC, 8),
        "software_version": get(CL_BASIC, 10),
        "serial_number": get(CL_BASIC, 15),
        "reboot_count": get(CL_GENERAL_DIAGNOSTICS, 1),
        "uptime": get(CL_GENERAL_DIAGNOSTICS, 2),
        "boot_reason": BOOT_REASONS.get(to_int(get(CL_GENERAL_DIAGNOSTICS, 4)) or -1),
    }

    # Network interfaces (General Diagnostics).
    interfaces = []
    thread_ext = None
    ip_addresses: list[str] = []
    for iface in get(CL_GENERAL_DIAGNOSTICS, 0) or []:
        iface_type = INTERFACE_TYPES.get(to_int(field(iface, 7, "type")) or 0, "unspecified")
        hw = decode_bytes(field(iface, 4, "hardwareAddress"))
        ips = _ip_list(field(iface, 6, "IPv6Addresses", "iPv6Addresses")) + _ip_list(
            field(iface, 5, "IPv4Addresses", "iPv4Addresses")
        )
        interfaces.append(
            {
                "name": field(iface, 0, "name"),
                "operational": field(iface, 1, "isOperational"),
                "type": iface_type,
                "hardware_address": hw.hex(":") if hw else None,
                "ip_addresses": ips,
            }
        )
        ip_addresses.extend(ips)
        if iface_type == "thread" and hw and len(hw) == 8:
            thread_ext = hw.hex()
    info["interfaces"] = interfaces
    info["ip_addresses"] = ip_addresses

    # Transport: Network Commissioning feature map, then cluster presence.
    feature_map = to_int(get(CL_NETWORK_COMMISSIONING, FEATURE_MAP))
    transport = None
    if feature_map is not None:
        if feature_map & 0x2:
            transport = "thread"
        elif feature_map & 0x1:
            transport = "wifi"
        elif feature_map & 0x4:
            transport = "ethernet"
    if transport is None:
        clusters = {key.split("/")[1] for key in attrs if key.startswith("0/")}
        if str(CL_THREAD_DIAGNOSTICS) in clusters or thread_ext:
            transport = "thread"
        elif str(CL_WIFI_DIAGNOSTICS) in clusters:
            transport = "wifi"
        elif str(CL_ETHERNET_DIAGNOSTICS) in clusters:
            transport = "ethernet"
    info["transport"] = transport

    if transport == "wifi":
        bssid = decode_bytes(get(CL_WIFI_DIAGNOSTICS, 0))
        info["wifi"] = {
            "bssid": bssid.hex(":") if bssid else None,
            "security_type": get(CL_WIFI_DIAGNOSTICS, 1),
            "wifi_version": get(CL_WIFI_DIAGNOSTICS, 2),
            "channel": get(CL_WIFI_DIAGNOSTICS, 3),
            "rssi": to_int(get(CL_WIFI_DIAGNOSTICS, 4)),
        }

    if transport == "thread":
        thread_ext = thread_ext or ext_address(get(CL_THREAD_DIAGNOSTICS, 63))
        ext_pan = to_int(get(CL_THREAD_DIAGNOSTICS, 4))
        role_raw = to_int(get(CL_THREAD_DIAGNOSTICS, 1))
        info["thread"] = {
            "ext_address": thread_ext,
            "rloc16": to_int(get(CL_THREAD_DIAGNOSTICS, 64)),
            "role": THREAD_ROLES.get(role_raw or 0, ROLE_UNKNOWN),
            "role_raw": role_raw,
            "channel": get(CL_THREAD_DIAGNOSTICS, 0),
            "network_name": get(CL_THREAD_DIAGNOSTICS, 2),
            "pan_id": _hex16(get(CL_THREAD_DIAGNOSTICS, 3)),
            "ext_pan_id": f"{ext_pan:016x}" if ext_pan is not None else None,
            "partition_id": get(CL_THREAD_DIAGNOSTICS, 9),
            "leader_router_id": get(CL_THREAD_DIAGNOSTICS, 13),
            "active_faults": get(CL_THREAD_DIAGNOSTICS, 62) or [],
            "neighbors": [_parse_neighbor(n) for n in get(CL_THREAD_DIAGNOSTICS, 7) or []],
            "routes": [_parse_route(r) for r in get(CL_THREAD_DIAGNOSTICS, 8) or []],
        }
        if info["thread"]["rloc16"] is not None:
            info["thread"]["rloc16_hex"] = _hex16(info["thread"]["rloc16"])
    return info


def _parse_neighbor(entry: Any) -> dict[str, Any]:
    return {
        "ext_address": ext_address(field(entry, 0, "extAddress")),
        "age": to_int(field(entry, 1, "age")),
        "rloc16": to_int(field(entry, 2, "rloc16")),
        "lqi": to_int(field(entry, 5, "lqi", "LQI")),
        "average_rssi": to_int(field(entry, 6, "averageRssi")),
        "last_rssi": to_int(field(entry, 7, "lastRssi")),
        "frame_error_rate": to_int(field(entry, 8, "frameErrorRate")),
        "message_error_rate": to_int(field(entry, 9, "messageErrorRate")),
        "rx_on_when_idle": field(entry, 10, "rxOnWhenIdle"),
        "full_thread_device": field(entry, 11, "fullThreadDevice"),
        "is_child": bool(field(entry, 13, "isChild")),
    }


def _parse_route(entry: Any) -> dict[str, Any]:
    return {
        "ext_address": ext_address(field(entry, 0, "extAddress")),
        "rloc16": to_int(field(entry, 1, "rloc16")),
        "router_id": to_int(field(entry, 2, "routerId")),
        "next_hop": to_int(field(entry, 3, "nextHop")),
        "path_cost": to_int(field(entry, 4, "pathCost")),
        "lq_in": to_int(field(entry, 5, "LQIIn", "lqiIn")),
        "lq_out": to_int(field(entry, 6, "LQIOut", "lqiOut")),
        "age": to_int(field(entry, 7, "age")),
        "allocated": field(entry, 8, "allocated"),
        "link_established": bool(field(entry, 9, "linkEstablished")),
    }
