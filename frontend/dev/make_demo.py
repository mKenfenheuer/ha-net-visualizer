"""Generate dev/demo.json, a synthetic topology for working on the panel.

Run from the repository root with a Python that has Home Assistant installed:
    python frontend/dev/make_demo.py
"""

from __future__ import annotations

import base64
import json
from pathlib import Path
import random
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from custom_components.net_visualizer.topology import build_topology  # noqa: E402

random.seed(7)
AREAS = ["Living room", "Kitchen", "Bedroom", "Office", "Hallway", "Bathroom", "Garden"]


def ieee(i: int) -> str:
    return ":".join(f"{b:02x}" for b in (0x84, 0x18, 0x26, 0, 0, 0x10, i >> 8, i & 0xFF))


def nb(target, device_type, rel, lqi, rx="On"):
    return {"ieee": target, "device_type": device_type, "relationship": rel,
            "lqi": str(lqi), "rx_on_when_idle": rx, "nwk": "0x1234", "depth": "1"}


meta: dict[str, dict] = {}
zigbee = []
coord = ieee(0)
routers = [ieee(i) for i in range(1, 7)]
sensors = [ieee(i) for i in range(20, 32)]
coord_nb = [nb(r, "Router", "Sibling", random.randint(60, 250)) for r in routers[:3]]
coord_nb.append(nb("00:11:22:33:44:55:66:77", "Router", "Sibling", 40))
router_nb: dict[str, list] = {r: [] for r in routers}
for idx, r in enumerate(routers):
    if idx < 3:
        router_nb[r].append(nb(coord, "Coordinator", "Sibling", random.randint(60, 250)))
    for other in routers:
        if other != r and random.random() < 0.45:
            router_nb[r].append(nb(other, "Router", "Sibling", random.randint(20, 240)))
for idx, s in enumerate(sensors):
    parent = coord if idx < 3 else routers[idx % len(routers)]
    entry = nb(s, "EndDevice", "Child", random.choice([40, 90, 150, 200, 230]), rx="Off")
    (coord_nb if parent == coord else router_nb[parent]).append(entry)

zigbee.append({"ieee": coord, "nwk": 0, "name": "SONOFF Dongle-M", "manufacturer": "SONOFF",
               "model": "Dongle-M", "lqi": 255, "rssi": 0, "available": True,
               "device_type": "Coordinator", "active_coordinator": True,
               "signature": {"node_descriptor": {"mac_capability_flags": 143}},
               "neighbors": coord_nb, "routes": [], "device_reg_id": "z0", "power_source": "Mains"})
meta["z0"] = {"name": "Zigbee coordinator", "icon_hint": None}
names = ["Ceiling light", "Floor lamp", "Plug coffee", "Light strip", "Plug TV", "Pendant"]
for i, r in enumerate(routers):
    dev_id = f"zr{i}"
    meta[dev_id] = {"name": names[i], "area_name": AREAS[i % len(AREAS)],
                    "icon_hint": "switch" if "Plug" in names[i] else "light"}
    zigbee.append({"ieee": r, "nwk": 100 + i, "manufacturer": "IKEA of Sweden" if i % 2 else "OSRAM",
                   "model": "TRADFRI bulb" if i % 2 else "Surface Light TW", "lqi": 120, "rssi": -70,
                   "available": i != 5, "device_type": "Router",
                   "signature": {"node_descriptor": {"mac_capability_flags": 142}},
                   "neighbors": router_nb[r], "routes": [], "device_reg_id": dev_id,
                   "power_source": "Mains", "last_seen": "2026-12-01T10:20:00"})
kinds = [("Temperature", "sensor.temperature"), ("Door", "binary_sensor.door"),
         ("Motion", "binary_sensor.motion"), ("Window", "binary_sensor.window")]
for i, s in enumerate(sensors):
    dev_id = f"zs{i}"
    label, hint = kinds[i % len(kinds)]
    meta[dev_id] = {"name": f"{label} {AREAS[i % len(AREAS)]}", "area_name": AREAS[i % len(AREAS)],
                    "icon_hint": hint}
    zigbee.append({"ieee": s, "nwk": 300 + i, "manufacturer": "SONOFF" if i % 3 else "Aqara",
                   "model": "SNZB-02LD" if i % 3 else "MCCGQ11LM", "lqi": 180, "rssi": -60,
                   "available": i != 7, "device_type": "EndDevice",
                   "signature": {"node_descriptor": {"mac_capability_flags": 128}},
                   "neighbors": [], "routes": [], "device_reg_id": dev_id,
                   "power_source": "Battery or Unknown", "last_seen": "2026-12-01T10:24:02"})

PAN = "9f3a1c22b4d05e61"
BR = "3e1f00aa12bc907b"
HOMEPOD = "5e1fa21c0b6e9d02"


def ext(i: int) -> str:
    return f"1a2b3c4d5e6f{i:04x}"


def b64(h: str) -> str:
    return base64.b64encode(bytes.fromhex(h)).decode()


thread_routers = [ext(i) for i in range(1, 7)]
thread_sleepy = [ext(i) for i in range(20, 34)]
neigh: dict[str, list] = {e: [] for e in thread_routers + thread_sleepy}


def tn(e, lq, child=False, rx=True, ftd=True, rloc=0):
    return {"0": int(e, 16), "1": 5, "2": rloc, "5": lq, "6": -60 - random.randint(0, 30),
            "7": -60 - random.randint(0, 30), "10": rx, "11": ftd, "13": child}


for i, r in enumerate(thread_routers):
    if i < 3:
        neigh[r].append(tn(BR, random.choice([2, 3, 3]), rloc=0x0400))
    for other in thread_routers:
        if other != r and random.random() < 0.5:
            neigh[r].append(tn(other, random.choice([1, 2, 3])))
for i, s in enumerate(thread_sleepy):
    parent = thread_routers[i % len(thread_routers)]
    lq = random.choice([1, 2, 3, 3])
    neigh[parent].append(tn(s, lq, child=True, rx=False, ftd=False))
    neigh[s].append(tn(parent, lq))

matter = []
ids: dict[int, str] = {}
products = [("DUBBELKISEL 30W", "light"), ("TAPP plug", "switch"), ("Nanoleaf Essentials", "light")]
for i, e in enumerate(thread_routers + thread_sleepy):
    node_id = i + 1
    router = e in thread_routers
    product, hint = products[i % 3] if router else (
        ("MYGGBETT door/window sensor", "binary_sensor.door") if i % 2 else
        ("ALPSTUGA air quality monitor", "sensor.carbon_dioxide"))
    dev_id = f"m{node_id}"
    ids[node_id] = dev_id
    area = AREAS[i % len(AREAS)]
    meta[dev_id] = {"name": f"{product.split()[0].title()} {area}", "area_name": area,
                    "manufacturer": "IKEA of Sweden", "model": product, "icon_hint": hint,
                    "sw_version": "1.1.4"}
    matter.append({"node_id": node_id, "available": i != 12, "attributes": {
        "0/40/1": "IKEA of Sweden", "0/40/2": 4476, "0/40/3": product, "0/40/4": 32768 + i,
        "0/40/10": "1.1.4", "0/49/65532": 2, "0/51/1": random.randint(1, 30),
        "0/51/2": random.randint(3600, 3600 * 24 * 30), "0/51/4": 1,
        "0/51/0": [{"0": "ot0", "1": True, "4": b64(e), "7": 4,
                    "6": [b64(f"fd11223344550001{e}")]}],
        "0/53/0": 15, "0/53/1": 5 if router else 2, "0/53/2": "ha-thread-1a2b",
        "0/53/3": 0x1A2B, "0/53/4": int(PAN, 16), "0/53/9": 1234,
        "0/53/7": neigh[e], "0/53/8": [],
    }})
matter.append({"node_id": 99, "available": True, "attributes": {
    "0/40/1": "Eve Systems", "0/40/3": "Eve Energy", "0/49/65532": 1, "0/54/4": -78,
    "0/54/3": 6}})
ids[99] = "m99"
meta["m99"] = {"name": "Eve Energy Office", "area_name": "Office", "icon_hint": "switch"}

snapshot = build_topology(
    hub_name="Home",
    zigbee_devices=zigbee,
    zigbee_network={"channel": 15, "pan_id": "0x1A2B", "extended_pan_id": "a1:b2:c3:d4:e5:f6:07:18",
                    "radio_type": "ezsp"},
    matter_nodes=matter,
    matter_device_ids=ids,
    border_routers=[
        {"instance_name": "OpenThread BorderRouter #907B", "extended_address": BR,
         "extended_pan_id": PAN, "network_name": "ha-thread-1a2b", "vendor_name": "OpenThread",
         "model_name": "BorderRouter", "addresses": ["fd9f:3a1c:22b4:d05e:1234:5678:9abc:def0"],
         "thread_version": "1.4.0"},
        {"instance_name": "HomePod mini", "extended_address": HOMEPOD, "extended_pan_id": PAN,
         "network_name": "ha-thread-1a2b", "vendor_name": "Apple Inc.", "model_name": "HomePod mini"},
        {"instance_name": "Google TV Streamer #7E21", "extended_address": "4c2d8e10a3b7f2d9",
         "extended_pan_id": "7e21c0ffee0a1b2c", "network_name": "Google-7E21",
         "vendor_name": "Google Inc.", "model_name": "Google TV Streamer"},
    ],
    datasets=[{"extended_pan_id": PAN, "network_name": "ha-thread-1a2b", "channel": 15,
               "pan_id": "1a2b", "preferred": True, "preferred_extended_address": BR}],
    device_meta=meta,
    sources={"zha": {"available": True}, "matter": {"available": True},
             "thread": {"available": True}, "otbr": {"available": True, "api": None, "routers": 0}},
)
snapshot["generated_at"] = 1764582000
snapshot["duration_ms"] = 42
out = Path(__file__).with_name("demo.json")
out.write_text(json.dumps(snapshot, indent=1))
print(f"{len(snapshot['nodes'])} nodes, {len(snapshot['links'])} links, "
      f"{len(snapshot['issues'])} issues -> {out}")
