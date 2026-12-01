export type Protocol = "hub" | "zigbee" | "thread" | "ip";

export type Role =
  | "hub"
  | "network"
  | "coordinator"
  | "border_router"
  | "leader"
  | "router"
  | "reed"
  | "end_device"
  | "sleepy_end_device"
  | "unknown";

export type Level = "good" | "fair" | "poor" | "unknown";

export interface NvNode {
  id: string;
  name: string;
  protocol: Protocol;
  role: Role;
  network: string | null;
  technologies: string[];
  available: boolean | null;
  virtual: boolean;
  device_id: string | null;
  manufacturer: string | null;
  model: string | null;
  sw_version: string | null;
  area_id: string | null;
  area_name: string | null;
  icon_hint: string | null;
  lqi: number | null;
  rssi: number | null;
  last_seen: string | null;
  parent: string | null;
  depth: number;
  attrs: Record<string, any>;
}

export interface NvLink {
  id: string;
  source: string;
  target: string;
  kind: "uplink" | "mesh" | "child" | "inferred";
  tree: boolean;
  scale: "zigbee_lqi" | "thread_lq" | "rssi" | null;
  quality: number | null;
  level: Level;
  metrics: Record<string, any>;
}

export interface NvNetwork {
  id: string;
  protocol: Protocol;
  name: string;
  attrs: Record<string, any>;
}

export interface NvIssue {
  severity: "error" | "warning" | "info";
  key: string;
  params: Record<string, any>;
  node_ids: string[];
}

export interface NvTopology {
  nodes: NvNode[];
  links: NvLink[];
  networks: NvNetwork[];
  issues: NvIssue[];
  sources: Record<string, { available: boolean; error?: string; [k: string]: any }>;
  generated_at: number;
  duration_ms: number;
}

export interface PingResult {
  success: boolean;
  rtt_ms: number;
  method: string;
  error: string | null;
  details: any;
  at?: number;
}

/** Minimal subset of the Home Assistant frontend object. */
export interface HomeAssistant {
  callWS<T>(msg: Record<string, unknown>): Promise<T>;
  states: Record<string, { entity_id: string; state: string; attributes: Record<string, any> }>;
  entities?: Record<string, { entity_id: string; device_id?: string; name?: string; hidden?: boolean; entity_category?: string | null }>;
  devices?: Record<string, { id: string; name?: string; name_by_user?: string }>;
  locale?: { language: string };
  language?: string;
  themes?: { darkMode?: boolean };
  formatEntityState?: (stateObj: any) => string;
}

export type ViewMode = "topology" | "infrastructure";

export interface Toggles {
  endDevices: boolean;
  meshLinks: boolean;
  linkLabels: boolean;
  spotlight: boolean;
  qualityColors: boolean;
}

export interface Filters {
  search: string;
  status: Set<"online" | "offline" | "unknown">;
  roles: Set<string>;
  quality: Set<Level>;
  areas: Set<string>;
  manufacturers: Set<string>;
}

export const emptyFilters = (): Filters => ({
  search: "",
  status: new Set(),
  roles: new Set(),
  quality: new Set(),
  areas: new Set(),
  manufacturers: new Set(),
});
