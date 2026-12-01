import { LitElement, css, html, nothing, svg, type PropertyValues, type TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import {
  mdiClose,
  mdiContentCopy,
  mdiEye,
  mdiFormatListBulleted,
  mdiGestureTapButton,
  mdiLightbulb,
  mdiOpenInNew,
  mdiPackageUp,
  mdiPlay,
  mdiRadioboxMarked,
  mdiRayVertex,
  mdiRefresh,
  mdiShape,
  mdiStethoscope,
  mdiStop,
  mdiToggleSwitch,
} from "@mdi/js";
import { LEVEL_COLORS, PROTOCOL_COLORS, nodeIcon } from "../icons";
import type { Localize, StringKey } from "../localize";
import type { HomeAssistant, NvLink, NvNode, NvTopology, PingResult } from "../types";
import { fireEvent, formatDuration, formatTime, linkLabel, relativeTime } from "../util";

type Tab = "overview" | "links" | "ping" | "entities" | "raw";
type Row = [string, unknown];

type EntityGroup = "controls" | "sensors" | "config" | "diagnostic";
const ENTITY_GROUPS: EntityGroup[] = ["controls", "sensors", "config", "diagnostic"];
const SENSOR_DOMAINS = new Set(["sensor", "binary_sensor", "event", "image", "camera"]);

const DOMAIN_ICONS: Record<string, string> = {
  light: mdiLightbulb,
  switch: mdiToggleSwitch,
  button: mdiGestureTapButton,
  sensor: mdiEye,
  binary_sensor: mdiRadioboxMarked,
  number: mdiRayVertex,
  select: mdiFormatListBulleted,
  update: mdiPackageUp,
};

function domainIcon(entityId: string): string {
  return DOMAIN_ICONS[entityId.split(".")[0]] ?? mdiShape;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function pingAddresses(node: NvNode): string[] {
  const a = node.attrs ?? {};
  const list: string[] = [
    ...(a.border_router?.addresses ?? []),
    ...(a.ip_addresses ?? []),
    ...(a.matter?.ip_addresses ?? []),
  ];
  return [...new Set(list.filter((x) => typeof x === "string"))];
}

export function canPing(node: NvNode): boolean {
  if (node.virtual) return false;
  if (node.id.startsWith("zigbee:") || node.id.startsWith("matter:")) {
    return !node.attrs?.unknown_to_zha;
  }
  return pingAddresses(node).length > 0;
}

@customElement("nv-details")
export class NvDetails extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @property({ attribute: false }) node!: NvNode;
  @property({ attribute: false }) topology!: NvTopology;
  @property({ attribute: false }) localize!: Localize;
  @property() language = "en";
  @property() tab: Tab = "overview";

  @state() private _raw: unknown = null;
  @state() private _rawError: string | null = null;
  @state() private _matterDiag: unknown = null;
  @state() private _busy: string | null = null;
  @state() private _message: string | null = null;
  @state() private _copied = false;

  @state() private _pingResults: PingResult[] = [];
  @state() private _pingRunning = false;
  @state() private _pingCount = 10;
  @state() private _pingInterval = 1;
  @state() private _pingMethod: "icmp" | "read" = "icmp";
  @state() private _pingAddress = "";
  private _pingRun = 0;

  protected willUpdate(changed: PropertyValues): void {
    const previous = changed.get("node") as NvNode | undefined;
    if (changed.has("node") && previous?.id !== this.node?.id) {
      this._pingRun++;
      this._pingRunning = false;
      this._pingResults = [];
      this._raw = null;
      this._rawError = null;
      this._matterDiag = null;
      this._message = null;
      this._pingAddress = pingAddresses(this.node)[0] ?? "";
      if (this.tab === "ping" && !canPing(this.node)) this.tab = "overview";
    }
    if ((changed.has("tab") || changed.has("node")) && this.tab === "raw" && this._raw === null) {
      this._loadRaw();
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._pingRun++;
  }

  private get _nodes(): Map<string, NvNode> {
    return new Map(this.topology.nodes.map((n) => [n.id, n]));
  }

  private _links(): NvLink[] {
    return this.topology.links
      .filter((l) => l.source === this.node.id || l.target === this.node.id)
      .sort((a, b) => Number(b.tree) - Number(a.tree) || (b.quality ?? -1) - (a.quality ?? -1));
  }

  private async _loadRaw(): Promise<void> {
    if (this.node.virtual) {
      this._raw = {};
      return;
    }
    this._raw = undefined;
    try {
      const result = await this.hass.callWS<{ raw: unknown }>({
        type: "net_visualizer/node_details",
        node_id: this.node.id,
      });
      this._raw = result.raw ?? {};
    } catch (err: any) {
      this._rawError = err?.message ?? String(err);
      this._raw = {};
    }
  }

  // -- actions -------------------------------------------------------

  private _openDevice(): void {
    history.pushState(null, "", `/config/devices/device/${this.node.device_id}`);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
  }

  private async _matterCall(type: "interview" | "diagnostics"): Promise<void> {
    this._busy = type;
    this._message = null;
    try {
      if (type === "interview") {
        await this.hass.callWS({ type: "matter/interview_node", device_id: this.node.device_id });
        this._message = this.localize("interview_done");
        fireEvent(this, "refresh-requested");
      } else {
        this._matterDiag = await this.hass.callWS({
          type: "matter/node_diagnostics",
          device_id: this.node.device_id,
        });
      }
    } catch (err: any) {
      this._message = err?.message ?? String(err);
    } finally {
      this._busy = null;
    }
  }

  private async _copy(value: unknown): Promise<void> {
    await navigator.clipboard?.writeText(JSON.stringify(value, null, 2));
    this._copied = true;
    setTimeout(() => (this._copied = false), 1500);
  }

  private async _startPing(): Promise<void> {
    const run = ++this._pingRun;
    this._pingRunning = true;
    const nodeId = this.node.id;
    for (let i = 0; i < this._pingCount && this._pingRun === run; i++) {
      let result: PingResult;
      try {
        result = await this.hass.callWS<PingResult>({
          type: "net_visualizer/ping",
          node_id: nodeId,
          ...(nodeId.startsWith("matter:") ? { method: this._pingMethod } : {}),
          ...(this._pingAddress && !nodeId.startsWith("matter:") && !nodeId.startsWith("zigbee:")
            ? { address: this._pingAddress }
            : {}),
        });
      } catch (err: any) {
        result = { success: false, rtt_ms: 0, method: "error", error: err?.message ?? String(err), details: null };
      }
      if (this._pingRun !== run) return;
      this._pingResults = [...this._pingResults, { ...result, at: Date.now() }];
      if (i < this._pingCount - 1) await sleep(this._pingInterval * 1000);
    }
    if (this._pingRun === run) this._pingRunning = false;
  }

  private _stopPing(): void {
    this._pingRun++;
    this._pingRunning = false;
  }

  // -- rendering -----------------------------------------------------

  protected render() {
    if (!this.node) return nothing;
    const l = this.localize;
    const node = this.node;
    const tabs: Tab[] = ["overview", "links"];
    if (canPing(node)) tabs.push("ping");
    if (node.device_id) tabs.push("entities");
    tabs.push("raw");
    const statusKey = node.available === true ? "online" : node.available === false ? "offline" : "unknown";

    return html`
      <header>
        <div class="avatar" style="border-color:${PROTOCOL_COLORS[node.protocol]}">
          <svg viewBox="0 0 24 24"><path d=${nodeIcon(node)}></path></svg>
        </div>
        <div class="title">
          <h2>${node.name}</h2>
          <div class="subtitle">${[node.manufacturer, node.model].filter(Boolean).join(" · ") || l(`role_${node.role}` as StringKey)}</div>
          <div class="chips">
            ${node.virtual
              ? nothing
              : html`<span class="chip" style="--chip:${LEVEL_COLORS[statusKey === "online" ? "good" : statusKey === "offline" ? "poor" : "unknown"]}">${l(`status_${statusKey}`)}</span>`}
            <span class="chip">${l(`role_${node.role}` as StringKey)}</span>
            ${node.technologies.map((t) => html`<span class="chip tech">${this._techLabel(t)}</span>`)}
          </div>
        </div>
        <button class="icon" title=${l("close")} aria-label=${l("close")} @click=${() => fireEvent(this, "close-details")}>
          <svg viewBox="0 0 24 24"><path d=${mdiClose}></path></svg>
        </button>
      </header>
      <nav role="tablist">
        ${tabs.map(
          (t) => html`<button role="tab" aria-selected=${this.tab === t} class=${this.tab === t ? "active" : ""}
            @click=${() => (this.tab = t)}>${l(`tab_${t}`)}</button>`,
        )}
      </nav>
      <div class="body">
        ${this.tab === "overview" ? this._renderOverview() : nothing}
        ${this.tab === "links" ? this._renderLinks() : nothing}
        ${this.tab === "ping" ? this._renderPing() : nothing}
        ${this.tab === "entities" ? this._renderEntities() : nothing}
        ${this.tab === "raw" ? this._renderRaw() : nothing}
      </div>
    `;
  }

  private _techLabel(tech: string): string {
    const key = (tech === "matter" ? "tech_matter" : `protocol_${tech}`) as StringKey;
    const text = this.localize(key);
    return text === key ? tech : text;
  }

  private _value(value: unknown): unknown {
    if (value === true) return this.localize("yes");
    if (value === false) return this.localize("no");
    if (Array.isArray(value)) return html`${value.map((v) => html`<div class="mono">${v}</div>`)}`;
    return value;
  }

  private _table(title: string, rows: Row[]): TemplateResult | typeof nothing {
    const filtered = rows.filter(([, v]) => v !== null && v !== undefined && v !== "" && !(Array.isArray(v) && !v.length));
    if (!filtered.length) return nothing;
    return html`<h3>${title}</h3>
      <dl>${filtered.map(([k, v]) => html`<dt>${k}</dt><dd>${this._value(v)}</dd>`)}</dl>`;
  }

  private _nodeButton(id: string | null): unknown {
    if (!id) return null;
    const target = this._nodes.get(id);
    return html`<button class="link" @click=${() => fireEvent(this, "select-node", { id })}>${target?.name ?? id}</button>`;
  }

  private _qualityChip(link: NvLink | undefined): unknown {
    if (!link) return null;
    const label = linkLabel(link) ?? this.localize(`link_kind_${link.kind}` as StringKey);
    return html`<span class="chip" style="--chip:${LEVEL_COLORS[link.level]}">${label}${link.quality != null ? ` · ${link.quality}%` : ""}</span>`;
  }

  private _renderOverview() {
    const l = this.localize;
    const n = this.node;
    const a = n.attrs ?? {};
    const nodes = this._nodes;
    const network = this.topology.networks.find((x) => x.id === n.network);
    const parentLink = this._links().find(
      (k) => (k.source === n.parent && k.target === n.id) || (k.target === n.parent && k.source === n.id),
    );
    const children = this.topology.nodes.filter((x) => x.parent === n.id).length;
    const neighbors = this._links().filter((k) => k.kind === "mesh" || k.kind === "child").length;
    const m = a.matter ?? {};
    const t = a.thread ?? {};
    const br = a.border_router ?? {};
    const wifi = a.wifi ?? {};

    return html`
      <div class="actions">
        ${n.device_id
          ? html`<button class="action" @click=${this._openDevice}>
              <svg viewBox="0 0 24 24"><path d=${mdiOpenInNew}></path></svg>${l("open_device")}</button>`
          : nothing}
        ${canPing(n)
          ? html`<button class="action" @click=${() => (this.tab = "ping")}>
              <svg viewBox="0 0 24 24"><path d=${mdiPlay}></path></svg>${l("tab_ping")}</button>`
          : nothing}
        ${n.id.startsWith("matter:") && n.device_id
          ? html`<button class="action" ?disabled=${!!this._busy} @click=${() => this._matterCall("interview")}>
                <svg viewBox="0 0 24 24"><path d=${mdiRefresh}></path></svg>${l("interview")}</button>
              <button class="action" ?disabled=${!!this._busy} @click=${() => this._matterCall("diagnostics")}>
                <svg viewBox="0 0 24 24"><path d=${mdiStethoscope}></path></svg>${l("matter_diagnostics")}</button>`
          : nothing}
      </div>
      ${this._busy ? html`<div class="progress"></div>` : nothing}
      ${this._message ? html`<div class="message">${this._message}</div>` : nothing}
      ${this._matterDiag
        ? html`<h3>${l("matter_diagnostics")}</h3><pre>${JSON.stringify(this._matterDiag, null, 2)}</pre>`
        : nothing}

      ${this._table(l("section_general"), [
        [l("field_role"), l(`role_${n.role}` as StringKey)],
        [l("field_network"), network?.name],
        [l("field_area"), n.area_name],
        [l("field_manufacturer"), n.manufacturer],
        [l("field_model"), n.model],
        [l("field_firmware"), n.sw_version],
        [l("field_last_seen"), n.last_seen ? `${relativeTime(n.last_seen, this.language)} (${formatTime(n.last_seen, this.language)})` : null],
      ])}
      ${n.role === "hub"
        ? nothing
        : this._table(l("section_connection"), [
            [l("field_parent"), this._nodeButton(n.parent && nodes.get(n.parent) ? n.parent : null)],
            [l("field_link"), this._qualityChip(parentLink)],
            [l("field_lqi"), n.lqi],
            [l("field_rssi"), n.rssi != null ? `${n.rssi} dBm` : null],
            [l("field_children"), children || null],
            [l("field_neighbors"), neighbors || null],
            [l("field_hops"), n.virtual ? null : n.depth],
          ])}
      ${n.protocol === "zigbee"
        ? this._table(l("section_zigbee"), [
            [l("field_ieee"), a.ieee],
            [l("field_nwk"), a.nwk],
            [l("field_device_type"), a.device_type],
            [l("field_power_source"), a.power_source],
            [l("field_rx_on"), a.rx_on_when_idle],
            [l("field_quirk"), a.quirk_applied ? a.quirk_class : null],
          ])
        : nothing}
      ${n.role === "network"
        ? this._table(l("section_network"), [
            [l("field_channel"), a.channel],
            [l("field_pan_id"), a.pan_id],
            [l("field_ext_pan_id"), a.extended_pan_id],
            [l("field_preferred"), n.protocol === "thread" ? a.preferred : null],
            [l("field_dataset"), n.protocol === "thread" ? a.dataset_known : null],
            [l("field_border_routers"), a.border_routers],
            [l("field_partitions"), a.partition_ids],
          ])
        : nothing}
      ${n.protocol === "thread" && n.role !== "network"
        ? this._table(l("section_thread"), [
            [l("field_ext_address"), a.ext_address],
            [l("field_rloc16"), t.rloc16_hex ?? a.rloc16],
            [l("field_role"), t.role ? l(`role_${t.role}` as StringKey) : null],
            [l("field_channel"), t.channel],
            [l("field_pan_id"), t.pan_id],
            [l("field_ext_pan_id"), t.ext_pan_id],
            [l("field_partition"), t.partition_id],
            [l("field_hostname"), a.hostname],
            [l("field_ip"), a.ip_addresses],
          ])
        : nothing}
      ${a.border_router
        ? this._table(l("section_border_router"), [
            [l("field_vendor"), br.vendor_name],
            [l("field_model"), br.model_name],
            [l("field_network"), br.network_name],
            [l("field_ext_pan_id"), br.extended_pan_id],
            [l("field_thread_version"), br.thread_version],
            [l("field_preferred"), a.preferred],
            [l("field_ip"), br.addresses],
          ])
        : nothing}
      ${a.matter
        ? this._table(l("section_matter"), [
            [l("field_node_id"), m.node_id],
            [l("field_vendor_product"), m.vendor_id != null ? `${m.vendor_id} / ${m.product_id}` : null],
            [l("field_serial"), m.serial_number],
            [l("field_firmware"), m.software_version],
            [l("field_reboots"), m.reboot_count],
            [l("field_uptime"), m.uptime != null ? formatDuration(m.uptime) : null],
            [l("field_boot_reason"), m.boot_reason],
            [l("field_commissioned"), formatTime(m.date_commissioned, this.language)],
            [l("field_last_interview"), formatTime(m.last_interview, this.language)],
            [l("field_ip"), m.ip_addresses],
          ])
        : nothing}
      ${a.wifi
        ? this._table(l("section_wifi"), [
            [l("field_rssi"), wifi.rssi != null ? `${wifi.rssi} dBm` : null],
            [l("field_channel"), wifi.channel],
            [l("field_bssid"), wifi.bssid],
          ])
        : nothing}
    `;
  }

  private _renderLinks() {
    const l = this.localize;
    const links = this._links();
    if (!links.length) return html`<p class="empty">${l("links_none")}</p>`;
    return html`<table>
      <thead><tr><th>${l("link_neighbor")}</th><th>${l("link_quality")}</th></tr></thead>
      <tbody>
        ${links.map((link) => {
          const other = link.source === this.node.id ? link.target : link.source;
          return html`<tr>
            <td>
              ${this._nodeButton(other)}
              <div class="secondary">
                ${l(`link_kind_${link.kind}` as StringKey)}${link.tree ? ` · ${l("link_in_tree")}` : ""}
              </div>
            </td>
            <td>${this._qualityChip(link)}</td>
          </tr>`;
        })}
      </tbody>
    </table>`;
  }

  private _renderPing() {
    const l = this.localize;
    const node = this.node;
    const results = this._pingResults;
    const ok = results.filter((r) => r.success);
    const rtts = ok.map((r) => r.rtt_ms);
    const stat = (v: number | undefined) => (v == null ? "–" : `${Math.round(v)} ms`);
    const isMatter = node.id.startsWith("matter:");
    const isZigbee = node.id.startsWith("zigbee:");
    const addresses = pingAddresses(node);
    const hint = isZigbee ? l("ping_hint_zigbee") : isMatter ? l("ping_hint_matter") : l("ping_hint_icmp");

    return html`
      <p class="hint">${hint}</p>
      ${node.role === "sleepy_end_device" ? html`<p class="hint warn">${l("ping_hint_sleepy")}</p>` : nothing}
      <div class="ping-form">
        <label>${l("ping_count")}
          <select .value=${String(this._pingCount)} ?disabled=${this._pingRunning}
            @change=${(e: Event) => (this._pingCount = Number((e.target as HTMLSelectElement).value))}>
            ${[1, 5, 10, 25, 100].map((v) => html`<option value=${v} ?selected=${v === this._pingCount}>${v}</option>`)}
          </select>
        </label>
        <label>${l("ping_interval")}
          <select ?disabled=${this._pingRunning}
            @change=${(e: Event) => (this._pingInterval = Number((e.target as HTMLSelectElement).value))}>
            ${[0.5, 1, 2, 5, 10].map((v) => html`<option value=${v} ?selected=${v === this._pingInterval}>${v} s</option>`)}
          </select>
        </label>
        ${isMatter
          ? html`<label>${l("ping_method")}
              <select ?disabled=${this._pingRunning}
                @change=${(e: Event) => (this._pingMethod = (e.target as HTMLSelectElement).value as "icmp" | "read")}>
                <option value="icmp" ?selected=${this._pingMethod === "icmp"}>${l("ping_method_icmp")}</option>
                <option value="read" ?selected=${this._pingMethod === "read"}>${l("ping_method_read")}</option>
              </select>
            </label>`
          : nothing}
        ${!isMatter && !isZigbee
          ? html`<label>${l("ping_address")}
              <select ?disabled=${this._pingRunning}
                @change=${(e: Event) => (this._pingAddress = (e.target as HTMLSelectElement).value)}>
                ${addresses.map((a) => html`<option value=${a} ?selected=${a === this._pingAddress}>${a}</option>`)}
              </select>
            </label>`
          : nothing}
      </div>
      <div class="actions">
        ${this._pingRunning
          ? html`<button class="action primary" @click=${this._stopPing}>
              <svg viewBox="0 0 24 24"><path d=${mdiStop}></path></svg>${l("ping_stop")}</button>`
          : html`<button class="action primary" @click=${this._startPing}>
              <svg viewBox="0 0 24 24"><path d=${mdiPlay}></path></svg>${l("ping_start")}</button>`}
        <button class="action" ?disabled=${!results.length || this._pingRunning} @click=${() => (this._pingResults = [])}>
          ${l("ping_clear")}</button>
      </div>
      ${this._pingRunning ? html`<div class="progress"></div>` : nothing}

      <div class="stats">
        ${this._stat(l("ping_sent"), String(results.length))}
        ${this._stat(l("ping_received"), String(ok.length))}
        ${this._stat(l("ping_loss"), results.length ? `${Math.round((1 - ok.length / results.length) * 100)} %` : "–")}
        ${this._stat(l("ping_min"), stat(rtts.length ? Math.min(...rtts) : undefined))}
        ${this._stat(l("ping_avg"), stat(rtts.length ? rtts.reduce((s, v) => s + v, 0) / rtts.length : undefined))}
        ${this._stat(l("ping_max"), stat(rtts.length ? Math.max(...rtts) : undefined))}
      </div>
      ${results.length ? this._renderPingChart(results) : nothing}
      <ol class="ping-log">
        ${[...results].reverse().map(
          (r) => html`<li class=${r.success ? "ok" : "fail"}>
            <span class="dot"></span>
            <span class="time">${new Date(r.at ?? 0).toLocaleTimeString(this.language)}</span>
            <span class="result">${r.success ? `${l("ping_ok")} · ${Math.round(r.rtt_ms)} ms` : `${l("ping_fail")}${r.error ? ` · ${r.error}` : ""}`}</span>
            <span class="method">${r.method}</span>
          </li>`,
        )}
      </ol>
    `;
  }

  private _stat(label: string, value: string) {
    return html`<div class="stat"><div class="stat-value">${value}</div><div class="stat-label">${label}</div></div>`;
  }

  private _renderPingChart(results: PingResult[]) {
    const last = results.slice(-60);
    const max = Math.max(50, ...last.filter((r) => r.success).map((r) => r.rtt_ms));
    const w = 340;
    const h = 72;
    const barW = w / Math.max(last.length, 20);
    return html`<svg class="chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img"
      aria-label="RTT">
      ${last.map((r, i) => {
        const x = i * barW + 1;
        if (!r.success) {
          return svg`<rect x=${x} y="0" width=${Math.max(barW - 2, 1)} height=${h} fill="var(--nv-poor-color)" opacity="0.35"></rect>`;
        }
        const bh = Math.max(2, (r.rtt_ms / max) * (h - 4));
        return svg`<rect x=${x} y=${h - bh} width=${Math.max(barW - 2, 1)} height=${bh} rx="1.5" fill="var(--primary-color)"></rect>`;
      })}
    </svg>
    <div class="chart-axis"><span>0 ms</span><span>${Math.round(max)} ms</span></div>`;
  }

  private _entityName(entityId: string, entry: { name?: string | null }): string {
    const stateObj = this.hass.states[entityId];
    const friendly: string | undefined = stateObj?.attributes?.friendly_name;
    const device = this.node.name;
    if (entry.name) return entry.name;
    // Like the device page: drop the device name in front of the entity name.
    if (friendly && device && friendly.startsWith(`${device} `)) {
      return friendly.slice(device.length + 1);
    }
    return friendly ?? entityId;
  }

  private _renderEntities() {
    const l = this.localize;
    const entities = Object.values(this.hass.entities ?? {}).filter(
      (e) => e.device_id === this.node.device_id,
    );
    if (!entities.length) return html`<p class="empty">${l("entities_none")}</p>`;
    const group = (e: (typeof entities)[number]): EntityGroup => {
      if (e.entity_category === "config") return "config";
      if (e.entity_category === "diagnostic") return "diagnostic";
      return SENSOR_DOMAINS.has(e.entity_id.split(".")[0]) ? "sensors" : "controls";
    };
    const hasStateIcon = !!customElements.get("ha-state-icon");
    return ENTITY_GROUPS.map((key) => {
      const members = entities
        .filter((e) => group(e) === key)
        .map((e) => ({ entry: e, name: this._entityName(e.entity_id, e) }))
        // The main entity (no own name) first, like the device page.
        .sort(
          (a, b) =>
            Number(!!a.entry.name) - Number(!!b.entry.name) ||
            a.name.localeCompare(b.name, undefined, { numeric: true }),
        );
      if (!members.length) return nothing;
      return html`<h3>${l(`entities_${key}`)}</h3>
        <ul class="entities">
          ${members.map(({ entry, name }) => {
            const stateObj = this.hass.states[entry.entity_id];
            const value = stateObj
              ? this.hass.formatEntityState
                ? this.hass.formatEntityState(stateObj)
                : stateObj.state
              : "—";
            const unavailable = !stateObj || stateObj.state === "unavailable";
            return html`<li>
              <button
                class="entity ${entry.hidden ? "hidden" : ""}"
                title=${entry.entity_id}
                @click=${() => fireEvent(this, "hass-more-info", { entityId: entry.entity_id })}
              >
                <span class="entity-icon ${unavailable ? "unavailable" : ""}">
                  ${hasStateIcon && stateObj
                    ? html`<ha-state-icon .hass=${this.hass} .stateObj=${stateObj}></ha-state-icon>`
                    : html`<svg viewBox="0 0 24 24"><path d=${domainIcon(entry.entity_id)}></path></svg>`}
                </span>
                <span class="entity-text">
                  <span class="entity-name">${name}</span>
                  <span class="entity-id">${entry.entity_id}</span>
                </span>
                <span class="entity-state ${unavailable ? "unavailable" : ""}">${value}</span>
              </button>
            </li>`;
          })}
        </ul>`;
    });
  }

  private _renderRaw() {
    const l = this.localize;
    if (this._raw === undefined) return html`<p class="empty">${l("raw_loading")}</p>`;
    const data = { node: this.node, source: this._raw };
    return html`
      <div class="actions">
        <button class="action" @click=${() => this._copy(data)}>
          <svg viewBox="0 0 24 24"><path d=${mdiContentCopy}></path></svg>${this._copied ? l("copied") : l("copy")}
        </button>
      </div>
      ${this._rawError ? html`<div class="message">${this._rawError}</div>` : nothing}
      <pre>${JSON.stringify(data, null, 2)}</pre>
    `;
  }

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      height: 100%;
      font-family: var(--ha-font-family-body, Roboto, sans-serif);
      color: var(--primary-text-color);
      background: var(--card-background-color, #fff);
    }
    svg {
      width: 20px;
      height: 20px;
      fill: currentColor;
      flex: none;
    }
    header {
      display: flex;
      gap: 12px;
      padding: 16px 8px 8px 16px;
      align-items: flex-start;
    }
    .avatar {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: 2.5px solid;
      display: flex;
      align-items: center;
      justify-content: center;
      flex: none;
      box-sizing: border-box;
    }
    .avatar svg {
      width: 24px;
      height: 24px;
    }
    .title {
      flex: 1;
      min-width: 0;
    }
    h2 {
      margin: 0;
      font-size: 18px;
      font-weight: 500;
      line-height: 24px;
      overflow-wrap: anywhere;
    }
    .subtitle {
      color: var(--secondary-text-color);
      font-size: 13px;
      margin-top: 2px;
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 8px;
    }
    .chip {
      --chip: var(--secondary-text-color);
      display: inline-flex;
      align-items: center;
      border-radius: 10px;
      padding: 1px 8px;
      font-size: 12px;
      line-height: 18px;
      color: var(--chip);
      border: 1px solid var(--chip);
      white-space: nowrap;
    }
    .chip.tech {
      --chip: var(--primary-color);
    }
    button.icon {
      border: none;
      background: none;
      color: var(--secondary-text-color);
      width: 40px;
      height: 40px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      flex: none;
    }
    button.icon:hover {
      background: var(--secondary-background-color);
    }
    nav {
      display: flex;
      border-bottom: 1px solid var(--divider-color);
      padding: 0 8px;
      overflow-x: auto;
    }
    nav button {
      border: none;
      background: none;
      font: inherit;
      font-size: 14px;
      padding: 12px 10px;
      color: var(--secondary-text-color);
      border-bottom: 2px solid transparent;
      cursor: pointer;
      white-space: nowrap;
    }
    nav button.active {
      color: var(--primary-color);
      border-bottom-color: var(--primary-color);
      font-weight: 500;
    }
    .body {
      flex: 1;
      overflow: auto;
      padding: 8px 16px 24px;
    }
    h3 {
      font-size: 13px;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--secondary-text-color);
      margin: 20px 0 6px;
    }
    dl {
      display: grid;
      grid-template-columns: minmax(110px, 40%) 1fr;
      gap: 6px 12px;
      margin: 0;
      font-size: 14px;
    }
    dt {
      color: var(--secondary-text-color);
    }
    dd {
      margin: 0;
      overflow-wrap: anywhere;
    }
    .mono {
      font-family: var(--ha-font-family-code, ui-monospace, monospace);
      font-size: 12px;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin: 8px 0;
    }
    .action {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: 1px solid var(--divider-color);
      background: none;
      color: var(--primary-color);
      border-radius: 18px;
      padding: 6px 14px 6px 10px;
      font: inherit;
      font-size: 14px;
      cursor: pointer;
    }
    .action svg {
      width: 18px;
      height: 18px;
    }
    .action.primary {
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
      border-color: var(--primary-color);
    }
    .action:disabled {
      opacity: 0.5;
      cursor: default;
    }
    button.link {
      border: none;
      background: none;
      padding: 0;
      font: inherit;
      color: var(--primary-color);
      cursor: pointer;
      text-align: left;
    }
    .message {
      font-size: 13px;
      padding: 8px 12px;
      border-radius: 8px;
      background: var(--secondary-background-color);
      margin: 8px 0;
    }
    .progress {
      height: 3px;
      background: linear-gradient(90deg, transparent, var(--primary-color), transparent);
      background-size: 200% 100%;
      animation: slide 1.2s linear infinite;
      border-radius: 2px;
    }
    @keyframes slide {
      from {
        background-position: 200% 0;
      }
      to {
        background-position: -200% 0;
      }
    }
    pre {
      font-family: var(--ha-font-family-code, ui-monospace, monospace);
      font-size: 12px;
      background: var(--secondary-background-color);
      padding: 12px;
      border-radius: 8px;
      overflow: auto;
      max-height: 60vh;
      white-space: pre;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;
    }
    th {
      text-align: left;
      font-weight: 500;
      color: var(--secondary-text-color);
      font-size: 12px;
      padding: 8px 4px;
      border-bottom: 1px solid var(--divider-color);
    }
    td {
      padding: 8px 4px;
      border-bottom: 1px solid var(--divider-color);
      vertical-align: top;
    }
    .secondary {
      display: block;
      color: var(--secondary-text-color);
      font-size: 12px;
    }
    .empty,
    .hint {
      color: var(--secondary-text-color);
      font-size: 13px;
    }
    .hint.warn {
      color: var(--warning-color, #ffa600);
    }
    .ping-form {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin: 8px 0;
    }
    .ping-form label {
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 12px;
      color: var(--secondary-text-color);
    }
    select {
      font: inherit;
      font-size: 14px;
      color: var(--primary-text-color);
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 8px;
      padding: 6px 8px;
      max-width: 220px;
    }
    .stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin: 12px 0;
    }
    .stat {
      background: var(--secondary-background-color);
      border-radius: 10px;
      padding: 8px 10px;
    }
    .stat-value {
      font-size: 18px;
      font-weight: 500;
    }
    .stat-label {
      font-size: 12px;
      color: var(--secondary-text-color);
    }
    .chart {
      width: 100%;
      height: 72px;
      display: block;
    }
    .chart-axis {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: var(--secondary-text-color);
      margin-top: 2px;
    }
    .ping-log {
      list-style: none;
      padding: 0;
      margin: 12px 0 0;
      font-size: 13px;
    }
    .ping-log li {
      display: flex;
      gap: 8px;
      align-items: center;
      padding: 4px 0;
      border-bottom: 1px solid var(--divider-color);
    }
    .ping-log .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex: none;
    }
    .ping-log .ok .dot {
      background: var(--nv-good-color);
    }
    .ping-log .fail .dot {
      background: var(--nv-poor-color);
    }
    .ping-log .time,
    .ping-log .method {
      color: var(--secondary-text-color);
      font-size: 12px;
    }
    .ping-log .result {
      flex: 1;
      overflow-wrap: anywhere;
    }
    .entities {
      list-style: none;
      padding: 0;
      margin: 0 0 8px;
    }
    .entity {
      display: flex;
      width: 100%;
      align-items: center;
      gap: 16px;
      border: none;
      background: none;
      font: inherit;
      color: inherit;
      text-align: left;
      padding: 8px 8px;
      border-radius: 10px;
      cursor: pointer;
      min-height: 52px;
    }
    .entity:hover {
      background: var(--secondary-background-color);
    }
    .entity.hidden {
      opacity: 0.55;
    }
    .entity-icon {
      width: 40px;
      height: 40px;
      flex: none;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--state-icon-color, var(--secondary-text-color));
    }
    .entity-icon.unavailable {
      color: var(--disabled-text-color);
    }
    .entity-icon svg {
      width: 24px;
      height: 24px;
    }
    .entity-text {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }
    .entity-name {
      font-size: 14px;
      line-height: 20px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .entity-id {
      font-size: 12px;
      line-height: 16px;
      color: var(--secondary-text-color);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .entity-state {
      flex: none;
      max-width: 40%;
      font-size: 14px;
      color: var(--primary-text-color);
      text-align: right;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .entity-state.unavailable {
      color: var(--disabled-text-color);
    }
    button:focus-visible,
    select:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "nv-details": NvDetails;
  }
}
