import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import {
  mdiAlert,
  mdiAlertCircle,
  mdiClose,
  mdiFilterVariant,
  mdiInformation,
  mdiMenu,
  mdiRadar,
  mdiRefresh,
  mdiZigbee,
} from "@mdi/js";
import "./components/nv-details";
import { PROTOCOL_COLORS } from "./icons";
import "./components/nv-graph";
import "./components/nv-sidebar";
import type { NvGraph } from "./components/nv-graph";
import {
  computeVisibility,
  countFacets,
  networksBySize,
  spotlightSet,
  type Counts,
  type Visibility,
} from "./filters";
import { makeLocalize, type Localize, type StringKey } from "./localize";
import {
  emptyFilters,
  type Filters,
  type HomeAssistant,
  type NvIssue,
  type NvTopology,
  type Toggles,
  type ViewMode,
} from "./types";

const STORAGE_KEY = "net-visualizer-settings";
const AUTO_REFRESH_MS = 60_000;

const DEFAULT_TOGGLES: Toggles = {
  endDevices: true,
  meshLinks: false,
  linkLabels: true,
  spotlight: true,
  qualityColors: true,
};

interface Stored {
  toggles?: Partial<Toggles>;
  view?: ViewMode;
  sidebar?: boolean;
  network?: string | null;
}

function loadSettings(): Stored {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
  } catch {
    return {};
  }
}

@customElement("net-visualizer-panel")
export class NetVisualizerPanel extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;
  @property({ type: Boolean, reflect: true }) narrow = false;
  /** Mirrors the theme's dark mode so native controls follow it. */
  @property({ type: Boolean, reflect: true }) dark = false;
  @property({ attribute: false }) panel?: { title?: string; config?: Record<string, unknown> };
  @property({ attribute: false }) route?: unknown;

  @state() private _topology?: NvTopology;
  @state() private _loading = false;
  @state() private _deepScan = false;
  @state() private _error: string | null = null;
  @state() private _filters: Filters = emptyFilters();
  @state() private _toggles: Toggles = { ...DEFAULT_TOGGLES };
  @state() private _view: ViewMode = "topology";
  @state() private _network: string | null = null;
  @state() private _selected: string | null = null;
  @state() private _sidebarOpen = true;
  @state() private _issuesExpanded = false;
  @state() private _dismissedIssues = "";
  @state() private _highlight: Set<string> | null = null;
  @state() private _fitToken = 0;
  @state() private _toast: string | null = null;
  @state() private _bannerHeight = 0;

  @query("nv-graph") private _graph?: NvGraph;

  private _localize: Localize = makeLocalize("en");
  private _language = "en";
  private _timer?: number;
  private _toastTimer?: number;
  private _visibility: Visibility = { visible: new Set(), context: new Set() };
  private _counts?: Counts;

  constructor() {
    super();
    const stored = loadSettings();
    this._toggles = { ...DEFAULT_TOGGLES, ...stored.toggles };
    this._view = stored.view ?? "topology";
    this._sidebarOpen = stored.sidebar ?? true;
    this._network = stored.network ?? null;
  }

  connectedCallback(): void {
    super.connectedCallback();
    this._timer = window.setInterval(() => {
      if (document.visibilityState === "visible" && !this._loading) this._load(false, true);
    }, AUTO_REFRESH_MS);
    window.addEventListener("keydown", this._onKeyDown);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.clearInterval(this._timer);
    window.removeEventListener("keydown", this._onKeyDown);
  }

  private _onKeyDown = (ev: KeyboardEvent): void => {
    if (ev.key === "Escape" && this._selected) this._selected = null;
  };

  protected willUpdate(changed: PropertyValues): void {
    if (changed.has("hass") && this.hass) {
      this.dark = !!this.hass.themes?.darkMode;
      const language = this.hass.locale?.language ?? this.hass.language ?? "en";
      if (language !== this._language || !changed.get("hass")) {
        this._language = language;
        this._localize = makeLocalize(language);
      }
      if (!changed.get("hass") && !this._topology) {
        if (this.narrow) this._sidebarOpen = false;
        this._load(false);
      }
    }
    if (
      changed.has("_topology") ||
      changed.has("_filters") ||
      changed.has("_toggles") ||
      changed.has("_view") ||
      changed.has("_network")
    ) {
      if (this._topology) {
        this._visibility = computeVisibility(
          this._topology,
          this._filters,
          this._toggles,
          this._view,
          this._network,
        );
        if (changed.has("_topology") || changed.has("_network")) {
          this._counts = countFacets(this._topology, this._network);
        }
      }
    }
  }

  protected updated(): void {
    const banner = this.shadowRoot?.querySelector<HTMLElement>(".issues");
    const height = banner ? banner.offsetHeight + 12 : 0;
    if (Math.abs(height - this._bannerHeight) > 2) this._bannerHeight = height;
  }

  private _save(): void {
    const stored: Stored = {
      toggles: this._toggles,
      view: this._view,
      sidebar: this._sidebarOpen,
      network: this._network,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    } catch {
      /* storage may be unavailable */
    }
  }

  private async _load(deep: boolean, silent = false): Promise<void> {
    if (!this.hass) return;
    this._loading = !silent;
    this._deepScan = deep;
    try {
      const topology = await this.hass.callWS<NvTopology>({ type: "net_visualizer/topology", deep });
      const first = !this._topology;
      this._topology = topology;
      if (!this._network || !topology.networks.some((n) => n.id === this._network)) {
        this._network = networksBySize(topology)[0] ?? null;
      }
      this._error = null;
      if (first) this._fitToken++;
      if (this._selected && !topology.nodes.some((n) => n.id === this._selected)) {
        this._selected = null;
      }
    } catch (err: any) {
      this._error = err?.message ?? String(err);
    } finally {
      this._loading = false;
      this._deepScan = false;
    }
  }

  private async _zigbeeScan(): Promise<void> {
    try {
      await this.hass.callWS({ type: "zha/topology/update" });
      this._showToast(this._localize("zigbee_scan_started"));
    } catch (err: any) {
      this._showToast(err?.message ?? String(err));
    }
  }

  private _showToast(text: string): void {
    this._toast = text;
    window.clearTimeout(this._toastTimer);
    this._toastTimer = window.setTimeout(() => (this._toast = null), 5000);
  }

  private _setNetwork(network: string | null): void {
    if (network === this._network) return;
    this._network = network;
    this._selected = null;
    this._highlight = null;
    this._fitToken++;
    this._save();
  }

  /** Switch to the network of a node if it is shown in another one. */
  private _showNetworkOf(id: string): void {
    const network = this._topology?.nodes.find((n) => n.id === id)?.network;
    if (network && network !== this._network) this._setNetwork(network);
  }

  private _select(id: string | null, center = false): void {
    if (id) this._showNetworkOf(id);
    this._selected = id;
    this._highlight = null;
    if (id && center) {
      // Make sure the node is drawn before centering on it.
      if (!this._visibility.visible.has(id)) {
        this._filters = emptyFilters();
        this._toggles = { ...this._toggles, endDevices: true };
        this._view = "topology";
      }
      this.updateComplete.then(() => this._graph?.centerOn(id));
    }
  }

  private _toggleMenu(): void {
    this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: true, composed: true }));
  }

  // -- rendering -----------------------------------------------------

  protected render() {
    const l = this._localize;
    const topology = this._topology;
    const selectedNode = topology?.nodes.find((n) => n.id === this._selected);
    const hasMenuButton = !!customElements.get("ha-menu-button");
    const spotlight =
      this._highlight ??
      (this._toggles.spotlight && this._selected && topology ? spotlightSet(topology, this._selected) : null);
    const onlyHub = topology && topology.nodes.length <= 1;
    const nothingVisible = topology && !onlyHub && this._visibility.visible.size <= 1;
    const bannerShown =
      !!topology?.issues.length && this._issueSignature(topology.issues) !== this._dismissedIssues;

    return html`
      <div class="header">
        ${hasMenuButton
          ? html`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>`
          : this.narrow
            ? this._iconButton(mdiMenu, "Menu", this._toggleMenu)
            : nothing}
        ${this._iconButton(mdiFilterVariant, l("toggle_sidebar"), () => {
          this._sidebarOpen = !this._sidebarOpen;
          this._save();
        })}
        <div class="main-title">${this.panel?.title ?? l("title")}</div>
        ${topology?.networks.length ? this._renderNetworkSelect(topology) : nothing}
        <div class="spacer"></div>
        ${topology && !this.narrow
          ? html`<span class="updated">${l("updated", {
              time: new Date(topology.generated_at * 1000).toLocaleTimeString(this._language),
            })}</span>`
          : nothing}
        ${topology?.sources?.zha?.available && this._network?.startsWith("zigbee:")
          ? this._iconButton(mdiZigbee, l("zigbee_scan_help"), this._zigbeeScan)
          : nothing}
        ${topology?.sources?.otbr?.available && this._network?.startsWith("threadnet:")
          ? this._iconButton(mdiRadar, l("deep_scan_help"), () => this._load(true), this._deepScan)
          : nothing}
        ${this._iconButton(mdiRefresh, l("refresh"), () => this._load(false), this._loading && !this._deepScan)}
      </div>
      ${this._loading ? html`<div class="progress"></div>` : nothing}
      <div class="content">
        ${this._sidebarOpen
          ? html`<aside class="sidebar">
              <nv-sidebar
                .topology=${topology}
                .counts=${this._counts}
                .filters=${this._filters}
                .toggles=${this._toggles}
                .localize=${l}
                .view=${this._view}
                @filters-changed=${(e: CustomEvent<Filters>) => (this._filters = e.detail)}
                @filters-cleared=${() => {
                  this._filters = emptyFilters();
                  this._highlight = null;
                }}
                @toggles-changed=${(e: CustomEvent<Toggles>) => {
                  this._toggles = e.detail;
                  this._save();
                }}
                @view-changed=${(e: CustomEvent<ViewMode>) => {
                  this._view = e.detail;
                  this._save();
                }}
              ></nv-sidebar>
            </aside>`
          : nothing}
        <main class="canvas">
          ${topology ? this._renderIssues(topology.issues) : nothing}
          ${this._error
            ? html`<div class="state error">${l("load_error", { error: this._error })}</div>`
            : nothing}
          ${!topology && !this._error ? html`<div class="state">${l("loading")}</div>` : nothing}
          ${onlyHub ? html`<div class="state">${l("no_devices")}</div>` : nothing}
          ${nothingVisible ? html`<div class="state">${l("no_matches")}</div>` : nothing}
          ${topology && !onlyHub
            ? html`<nv-graph
                .topology=${topology}
                .visible=${this._visibility.visible}
                .context=${this._visibility.context}
                .spotlight=${spotlight}
                .toggles=${this._toggles}
                .localize=${l}
                .view=${this._view}
                .selected=${this._selected}
                .fitToken=${this._fitToken}
                .topInset=${bannerShown ? this._bannerHeight + 12 : 0}
                @node-selected=${(e: CustomEvent<{ id: string | null }>) => this._select(e.detail.id)}
              ></nv-graph>`
            : nothing}
        </main>
        ${selectedNode && topology
          ? html`<aside class="details">
              <nv-details
                .hass=${this.hass}
                .node=${selectedNode}
                .topology=${topology}
                .localize=${l}
                .language=${this._language}
                @close-details=${() => (this._selected = null)}
                @select-node=${(e: CustomEvent<{ id: string }>) => this._select(e.detail.id, true)}
                @refresh-requested=${() => this._load(false, true)}
              ></nv-details>
            </aside>`
          : nothing}
      </div>
      ${this._toast ? html`<div class="toast" role="status">${this._toast}</div>` : nothing}
    `;
  }

  private _networkLabel(network: NvTopology["networks"][number]): string {
    const l = this._localize;
    return network.protocol === "thread"
      ? `${l("protocol_thread")} · ${network.name}`
      : l(`protocol_${network.protocol}` as StringKey);
  }

  private _renderNetworkSelect(topology: NvTopology) {
    const counts = new Map<string, number>();
    for (const node of topology.nodes) {
      if (!node.virtual && node.network) counts.set(node.network, (counts.get(node.network) ?? 0) + 1);
    }
    const order = networksBySize(topology);
    const networks = [...topology.networks].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    const current = networks.find((n) => n.id === this._network);
    return html`<label class="network-select" style="--dot:${PROTOCOL_COLORS[current?.protocol ?? "hub"]}">
      <span class="dot"></span>
      <select
        aria-label=${this._localize("section_networks")}
        @change=${(e: Event) => this._setNetwork((e.target as HTMLSelectElement).value)}
      >
        ${networks.map(
          (n) => html`<option value=${n.id} ?selected=${n.id === this._network}>
            ${this._networkLabel(n)} (${counts.get(n.id) ?? 0})
          </option>`,
        )}
      </select>
    </label>`;
  }

  private _iconButton(icon: string, label: string, action: () => void, spinning = false) {
    return html`<button class="header-button ${spinning ? "spin" : ""}" title=${label} aria-label=${label}
      @click=${action}>
      <svg viewBox="0 0 24 24"><path d=${icon}></path></svg>
    </button>`;
  }

  private _issueText(issue: NvIssue): string {
    const params = { ...issue.params };
    if (params.protocol) params.protocol = this._localize(`protocol_${params.protocol}` as StringKey);
    return this._localize(`issue_${issue.key}` as StringKey, params);
  }

  private _issueSignature(issues: NvIssue[]): string {
    return issues.map((i) => `${i.key}:${i.params.count}`).join("|");
  }

  private _renderIssues(issues: NvIssue[]) {
    const signature = this._issueSignature(issues);
    if (!issues.length || signature === this._dismissedIssues) return nothing;
    const l = this._localize;
    const icon = (issue: NvIssue) =>
      issue.severity === "error" ? mdiAlertCircle : issue.severity === "warning" ? mdiAlert : mdiInformation;
    const shown = this._issuesExpanded ? issues : issues.slice(0, 1);
    return html`<div class="issues ${issues[0].severity}">
      <ul>
        ${shown.map(
          (issue) => html`<li class=${issue.severity}>
            <svg viewBox="0 0 24 24"><path d=${icon(issue)}></path></svg>
            <span class="issue-text">${this._issueText(issue)}</span>
            ${issue.node_ids.length
              ? html`<button class="text-button" @click=${() => {
                  this._selected = null;
                  this._showNetworkOf(issue.node_ids[0]);
                  this._highlight = new Set(issue.node_ids);
                  this._toggles = { ...this._toggles, endDevices: true };
                  if (issue.node_ids.length === 1) this._select(issue.node_ids[0], true);
                }}>${l("issue_show")}</button>`
              : nothing}
          </li>`,
        )}
      </ul>
      <div class="issue-actions">
        ${issues.length > 1
          ? html`<button class="text-button" @click=${() => (this._issuesExpanded = !this._issuesExpanded)}>
              ${this._issuesExpanded ? "–" : l("issue_more", { count: issues.length - 1 })}</button>`
          : nothing}
        <button class="close" title=${l("issue_dismiss")} aria-label=${l("issue_dismiss")}
          @click=${() => {
            this._dismissedIssues = signature;
            this._highlight = null;
          }}>
          <svg viewBox="0 0 24 24"><path d=${mdiClose}></path></svg>
        </button>
      </div>
    </div>`;
  }

  static styles = css`
    :host {
      /* ha-panel-custom pads for the safe areas but gives the panel no
         height, so size against the viewport instead of the parent. */
      display: flex;
      flex-direction: column;
      position: relative;
      height: 100vh;
      height: calc(100dvh - var(--safe-area-inset-top, 0px) - var(--safe-area-inset-bottom, 0px));
      overflow: hidden;
      color-scheme: light;
      background: var(--primary-background-color);
      color: var(--primary-text-color);
      font-family: var(--ha-font-family-body, Roboto, sans-serif);
      --nv-zigbee-color: #ab47bc;
      --nv-thread-color: #00acc1;
      --nv-ip-color: #5c6bc0;
      --nv-matter-color: #37474f;
      --nv-good-color: var(--success-color, #43a047);
      --nv-fair-color: var(--warning-color, #ffa600);
      --nv-poor-color: var(--error-color, #db4437);
      --nv-unknown-color: var(--disabled-text-color, #9e9e9e);
      --nv-edge-color: color-mix(in srgb, var(--secondary-text-color, #727272) 55%, transparent);
    }
    svg {
      width: 24px;
      height: 24px;
      fill: currentColor;
      flex: none;
    }
    .header {
      flex: none;
      display: flex;
      align-items: center;
      gap: 4px;
      height: var(--header-height, 56px);
      padding: 0 8px;
      box-sizing: border-box;
      background: var(--app-header-background-color, var(--primary-color));
      color: var(--app-header-text-color, var(--text-primary-color, #fff));
      border-bottom: var(--app-header-border-bottom, none);
    }
    .spacer {
      flex: 1;
    }
    .network-select {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-left: 16px;
      padding: 0 4px 0 12px;
      height: 36px;
      border-radius: 18px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color, transparent);
      color: var(--primary-text-color);
      min-width: 0;
    }
    .network-select .dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--dot);
      flex: none;
    }
    .network-select select {
      min-width: 0;
      text-overflow: ellipsis;
      border: none;
      background: none;
      font: inherit;
      font-size: 14px;
      color: inherit;
      padding: 0 4px;
      cursor: pointer;
      max-width: 260px;
      outline: none;
    }
    .main-title {
      flex: none;
      margin-left: 8px;
      font-size: 20px;
      font-weight: 400;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .updated {
      font-size: 13px;
      opacity: 0.8;
      margin-right: 8px;
      white-space: nowrap;
    }
    .header-button {
      width: 40px;
      height: 40px;
      border: none;
      border-radius: 50%;
      background: none;
      color: inherit;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .header-button:hover {
      background: rgba(127, 127, 127, 0.15);
    }
    .header-button.spin svg {
      animation: spin 1s linear infinite;
    }
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
    .progress {
      position: absolute;
      left: 0;
      right: 0;
      height: 3px;
      z-index: 3;
      background: linear-gradient(90deg, transparent, var(--primary-color), transparent);
      background-size: 200% 100%;
      animation: slide 1.2s linear infinite;
    }
    @keyframes slide {
      from {
        background-position: 200% 0;
      }
      to {
        background-position: -200% 0;
      }
    }
    .content {
      position: relative;
      display: flex;
      flex: 1 1 auto;
      min-height: 0;
    }
    .sidebar {
      width: 300px;
      flex: none;
      overflow-y: auto;
      background: var(--card-background-color, #fff);
      border-right: 1px solid var(--divider-color);
    }
    .canvas {
      position: relative;
      flex: 1;
      min-width: 0;
      overflow: hidden;
    }
    .details {
      width: 400px;
      flex: none;
      border-left: 1px solid var(--divider-color);
      overflow: hidden;
    }
    :host([dark]) {
      color-scheme: dark;
    }
    :host([narrow]) .main-title,
    :host([narrow]) .updated {
      display: none;
    }
    :host([narrow]) .network-select {
      margin-left: 4px;
      flex: 1 1 0;
      min-width: 0;
    }
    :host([narrow]) .spacer {
      display: none;
    }
    :host([narrow]) .network-select select {
      width: 100%;
      max-width: none;
    }
    :host([narrow]) .issues {
      flex-direction: column;
      align-items: stretch;
      padding: 6px 6px 6px 12px;
    }
    :host([narrow]) .issues li {
      flex-wrap: wrap;
      font-size: 13px;
    }
    :host([narrow]) .issue-actions {
      justify-content: flex-end;
    }
    :host([narrow]) .sidebar,
    :host([narrow]) .details {
      position: absolute;
      top: 0;
      bottom: 0;
      z-index: 4;
      box-shadow: 0 0 16px rgba(0, 0, 0, 0.25);
    }
    :host([narrow]) .sidebar {
      left: 0;
      width: min(320px, 90vw);
    }
    :host([narrow]) .details {
      right: 0;
      left: 0;
      width: auto;
    }
    .state {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      color: var(--secondary-text-color);
      text-align: center;
      padding: 16px;
      z-index: 1;
    }
    .state.error {
      color: var(--error-color);
    }
    .issues {
      position: absolute;
      top: 12px;
      left: 12px;
      right: 12px;
      z-index: 2;
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 8px 8px 8px 16px;
      border-radius: 12px;
      background: var(--card-background-color, #fff);
      border: 1px solid var(--divider-color);
      box-shadow: var(--ha-card-box-shadow, 0 2px 6px rgba(0, 0, 0, 0.12));
    }
    .issues ul {
      flex: 1;
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .issues li {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 4px 0;
      font-size: 14px;
    }
    .issues li.error svg {
      color: var(--error-color, #db4437);
    }
    .issues li.warning svg {
      color: var(--warning-color, #ffa600);
    }
    .issues li.info svg {
      color: var(--info-color, #039be5);
    }
    .issue-text {
      flex: 1;
    }
    .issue-actions {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .text-button {
      border: none;
      background: none;
      color: var(--primary-color);
      font: inherit;
      font-size: 14px;
      cursor: pointer;
      white-space: nowrap;
      padding: 4px 8px;
    }
    .close {
      width: 32px;
      height: 32px;
      border: none;
      background: none;
      color: var(--secondary-text-color);
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .close svg {
      width: 20px;
      height: 20px;
    }
    nv-graph {
      position: absolute;
      inset: 0;
    }
    .toast {
      position: fixed;
      bottom: 24px;
      left: 50%;
      transform: translateX(-50%);
      background: var(--primary-text-color);
      color: var(--primary-background-color);
      padding: 12px 20px;
      border-radius: 8px;
      font-size: 14px;
      z-index: 10;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    }
    button:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "net-visualizer-panel": NetVisualizerPanel;
  }
}
