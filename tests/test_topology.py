"""Tests for the protocol independent topology builder."""

from __future__ import annotations

import base64

from custom_components.net_visualizer.topology import build_topology
from custom_components.net_visualizer.topology.matter import (
    decode_bytes,
    ext_address,
    parse_matter_node,
)
from custom_components.net_visualizer.topology.model import (
    LINK_CHILD,
    LINK_MESH,
    SCALE_ZIGBEE_LQI,
    Topology,
    quality_level,
    quality_score,
)

COORD = "00:12:4b:00:2a:1b:3c:4d"
LAMP_1 = "00:17:88:01:00:aa:bb:01"
LAMP_2 = "00:17:88:01:00:aa:bb:02"
SENSOR = "00:15:8d:00:01:cc:dd:01"
GHOST = "00:11:22:33:44:55:66:77"


def _neighbor(ieee, device_type, relationship, lqi, rx="On"):
    return {
        "device_type": device_type,
        "rx_on_when_idle": rx,
        "relationship": relationship,
        "ieee": ieee,
        "nwk": "0x1234",
        "depth": "1",
        "lqi": str(lqi),
    }


def _zha_device(ieee, device_type, neighbors, flags, **extra):
    return {
        "ieee": ieee,
        "nwk": 4660,
        "name": f"Test {device_type}",
        "manufacturer": "Test",
        "model": device_type,
        "lqi": 200,
        "rssi": -60,
        "available": True,
        "device_type": device_type,
        "signature": {"node_descriptor": {"mac_capability_flags": flags}},
        "neighbors": neighbors,
        "routes": [],
        "device_reg_id": f"dev-{ieee[-2:]}",
        "active_coordinator": device_type == "Coordinator",
        **extra,
    }


ZHA_DEVICES = [
    _zha_device(
        COORD,
        "Coordinator",
        [
            _neighbor(LAMP_1, "Router", "Sibling", 18),
            _neighbor(LAMP_2, "Router", "Sibling", 200),
            _neighbor(SENSOR, "EndDevice", "Child", 200, rx="Off"),
            _neighbor(GHOST, "Router", "Sibling", 90),
        ],
        143,
    ),
    _zha_device(
        LAMP_1,
        "Router",
        [
            _neighbor(COORD, "Coordinator", "Sibling", 18),
            _neighbor(LAMP_2, "Router", "Sibling", 220),
        ],
        142,
    ),
    _zha_device(LAMP_2, "Router", [_neighbor(COORD, "Coordinator", "Sibling", 210)], 142),
    _zha_device(SENSOR, "EndDevice", [], 128, available=False),
]


def _b64(raw: bytes) -> str:
    return base64.b64encode(raw).decode()


EXT_ROUTER = "1a2b3c4d5e6f00c1"
EXT_SLEEPY = "1122334455667788"
EXT_BR = "3e1f00aa12bc907b"
EXT_FOREIGN = "4c2d8e10a3b7f2d9"
PAN = "9f3a1c22b4d05e61"


def _matter_thread_node(node_id, ext, role, neighbors=(), routes=(), partition=1):
    return {
        "node_id": node_id,
        "available": True,
        "attributes": {
            "0/40/1": "IKEA of Sweden",
            "0/40/3": f"Product {node_id}",
            "0/49/65532": 2,
            "0/51/0": [
                {
                    "0": "ot0",
                    "1": True,
                    "4": _b64(bytes.fromhex(ext)),
                    "6": [_b64(bytes.fromhex("fd11223344550001a1b2c3d4e5f6789a"))],
                    "7": 4,
                }
            ],
            "0/53/0": 15,
            "0/53/1": role,
            "0/53/2": "ha-thread-1a2b",
            "0/53/3": 0x1A2B,
            "0/53/4": int(PAN, 16),
            "0/53/7": list(neighbors),
            "0/53/8": list(routes),
            "0/53/9": partition,
        },
    }


def _thread_neighbor(ext, lqi, is_child=False, rx_on=True, ftd=True, rloc=0x1400):
    return {
        "0": int(ext, 16),
        "1": 10,
        "2": rloc,
        "5": lqi,
        "6": -70,
        "7": -68,
        "10": rx_on,
        "11": ftd,
        "13": is_child,
    }


MATTER_NODES = [
    _matter_thread_node(
        2,
        EXT_ROUTER,
        5,
        neighbors=[
            _thread_neighbor(EXT_BR, 3, rloc=0x0400),
            _thread_neighbor(EXT_SLEEPY, 2, is_child=True, rx_on=False, ftd=False, rloc=0x1401),
        ],
    ),
    _matter_thread_node(
        3, EXT_SLEEPY, 2, neighbors=[_thread_neighbor(EXT_ROUTER, 2, rloc=0x1400)]
    ),
    {
        "node_id": 9,
        "available": True,
        "attributes": {
            "0/40/3": "Wi-Fi plug",
            "0/49/65532": 1,
            "0/54/4": -82,
        },
    },
]

BORDER_ROUTERS = [
    {
        "instance_name": "OpenThread BorderRouter #907B",
        "extended_address": EXT_BR,
        "extended_pan_id": PAN,
        "network_name": "ha-thread-1a2b",
        "vendor_name": "OpenThread",
        "model_name": "BorderRouter",
        "addresses": ["fd9f:3a1c:22b4:d05e:1234:5678:9abc:def0"],
    },
    {
        "instance_name": "Streamer #7E21",
        "extended_address": EXT_FOREIGN,
        "extended_pan_id": "7e21c0ffee0a1b2c",
        "network_name": "Google-7E21",
        "vendor_name": "Google Inc.",
        "model_name": "TV Streamer",
    },
]

DATASETS = [
    {
        "extended_pan_id": PAN,
        "network_name": "ha-thread-1a2b",
        "channel": 15,
        "pan_id": "1a2b",
        "preferred": True,
        "preferred_extended_address": EXT_BR,
    }
]


def _build():
    return build_topology(
        hub_name="Home",
        zigbee_devices=ZHA_DEVICES,
        zigbee_network={"channel": 15, "extended_pan_id": "a1:b2:c3:d4:e5:f6:07:18"},
        matter_nodes=MATTER_NODES,
        matter_device_ids={2: "dev-matter-2"},
        border_routers=BORDER_ROUTERS,
        datasets=DATASETS,
        device_meta={"dev-matter-2": {"name": "Shelf light", "area_name": "Living room"}},
    )


def _nodes(snapshot):
    return {n["id"]: n for n in snapshot["nodes"]}


def test_quality_scale() -> None:
    """Scores and levels follow the documented thresholds."""
    assert quality_score(255, SCALE_ZIGBEE_LQI) == 100
    assert quality_level(quality_score(18, SCALE_ZIGBEE_LQI)) == "poor"
    assert quality_level(quality_score(3, "thread_lq")) == "good"
    assert quality_level(None) == "unknown"


def test_link_merge_keeps_direction() -> None:
    """Metrics from both sides land on one link with the right orientation."""
    topo = Topology()
    topo.add_link("a", "b", LINK_MESH, SCALE_ZIGBEE_LQI, lqi_source=100)
    link = topo.add_link("b", "a", LINK_MESH, SCALE_ZIGBEE_LQI, lqi_source=50)
    assert link.metrics == {"lqi_source": 100, "lqi_target": 50}
    assert link.quality == quality_score(50, SCALE_ZIGBEE_LQI)
    # Upgrading to a child link re-orients parent -> child.
    link = topo.add_link("b", "a", LINK_CHILD, SCALE_ZIGBEE_LQI)
    assert (link.source, link.target, link.kind) == ("b", "a", LINK_CHILD)
    assert link.metrics == {"lqi_source": 50, "lqi_target": 100}


def test_zigbee_tree() -> None:
    """Routers route via the best path, children attach to their parent."""
    nodes = _nodes(_build())
    coord = f"zigbee:{COORD}"
    assert nodes[coord]["role"] == "coordinator"
    assert nodes[coord]["parent"] == "hub"
    # LAMP_1 has a weak direct link (18) but strong ones via LAMP_2 (220, 200).
    assert nodes[f"zigbee:{LAMP_2}"]["parent"] == coord
    assert nodes[f"zigbee:{LAMP_1}"]["parent"] == f"zigbee:{LAMP_2}"
    assert nodes[f"zigbee:{SENSOR}"]["parent"] == coord
    assert nodes[f"zigbee:{SENSOR}"]["role"] == "sleepy_end_device"
    ghost = nodes[f"zigbee:{GHOST}"]
    assert ghost["attrs"]["unknown_to_zha"] is True


def test_matter_parsing() -> None:
    """Extended address, role and IPs come out of the raw attributes."""
    info = parse_matter_node(MATTER_NODES[0])
    assert info["transport"] == "thread"
    assert info["thread"]["ext_address"] == EXT_ROUTER
    assert info["thread"]["role"] == "router"
    assert info["thread"]["ext_pan_id"] == PAN
    assert info["ip_addresses"] == ["fd11:2233:4455:1:a1b2:c3d4:e5f6:789a"]
    assert decode_bytes("1a2b3c4d5e6f00c1") == bytes.fromhex("1a2b3c4d5e6f00c1")
    assert ext_address(0x1A2B3C4D5E6F00C1) == EXT_ROUTER


def test_thread_tree_and_networks() -> None:
    """Matter nodes join the border router's network, foreign BRs get their own."""
    snapshot = _build()
    nodes = _nodes(snapshot)
    net = f"threadnet:{PAN}"
    br = f"thread:{EXT_BR}"
    assert nodes[net]["parent"] == "hub"
    assert nodes[br]["role"] == "border_router"
    assert nodes[br]["parent"] == net
    assert nodes["matter:2"]["parent"] == br
    assert nodes["matter:2"]["name"] == "Shelf light"
    assert nodes["matter:3"]["parent"] == "matter:2"
    assert nodes["matter:3"]["network"] == net
    assert nodes[f"thread:{EXT_FOREIGN}"]["network"] == "threadnet:7e21c0ffee0a1b2c"
    assert nodes["matter:9"]["parent"] == "ipnet"
    keys = {i["key"] for i in snapshot["issues"]}
    assert "thread_multiple_networks" in keys
    assert "offline" in keys
    assert "weak_links" in keys  # Wi-Fi plug at -82 dBm
    # Every node except the hub has a parent and a tree link to it.
    tree = {(lk["source"], lk["target"]) for lk in snapshot["links"] if lk["tree"]}
    for node in snapshot["nodes"]:
        if node["id"] == "hub":
            continue
        assert node["parent"] is not None, node["id"]
        assert (node["parent"], node["id"]) in tree or (node["id"], node["parent"]) in tree


def test_thread_partition_issue() -> None:
    """Different partition ids in one network raise an error."""
    nodes = [
        _matter_thread_node(2, EXT_ROUTER, 5, partition=1),
        _matter_thread_node(4, "0102030405060708", 5, partition=2),
    ]
    snapshot = build_topology(hub_name="Home", matter_nodes=nodes)
    assert snapshot["issues"][0]["key"] == "thread_partitioned"


def test_otbr_routes_and_children() -> None:
    """OTBR route and child tables add links and placeholder children."""
    otbr = {
        "node": {"ext_address": EXT_BR, "rloc16": 0x0400, "ext_pan_id": PAN},
        "routers": [
            {
                "ext_address": EXT_BR,
                "rloc16": 0x0400,
                "route": [{"router_id": 5, "lq_in": 3, "lq_out": 2}],
                "children": [{"child_id": 7, "mode": {"rx_on_when_idle": False}}],
            },
            {"ext_address": EXT_ROUTER, "rloc16": 0x1400, "route": []},
        ],
        "devices": [],
    }
    snapshot = build_topology(
        hub_name="Home",
        matter_nodes=[_matter_thread_node(2, EXT_ROUTER, 5)],
        otbr=otbr,
        datasets=DATASETS,
    )
    nodes = _nodes(snapshot)
    br = f"thread:{EXT_BR}"
    assert nodes["matter:2"]["parent"] == br
    child = nodes[f"thread:rloc:{PAN}:0407"]
    assert child["parent"] == br
    assert child["role"] == "sleepy_end_device"


def test_empty() -> None:
    """Without any source only the hub remains."""
    snapshot = build_topology(hub_name="Home")
    assert [n["id"] for n in snapshot["nodes"]] == ["hub"]
    assert snapshot["issues"] == []


def test_zigbee_in_process_objects() -> None:
    """ZHA's in-process info holds zigpy objects; both raw and encoded work."""
    from homeassistant.helpers.json import json_bytes
    from homeassistant.util.json import json_loads
    import zigpy.types as t
    import zigpy.zdo.types as zdo_t

    descriptor = zdo_t.NodeDescriptor(
        logical_type=zdo_t.LogicalType.EndDevice,
        complex_descriptor_available=0,
        user_descriptor_available=0,
        reserved=0,
        aps_flags=0,
        frequency_band=zdo_t.NodeDescriptor.FrequencyBand.Freq2400MHz,
        mac_capability_flags=zdo_t.NodeDescriptor.MACCapabilityFlags.AllocateAddress,
        manufacturer_code=4742,
        maximum_buffer_size=74,
        maximum_incoming_transfer_size=404,
        server_mask=10752,
        maximum_outgoing_transfer_size=404,
        descriptor_capability_field=zdo_t.NodeDescriptor.DescriptorCapability.NONE,
    )
    coordinator = {
        **ZHA_DEVICES[0],
        "ieee": str(t.EUI64.convert(COORD)),  # HA converts ieee with str()
        "nwk": t.NWK(0),
        "neighbors": [_neighbor(SENSOR, "EndDevice", "Child", 200, rx="Off")],
    }
    sensor = {
        **ZHA_DEVICES[3],
        "ieee": str(t.EUI64.convert(SENSOR)),
        "nwk": t.NWK(0x1234),
        "signature": {"node_descriptor": descriptor},
    }
    for devices in (
        [coordinator, sensor],
        [json_loads(json_bytes(d)) for d in (coordinator, sensor)],
    ):
        nodes = _nodes(build_topology(hub_name="Home", zigbee_devices=devices))
        node = nodes[f"zigbee:{SENSOR}"]
        assert node["role"] == "sleepy_end_device"
        assert node["parent"] == f"zigbee:{COORD}"
        assert node["attrs"]["nwk"] == "0x1234"


def test_broken_source_does_not_break_snapshot() -> None:
    """An exception in one protocol is reported, the rest still builds."""
    snapshot = build_topology(
        hub_name="Home",
        zigbee_devices=[{"ieee": COORD, "neighbors": "not a list of dicts"}],
        matter_nodes=MATTER_NODES,
        sources={"zha": {"available": True}},
    )
    assert snapshot["sources"]["zha"]["available"] is False
    assert "matter:2" in _nodes(snapshot)
