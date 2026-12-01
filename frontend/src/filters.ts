import type { Filters, Level, NvLink, NvNode, NvTopology, Toggles, ViewMode } from "./types";

export const END_DEVICE_ROLES = new Set(["end_device", "sleepy_end_device", "reed", "unknown"]);

export const isEndDevice = (node: NvNode): boolean =>
  !node.virtual && END_DEVICE_ROLES.has(node.role);

export const nodeStatus = (node: NvNode): "online" | "offline" | "unknown" =>
  node.available === true ? "online" : node.available === false ? "offline" : "unknown";

/** Link between each node and its tree parent. */
export function parentLinks(topology: NvTopology): Map<string, NvLink> {
  const byPair = new Map<string, NvLink>();
  for (const link of topology.links) {
    byPair.set(`${link.source}|${link.target}`, link);
    byPair.set(`${link.target}|${link.source}`, link);
  }
  const result = new Map<string, NvLink>();
  for (const node of topology.nodes) {
    if (!node.parent) continue;
    const link = byPair.get(`${node.id}|${node.parent}`);
    if (link) result.set(node.id, link);
  }
  return result;
}

export function hasActiveFilters(filters: Filters): boolean {
  return (
    filters.search.trim() !== "" ||
    filters.status.size > 0 ||
    filters.roles.size > 0 ||
    filters.quality.size > 0 ||
    filters.areas.size > 0 ||
    filters.manufacturers.size > 0
  );
}

function searchText(node: NvNode): string {
  const a = node.attrs ?? {};
  return [
    node.name,
    node.model,
    node.manufacturer,
    node.area_name,
    node.id,
    a.ieee,
    a.nwk,
    a.ext_address,
    a.rloc16,
    a.hostname,
    ...(a.matter?.ip_addresses ?? []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export function matchesFilters(
  node: NvNode,
  filters: Filters,
  linkLevel: Level,
): boolean {
  const search = filters.search.trim().toLowerCase();
  if (search && !search.split(/\s+/).every((term) => searchText(node).includes(term))) {
    return false;
  }
  if (filters.status.size && !filters.status.has(nodeStatus(node))) return false;
  if (filters.roles.size && !filters.roles.has(node.role)) return false;
  if (filters.quality.size && !filters.quality.has(linkLevel)) return false;
  if (filters.areas.size && !filters.areas.has(node.area_name ?? "")) return false;
  if (filters.manufacturers.size && !filters.manufacturers.has(node.manufacturer ?? "")) {
    return false;
  }
  return true;
}

export interface Visibility {
  /** Nodes to draw. */
  visible: Set<string>;
  /** Drawn only to keep the path to a match; rendered dimmed. */
  context: Set<string>;
}

/** The hub plus every node that belongs to ``network``. */
export function inNetwork(node: NvNode, network: string | null): boolean {
  return node.id === "hub" || network === null || node.network === network;
}

/** Network ids ordered by device count, largest first. */
export function networksBySize(topology: NvTopology): string[] {
  const counts = new Map<string, number>();
  for (const node of topology.nodes) {
    if (node.virtual || !node.network) continue;
    counts.set(node.network, (counts.get(node.network) ?? 0) + 1);
  }
  return topology.networks
    .map((n) => n.id)
    .sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0));
}

export function computeVisibility(
  topology: NvTopology,
  filters: Filters,
  toggles: Toggles,
  view: ViewMode,
  network: string | null = null,
): Visibility {
  const byId = new Map(topology.nodes.map((n) => [n.id, n]));
  const links = parentLinks(topology);
  const hideEnd = view === "infrastructure" || !toggles.endDevices;
  const active = hasActiveFilters(filters);
  const matched = new Set<string>();

  for (const node of topology.nodes) {
    if (!inNetwork(node, network)) continue;
    if (hideEnd && isEndDevice(node)) continue;
    if (node.virtual) {
      if (!active) matched.add(node.id);
      continue;
    }
    if (!active || matchesFilters(node, filters, links.get(node.id)?.level ?? "unknown")) {
      matched.add(node.id);
    }
  }

  const visible = new Set(matched);
  const context = new Set<string>();
  for (const id of matched) {
    let parent = byId.get(id)?.parent;
    let guard = 0;
    while (parent && !visible.has(parent) && guard++ < 64) {
      visible.add(parent);
      if (!byId.get(parent)?.virtual) context.add(parent);
      parent = byId.get(parent)?.parent;
    }
  }
  visible.add("hub");
  return { visible, context };
}

/** Selected node plus ancestors, descendants and direct radio neighbours. */
export function spotlightSet(topology: NvTopology, selected: string): Set<string> {
  const result = new Set([selected]);
  const byId = new Map(topology.nodes.map((n) => [n.id, n]));
  let parent = byId.get(selected)?.parent;
  while (parent && !result.has(parent)) {
    result.add(parent);
    parent = byId.get(parent)?.parent;
  }
  const children = new Map<string, string[]>();
  for (const node of topology.nodes) {
    if (!node.parent) continue;
    const list = children.get(node.parent) ?? [];
    list.push(node.id);
    children.set(node.parent, list);
  }
  const stack = [...(children.get(selected) ?? [])];
  while (stack.length) {
    const id = stack.pop()!;
    if (result.has(id)) continue;
    result.add(id);
    stack.push(...(children.get(id) ?? []));
  }
  for (const link of topology.links) {
    if (link.source === selected) result.add(link.target);
    if (link.target === selected) result.add(link.source);
  }
  return result;
}

export interface Counts {
  status: Map<string, number>;
  roles: Map<string, number>;
  quality: Map<string, number>;
  areas: Map<string, number>;
  manufacturers: Map<string, number>;
}

export function countFacets(topology: NvTopology, network: string | null = null): Counts {
  const links = parentLinks(topology);
  const counts: Counts = {
    status: new Map(),
    roles: new Map(),
    quality: new Map(),
    areas: new Map(),
    manufacturers: new Map(),
  };
  const inc = (map: Map<string, number>, key: string | null | undefined) => {
    if (key == null || key === "") return;
    map.set(key, (map.get(key) ?? 0) + 1);
  };
  for (const node of topology.nodes) {
    if (node.virtual || !inNetwork(node, network)) continue;
    inc(counts.status, nodeStatus(node));
    inc(counts.roles, node.role);
    inc(counts.quality, links.get(node.id)?.level ?? "unknown");
    inc(counts.areas, node.area_name);
    inc(counts.manufacturers, node.manufacturer);
  }
  return counts;
}
