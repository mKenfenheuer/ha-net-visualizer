import type { NvLink, NvNode } from "./types";

export function truncate(text: string | null | undefined, max: number): string {
  if (!text) return "";
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

const ROLE_ORDER: Record<string, number> = {
  network: 0,
  coordinator: 1,
  border_router: 2,
  leader: 3,
  router: 4,
  reed: 5,
  end_device: 6,
  sleepy_end_device: 7,
  unknown: 8,
};

export function compareNodes(a: NvNode, b: NvNode): number {
  return (
    (ROLE_ORDER[a.role] ?? 9) - (ROLE_ORDER[b.role] ?? 9) ||
    a.name.localeCompare(b.name, undefined, { numeric: true })
  );
}

function pair(metrics: Record<string, any>, base: string): number[] {
  return [metrics[`${base}_source`], metrics[`${base}_target`]].filter(
    (v): v is number => typeof v === "number",
  );
}

/** Short text for a link chip, e.g. "LQI 196", "LQ 3/2" or "-61 dBm". */
export function linkLabel(link: NvLink | undefined): string | null {
  if (!link) return null;
  if (link.kind === "inferred") return "?";
  const m = link.metrics ?? {};
  switch (link.scale) {
    case "zigbee_lqi": {
      const v = pair(m, "lqi");
      if (!v.length) return null;
      return v.length === 2 && v[0] !== v[1] ? `LQI ${v[0]}/${v[1]}` : `LQI ${v[0]}`;
    }
    case "thread_lq": {
      const v = pair(m, "lq");
      if (v.length) return v.length === 2 && v[0] !== v[1] ? `LQ ${v[0]}/${v[1]}` : `LQ ${v[0]}`;
      const rssi = pair(m, "rssi_avg");
      return rssi.length ? `${rssi[0]} dBm` : null;
    }
    case "rssi": {
      const v = pair(m, "rssi");
      return v.length ? `${v[0]} dBm` : null;
    }
    default:
      return null;
  }
}

/** Human readable multi-line description of a link's raw metrics. */
export function linkTooltip(link: NvLink, nameOf: (id: string) => string): string {
  const lines = [`${nameOf(link.source)} ⇄ ${nameOf(link.target)}`];
  const m = link.metrics ?? {};
  for (const [key, value] of Object.entries(m)) {
    if (value == null) continue;
    const who = key.endsWith("_source")
      ? nameOf(link.source)
      : key.endsWith("_target")
        ? nameOf(link.target)
        : "";
    const name = key.replace(/_(source|target)$/, "");
    lines.push(`${name}${who ? ` (${who})` : ""}: ${value}`);
  }
  if (link.quality != null) lines.push(`quality: ${link.quality}%`);
  return lines.join("\n");
}

export function formatDuration(seconds: number | null | undefined): string {
  if (seconds == null || Number.isNaN(seconds)) return "";
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d) return `${d}d ${h}h`;
  if (h) return `${h}h ${m}m`;
  return `${m}m ${Math.floor(seconds % 60)}s`;
}

export function formatTime(value: string | number | null | undefined, language?: string): string {
  if (value == null || value === "") return "";
  const date = typeof value === "number" ? new Date(value * 1000) : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString(language);
}

export function relativeTime(value: string | null | undefined, language?: string): string {
  if (!value) return "";
  // ZHA reports naive timestamps in the server's local time zone.
  const date = new Date(value);
  const diff = (date.getTime() - Date.now()) / 1000;
  if (Number.isNaN(diff)) return value;
  const rtf = new Intl.RelativeTimeFormat(language, { numeric: "auto" });
  const abs = Math.abs(diff);
  if (abs < 60) return rtf.format(Math.round(diff), "second");
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
  return rtf.format(Math.round(diff / 86400), "day");
}

export function fireEvent(node: HTMLElement, type: string, detail?: unknown): void {
  node.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
}
