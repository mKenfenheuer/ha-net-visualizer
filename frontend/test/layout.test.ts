import { test } from "node:test";
import assert from "node:assert/strict";
import { busPath, layoutTree, type LayoutOptions } from "../src/layout.ts";
import { computeVisibility, spotlightSet } from "../src/filters.ts";
import { emptyFilters, type NvNode, type NvTopology } from "../src/types.ts";

const OPTS: LayoutOptions = { nodeW: 100, nodeH: 80, gapX: 10, gapY: 60, rowGap: 50, maxRowWidth: 320 };

test("leaves wrap into rows of maxRowWidth", () => {
  const children = new Map([["hub", ["a", "b", "c", "d", "e"]]]);
  const { nodes, width } = layoutTree("hub", children, OPTS);
  assert.equal(width, 3 * 100 + 2 * 10);
  assert.equal(nodes.get("a")!.row, 0);
  assert.equal(nodes.get("d")!.row, 1);
  assert.equal(nodes.get("d")!.gridLeft, nodes.get("a")!.x);
  assert.equal(nodes.get("d")!.y, nodes.get("a")!.y + 80 + 50);
});

test("parent is centred over its subtrees and nodes never overlap", () => {
  const children = new Map([
    ["hub", ["r1", "r2"]],
    ["r1", ["x", "y"]],
    ["r2", ["z"]],
  ]);
  const { nodes } = layoutTree("hub", children, { ...OPTS, maxRowWidth: 1000 });
  const hub = nodes.get("hub")!;
  const r1 = nodes.get("r1")!;
  const r2 = nodes.get("r2")!;
  assert.ok(r1.x + 100 <= r2.x, "siblings overlap");
  assert.ok(hub.cx > r1.cx && hub.cx < r2.cx);
  const boxes = [...nodes.values()];
  for (const a of boxes) {
    for (const b of boxes) {
      if (a === b || a.y !== b.y) continue;
      assert.ok(a.x + 100 <= b.x || b.x + 100 <= a.x, `${a.id} overlaps ${b.id}`);
    }
  }
});

test("wide subtrees wrap into rows below each other", () => {
  const children = new Map([
    ["hub", ["n1", "n2"]],
    ["n1", ["a", "b", "c"]],
    ["n2", ["d", "e", "f"]],
  ]);
  const { nodes, width } = layoutTree("hub", children, OPTS);
  assert.equal(width, 320);
  assert.equal(nodes.get("n2")!.row, 1);
  assert.ok(nodes.get("n2")!.y > nodes.get("a")!.y + 80);
});

test("bus path for later rows routes through the trunk", () => {
  const children = new Map([["hub", ["a", "b", "c", "d"]]]);
  const { nodes } = layoutTree("hub", children, OPTS);
  const path = busPath(nodes.get("hub")!, nodes.get("d")!, OPTS);
  assert.match(path.trunk, /V\d+H-?\d+(\.\d+)?V/);
  assert.equal(path.dropTop, nodes.get("d")!.y - 25);
});

function node(id: string, parent: string | null, extra: Partial<NvNode> = {}): NvNode {
  return {
    id, name: id, protocol: "zigbee", role: "router", network: "zigbee:x", technologies: [],
    available: true, virtual: false, device_id: null, manufacturer: null, model: null,
    sw_version: null, area_id: null, area_name: null, icon_hint: null, lqi: null, rssi: null,
    last_seen: null, parent, depth: 0, attrs: {}, ...extra,
  };
}

const TOPO: NvTopology = {
  nodes: [
    node("hub", null, { virtual: true, role: "hub", protocol: "hub" }),
    node("coord", "hub", { role: "coordinator" }),
    node("router", "coord"),
    node("sensor", "router", { role: "sleepy_end_device", area_name: "Kitchen" }),
    node("lamp", "coord", { role: "end_device", available: false }),
  ],
  links: [
    { id: "a", source: "router", target: "sensor", kind: "child", tree: true, scale: "zigbee_lqi", quality: 20, level: "poor", metrics: {} },
    { id: "b", source: "router", target: "lamp", kind: "mesh", tree: false, scale: "zigbee_lqi", quality: 90, level: "good", metrics: {} },
  ],
  networks: [], issues: [], sources: {}, generated_at: 0, duration_ms: 0,
};

const TOGGLES = { endDevices: true, meshLinks: false, linkLabels: true, spotlight: true, qualityColors: true };

test("filter keeps ancestors as dimmed context", () => {
  const filters = { ...emptyFilters(), areas: new Set(["Kitchen"]) };
  const { visible, context } = computeVisibility(TOPO, filters, TOGGLES, "topology");
  assert.deepEqual([...visible].sort(), ["coord", "hub", "router", "sensor"]);
  assert.deepEqual([...context].sort(), ["coord", "router"]);
});

test("infrastructure view hides end devices", () => {
  const { visible } = computeVisibility(TOPO, emptyFilters(), TOGGLES, "infrastructure");
  assert.deepEqual([...visible].sort(), ["coord", "hub", "router"]);
});

test("quality filter uses the link to the parent", () => {
  const filters = { ...emptyFilters(), quality: new Set(["poor" as const]) };
  const { visible } = computeVisibility(TOPO, filters, TOGGLES, "topology");
  assert.ok(visible.has("sensor"));
  assert.ok(!visible.has("lamp"));
});

test("only the selected network is visible", () => {
  const topo: NvTopology = {
    ...TOPO,
    nodes: [...TOPO.nodes, node("thread-dev", "hub", { network: "threadnet:x", protocol: "thread" })],
  };
  const { visible } = computeVisibility(topo, emptyFilters(), TOGGLES, "topology", "threadnet:x");
  assert.deepEqual([...visible].sort(), ["hub", "thread-dev"]);
  const all = computeVisibility(topo, emptyFilters(), TOGGLES, "topology", "zigbee:x").visible;
  assert.ok(!all.has("thread-dev") && all.has("sensor"));
});

test("spotlight includes ancestors, descendants and radio neighbours", () => {
  const set = spotlightSet(TOPO, "router");
  assert.deepEqual([...set].sort(), ["coord", "hub", "lamp", "router", "sensor"]);
});
