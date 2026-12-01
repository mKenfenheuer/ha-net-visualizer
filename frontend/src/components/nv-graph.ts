import { LitElement, css, html, nothing, svg, type PropertyValues, type SVGTemplateResult } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { mdiCrosshairsGps, mdiFitToScreenOutline, mdiMinus, mdiPlus } from "@mdi/js";
import { LEVEL_COLORS, PROTOCOL_COLORS, nodeIcon } from "../icons";
import { busPath, curvePath, layoutTree, type LayoutOptions, type LayoutResult, type Placed } from "../layout";
import type { Localize } from "../localize";
import type { NvLink, NvNode, NvTopology, Toggles, ViewMode } from "../types";
import { compareNodes, fireEvent, linkLabel, linkTooltip, truncate } from "../util";

const TOPOLOGY_OPTS: LayoutOptions = {
  nodeW: 112,
  nodeH: 80,
  gapX: 14,
  gapY: 64,
  rowGap: 52,
  maxRowWidth: Infinity,
};

const INFRA_OPTS: LayoutOptions = {
  nodeW: 236,
  nodeH: 64,
  gapX: 24,
  gapY: 84,
  rowGap: 56,
  maxRowWidth: Infinity,
};

const MIN_ZOOM = 0.1;
/** Smallest zoom at which node labels stay legible. */
const READABLE_ZOOM = 0.85;
const MAX_ZOOM = 3;

@customElement("nv-graph")
export class NvGraph extends LitElement {
  @property({ attribute: false }) topology?: NvTopology;
  @property({ attribute: false }) visible = new Set<string>();
  @property({ attribute: false }) context = new Set<string>();
  @property({ attribute: false }) spotlight: Set<string> | null = null;
  @property({ attribute: false }) toggles!: Toggles;
  @property({ attribute: false }) localize!: Localize;
  @property() view: ViewMode = "topology";
  @property() selected: string | null = null;
  /** Increment to request a fit-to-screen. */
  @property({ type: Number }) fitToken = 0;
  /** Space at the top covered by overlays (issue banner). */
  @property({ type: Number }) topInset = 0;

  @state() private _tx = 0;
  @state() private _ty = 0;
  @state() private _k = 1;

  @query(".canvas") private _canvas!: HTMLDivElement;

  private _layout?: LayoutResult;
  private _layoutKey = "";
  private _nodes = new Map<string, NvNode>();
  private _pointers = new Map<number, { x: number; y: number }>();
  private _dragStart?: { x: number; y: number; tx: number; ty: number };
  private _pinchStart?: { dist: number; k: number; cx: number; cy: number; tx: number; ty: number };
  private _moved = false;
  private _downNode: string | null = null;
  private _needsFit = true;
  /** True once the user panned or zoomed; layout changes then keep the view. */
  private _interacted = false;
  private _resizeObserver?: ResizeObserver;

  private get _opts(): LayoutOptions {
    return this.view === "infrastructure" ? INFRA_OPTS : TOPOLOGY_OPTS;
  }

  connectedCallback(): void {
    super.connectedCallback();
    this._resizeObserver = new ResizeObserver(() => {
      if (this._needsFit) this.resetView();
    });
    this.updateComplete.then(() => this._resizeObserver?.observe(this._canvas));
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._resizeObserver?.disconnect();
  }

  protected willUpdate(changed: PropertyValues): void {
    if (changed.has("topology") || changed.has("visible") || changed.has("view")) {
      this._computeLayout();
    }
    // The banner appeared or closed: re-anchor unless the user moved the view.
    if (changed.has("topInset") && !this._interacted) this._needsFit = true;
    if (changed.has("fitToken") || changed.has("view")) {
      this._needsFit = true;
      this._interacted = false;
    }
  }

  protected updated(): void {
    if (this._needsFit && this._layout && this._canvas?.clientWidth) this.resetView();
  }

  /**
   * Initial view: the whole tree if it stays readable, otherwise the root at
   * the top in readable size; the rest is reached by dragging and zooming.
   */
  resetView(): void {
    if (!this._layout || !this._canvas?.clientWidth) return;
    this.fit();
    if (this._k >= READABLE_ZOOM) return;
    const root = this._layout.nodes.get("hub");
    if (!root) return;
    this._k = READABLE_ZOOM;
    this._tx = this._canvas.clientWidth / 2 - root.cx * this._k;
    this._ty = 40 + this.topInset;
  }

  private _computeLayout(): void {
    if (!this.topology) return;
    this._nodes = new Map(this.topology.nodes.map((n) => [n.id, n]));
    const key = `${this.view}|${[...this.visible].sort().join(",")}|${this.topology.nodes
      .filter((n) => this.visible.has(n.id))
      .map((n) => `${n.id}>${n.parent}`)
      .join(",")}`;
    if (key === this._layoutKey) return;
    const firstLayout = !this._layoutKey;
    this._layoutKey = key;
    const children = new Map<string, string[]>();
    const sorted = this.topology.nodes
      .filter((n) => this.visible.has(n.id) && n.parent && this.visible.has(n.parent))
      .sort(compareNodes);
    for (const node of sorted) {
      const list = children.get(node.parent!) ?? [];
      list.push(node.id);
      children.set(node.parent!, list);
    }
    this._layout = layoutTree("hub", children, this._opts);
    if (firstLayout) this._needsFit = true;
  }

  // -- view transform ------------------------------------------------

  fit(): void {
    if (!this._layout || !this._canvas) return;
    const w = this._canvas.clientWidth;
    const h = this._canvas.clientHeight;
    if (!w || !h) return;
    const pad = 40;
    const top = pad + this.topInset;
    const k = Math.min(
      (w - pad * 2) / Math.max(this._layout.width, 1),
      (h - top - pad) / Math.max(this._layout.height, 1),
      1.2,
    );
    this._k = Math.max(MIN_ZOOM, k);
    this._tx = (w - this._layout.width * this._k) / 2;
    this._ty = top + Math.max(0, (h - top - pad - this._layout.height * this._k) / 2);
    this._needsFit = false;
  }

  centerOn(id: string): void {
    const placed = this._layout?.nodes.get(id);
    if (!placed || !this._canvas) return;
    const k = Math.max(this._k, 0.8);
    this._k = k;
    this._tx = this._canvas.clientWidth / 2 - placed.cx * k;
    this._ty = this._canvas.clientHeight / 2 - (placed.y + this._opts.nodeH / 2) * k;
  }

  private _zoomBy(factor: number, cx?: number, cy?: number): void {
    const w = this._canvas.clientWidth;
    const h = this._canvas.clientHeight;
    const px = cx ?? w / 2;
    const py = cy ?? h / 2;
    const k = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, this._k * factor));
    this._tx = px - ((px - this._tx) * k) / this._k;
    this._ty = py - ((py - this._ty) * k) / this._k;
    this._k = k;
    this._needsFit = false;
    this._interacted = true;
  }

  private _onWheel(ev: WheelEvent): void {
    ev.preventDefault();
    const rect = this._canvas.getBoundingClientRect();
    const delta = ev.deltaMode === 1 ? ev.deltaY * 16 : ev.deltaY;
    this._zoomBy(Math.exp(-delta * 0.0015), ev.clientX - rect.left, ev.clientY - rect.top);
  }

  private _onPointerDown(ev: PointerEvent): void {
    if ((ev.target as Element).closest(".controls")) return;
    // Pointer capture retargets pointerup to the canvas, so remember the node now.
    const nodeEl = ev
      .composedPath()
      .find((el) => el instanceof Element && el.hasAttribute("data-node")) as Element | undefined;
    if (this._pointers.size === 0) this._downNode = nodeEl?.getAttribute("data-node") ?? null;
    this._canvas.setPointerCapture(ev.pointerId);
    this._pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    this._moved = false;
    if (this._pointers.size === 1) {
      this._dragStart = { x: ev.clientX, y: ev.clientY, tx: this._tx, ty: this._ty };
    } else if (this._pointers.size === 2) {
      const [a, b] = [...this._pointers.values()];
      const rect = this._canvas.getBoundingClientRect();
      this._pinchStart = {
        dist: Math.hypot(a.x - b.x, a.y - b.y),
        k: this._k,
        cx: (a.x + b.x) / 2 - rect.left,
        cy: (a.y + b.y) / 2 - rect.top,
        tx: this._tx,
        ty: this._ty,
      };
    }
  }

  private _onPointerMove(ev: PointerEvent): void {
    if (!this._pointers.has(ev.pointerId)) return;
    this._pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (this._pointers.size === 2 && this._pinchStart) {
      const [a, b] = [...this._pointers.values()];
      const p = this._pinchStart;
      const k = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, (p.k * Math.hypot(a.x - b.x, a.y - b.y)) / p.dist));
      this._tx = p.cx - ((p.cx - p.tx) * k) / p.k;
      this._ty = p.cy - ((p.cy - p.ty) * k) / p.k;
      this._k = k;
      this._moved = true;
      this._needsFit = false;
      this._interacted = true;
      return;
    }
    if (this._dragStart) {
      const dx = ev.clientX - this._dragStart.x;
      const dy = ev.clientY - this._dragStart.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) this._moved = true;
      if (this._moved) {
        this._tx = this._dragStart.tx + dx;
        this._ty = this._dragStart.ty + dy;
        this._needsFit = false;
        this._interacted = true;
      }
    }
  }

  private _onPointerUp(ev: PointerEvent): void {
    if (!this._pointers.has(ev.pointerId)) return;
    this._pointers.delete(ev.pointerId);
    if (this._pointers.size < 2) this._pinchStart = undefined;
    if (this._pointers.size === 0) {
      this._dragStart = undefined;
      if (!this._moved && ev.type === "pointerup") {
        fireEvent(this, "node-selected", { id: this._downNode });
      }
    }
  }

  private _onKeyDown(ev: KeyboardEvent): void {
    if (ev.key !== "Enter" && ev.key !== " ") return;
    const target = ev.composedPath()[0] as Element | undefined;
    const id = target?.getAttribute?.("data-node");
    if (!id) return;
    ev.preventDefault();
    fireEvent(this, "node-selected", { id });
  }

  // -- rendering -----------------------------------------------------

  private _dimmed(id: string): boolean {
    if (this.context.has(id)) return true;
    return this.spotlight !== null && !this.spotlight.has(id);
  }

  private _linkColor(link: NvLink | undefined): string {
    if (!link || !this.toggles.qualityColors) return "var(--nv-edge-color)";
    if (link.kind === "uplink" && !link.scale) return "var(--nv-edge-color)";
    return LEVEL_COLORS[link.level];
  }

  protected render() {
    if (!this.topology || !this._layout) return nothing;
    const opts = this._opts;
    const placed = this._layout.nodes;
    const linkByPair = new Map<string, NvLink>();
    for (const link of this.topology.links) {
      linkByPair.set(`${link.source}|${link.target}`, link);
      linkByPair.set(`${link.target}|${link.source}`, link);
    }
    const nameOf = (id: string) => this._nodes.get(id)?.name ?? id;

    const trunks: SVGTemplateResult[] = [];
    const drops: SVGTemplateResult[] = [];
    const chips: SVGTemplateResult[] = [];
    for (const p of placed.values()) {
      if (!p.parent) continue;
      const parent = placed.get(p.parent)!;
      const link = linkByPair.get(`${p.id}|${p.parent}`);
      const color = this._linkColor(link);
      const dashed = link?.kind === "inferred" ? "5 5" : nothing;
      const dim = this._dimmed(p.id) || this._dimmed(p.parent);
      let chipX: number;
      let chipY: number;
      if (this.view === "infrastructure" && p.row === 0) {
        const d = curvePath(parent, p, opts);
        drops.push(svg`<path class="edge ${dim ? "dim" : ""}" d=${d} stroke=${color} stroke-dasharray=${dashed}>
          ${link ? svg`<title>${linkTooltip(link, nameOf)}</title>` : nothing}</path>`);
        chipX = (parent.cx + p.cx) / 2;
        chipY = (parent.y + opts.nodeH + p.y) / 2;
      } else {
        const { trunk, drop, dropTop } = busPath(parent, p, opts);
        trunks.push(svg`<path class="trunk ${dim ? "dim" : ""}" d=${trunk}></path>`);
        drops.push(svg`<path class="edge ${dim ? "dim" : ""}" d=${drop} stroke=${color} stroke-dasharray=${dashed}>
          ${link ? svg`<title>${linkTooltip(link, nameOf)}</title>` : nothing}</path>`);
        chipX = p.cx;
        chipY = (dropTop + p.y) / 2;
      }
      const label = this.toggles.linkLabels ? linkLabel(link) : null;
      if (label && !dim) {
        const w = label.length * 6 + 12;
        chips.push(svg`<g class="chip" transform="translate(${chipX - w / 2},${chipY - 8})">
          <rect width=${w} height="16" rx="8" stroke=${color}></rect>
          <text x=${w / 2} y="11.5" fill=${color}>${label}</text>
          ${link ? svg`<title>${linkTooltip(link, nameOf)}</title>` : nothing}
        </g>`);
      }
    }

    const mesh: SVGTemplateResult[] = [];
    if (this.toggles.meshLinks) {
      const centerY = this.view === "infrastructure" ? opts.nodeH / 2 : 24;
      for (const link of this.topology.links) {
        if (link.tree || link.kind === "uplink" || link.kind === "inferred") continue;
        const a = placed.get(link.source);
        const b = placed.get(link.target);
        if (!a || !b) continue;
        if (this.spotlight && !(link.source === this.selected || link.target === this.selected)) continue;
        const x1 = a.cx;
        const y1 = a.y + centerY;
        const x2 = b.cx;
        const y2 = b.y + centerY;
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2 - Math.min(80, Math.abs(x2 - x1) / 4) - 10;
        mesh.push(svg`<path class="mesh" d=${`M${x1},${y1}Q${mx},${my} ${x2},${y2}`}
          stroke=${this.toggles.qualityColors ? LEVEL_COLORS[link.level] : "var(--nv-edge-color)"}>
          <title>${linkTooltip(link, nameOf)}</title></path>`);
      }
    }

    const nodes = [...placed.values()].map((p) => {
      const node = this._nodes.get(p.id);
      if (!node) return nothing;
      return this.view === "infrastructure" ? this._renderCard(node, p) : this._renderIcon(node, p);
    });

    return html`
      <div
        class="canvas"
        @wheel=${this._onWheel}
        @pointerdown=${this._onPointerDown}
        @pointermove=${this._onPointerMove}
        @pointerup=${this._onPointerUp}
        @pointercancel=${this._onPointerUp}
        @keydown=${this._onKeyDown}
      >
        <svg>
          <g transform="translate(${this._tx},${this._ty}) scale(${this._k})">
            <g>${trunks}</g>
            <g>${mesh}</g>
            <g>${drops}</g>
            <g>${chips}</g>
            <g>${nodes}</g>
          </g>
        </svg>
        <div class="controls">
          ${this._button(mdiCrosshairsGps, this.localize("zoom_selected"), () =>
            this.selected ? this.centerOn(this.selected) : this.resetView(),
          )}
          ${this._button(mdiFitToScreenOutline, this.localize("zoom_fit"), () => this.fit())}
          ${this._button(mdiPlus, this.localize("zoom_in"), () => this._zoomBy(1.25))}
          ${this._button(mdiMinus, this.localize("zoom_out"), () => this._zoomBy(0.8))}
        </div>
      </div>
    `;
  }

  private _button(icon: string, label: string, action: () => void) {
    return html`<button title=${label} aria-label=${label} @click=${action}>
      <svg viewBox="0 0 24 24"><path d=${icon}></path></svg>
    </button>`;
  }

  private _statusColor(node: NvNode): string {
    if (node.available === true) return "var(--nv-good-color)";
    if (node.available === false) return "var(--nv-poor-color)";
    return "var(--nv-unknown-color)";
  }

  private _renderIcon(node: NvNode, p: Placed): SVGTemplateResult {
    const cx = p.cx;
    const cy = p.y + 24;
    const selected = node.id === this.selected;
    const offline = node.available === false;
    const ring = PROTOCOL_COLORS[node.protocol] ?? "var(--primary-color)";
    const secondary = node.virtual
      ? node.role === "hub"
        ? ""
        : this.localize(`protocol_${node.protocol}` as any)
      : node.area_name ?? node.model ?? "";
    return svg`<g class="node ${this._dimmed(node.id) ? "dim" : ""} ${offline ? "offline" : ""}"
        data-node=${node.id} role="button" tabindex="0" aria-label=${node.name}>
      <title>${node.name}${node.model ? `\n${node.model}` : ""}</title>
      ${selected ? svg`<circle class="selection" cx=${cx} cy=${cy} r="28"></circle>` : nothing}
      <circle class="disc ${node.virtual ? "virtual" : ""}" cx=${cx} cy=${cy} r="22" stroke=${ring}></circle>
      <path class="icon" d=${nodeIcon(node)} transform="translate(${cx - 12},${cy - 12})"
        fill=${node.virtual ? ring : "var(--primary-text-color)"}></path>
      ${node.virtual ? nothing : svg`<circle class="status" cx=${cx + 16} cy=${cy - 16} r="5" fill=${this._statusColor(node)}></circle>`}
      ${node.technologies.includes("matter")
        ? svg`<g class="badge" transform="translate(${cx - 23},${cy + 9})">
            <circle cx="7" cy="7" r="7"></circle><text x="7" y="10.5">M</text></g>`
        : nothing}
      <text class="label" x=${cx} y=${p.y + 62}>${truncate(node.name, 18)}</text>
      <text class="sublabel" x=${cx} y=${p.y + 75}>${truncate(secondary, 20)}</text>
    </g>`;
  }

  private _renderCard(node: NvNode, p: Placed): SVGTemplateResult {
    const { nodeW: w, nodeH: h } = INFRA_OPTS;
    const x = p.x;
    const y = p.y;
    const selected = node.id === this.selected;
    const color = PROTOCOL_COLORS[node.protocol] ?? "var(--primary-color)";
    const childCount = this.topology!.nodes.filter((n) => n.parent === node.id).length;
    const sub = node.virtual
      ? node.role === "hub"
        ? this.localize("devices", { count: this.topology!.nodes.filter((n) => !n.virtual).length })
        : this.localize(`protocol_${node.protocol}` as any)
      : [this.localize(`role_${node.role}` as any), node.area_name].filter(Boolean).join(" · ");
    return svg`<g class="node card ${this._dimmed(node.id) ? "dim" : ""} ${node.available === false ? "offline" : ""}"
        data-node=${node.id} role="button" tabindex="0" aria-label=${node.name}>
      <title>${node.name}${node.model ? `\n${node.model}` : ""}</title>
      <rect class="card-bg ${selected ? "selected" : ""}" x=${x} y=${y} width=${w} height=${h} rx="12"></rect>
      <rect x=${x} y=${y + 10} width="4" height=${h - 20} rx="2" fill=${color}></rect>
      <circle class="card-icon-bg" cx=${x + 32} cy=${y + h / 2} r="18"></circle>
      <path d=${nodeIcon(node)} transform="translate(${x + 20},${y + h / 2 - 12})" fill=${color}></path>
      <text class="card-title" x=${x + 60} y=${y + 27}>${truncate(node.name, 22)}</text>
      <text class="card-sub" x=${x + 60} y=${y + 45}>${truncate(sub, 28)}</text>
      ${node.virtual ? nothing : svg`<circle cx=${x + w - 14} cy=${y + 14} r="5" fill=${this._statusColor(node)}></circle>`}
      ${childCount
        ? svg`<text class="card-count" x=${x + w - 12} y=${y + h - 12}>${childCount} ↓</text>`
        : nothing}
    </g>`;
  }

  static styles = css`
    :host {
      display: block;
      position: relative;
      width: 100%;
      height: 100%;
    }
    .canvas {
      position: absolute;
      inset: 0;
      overflow: hidden;
      touch-action: none;
      cursor: grab;
      user-select: none;
    }
    .canvas:active {
      cursor: grabbing;
    }
    svg {
      width: 100%;
      height: 100%;
      display: block;
    }
    .trunk {
      fill: none;
      stroke: var(--nv-edge-color);
      stroke-width: 1.5;
    }
    .edge {
      fill: none;
      stroke-width: 2;
    }
    .mesh {
      fill: none;
      stroke-width: 1.25;
      stroke-dasharray: 3 4;
      opacity: 0.55;
    }
    .dim {
      opacity: 0.18;
    }
    .chip rect {
      fill: var(--card-background-color, #fff);
      stroke-width: 1;
    }
    .chip text {
      font-size: 10px;
      font-weight: 500;
      text-anchor: middle;
      font-family: var(--ha-font-family-body, Roboto, sans-serif);
    }
    .node {
      cursor: pointer;
    }
    .node:focus {
      outline: none;
    }
    .disc {
      fill: var(--card-background-color, #fff);
      stroke-width: 2.5;
    }
    .disc.virtual {
      fill: var(--secondary-background-color, #f5f5f5);
    }
    .offline .disc {
      stroke-dasharray: 4 3;
      fill: var(--secondary-background-color, #f5f5f5);
    }
    .offline .icon {
      opacity: 0.45;
    }
    .selection {
      fill: none;
      stroke: var(--primary-color);
      stroke-width: 3;
    }
    .status {
      stroke: var(--card-background-color, #fff);
      stroke-width: 2;
    }
    .badge circle {
      fill: var(--nv-matter-color);
    }
    .badge text {
      fill: #fff;
      font-size: 9px;
      font-weight: 700;
      text-anchor: middle;
      font-family: var(--ha-font-family-body, Roboto, sans-serif);
    }
    .label,
    .sublabel {
      text-anchor: middle;
      font-family: var(--ha-font-family-body, Roboto, sans-serif);
    }
    .label {
      font-size: 11px;
      font-weight: 500;
      fill: var(--primary-text-color);
    }
    .sublabel {
      font-size: 10px;
      fill: var(--secondary-text-color);
    }
    .card-bg {
      fill: var(--card-background-color, #fff);
      stroke: var(--divider-color);
      stroke-width: 1;
    }
    .card-bg.selected {
      stroke: var(--primary-color);
      stroke-width: 2.5;
    }
    .card-icon-bg {
      fill: var(--secondary-background-color, #f5f5f5);
    }
    .card-title {
      font-size: 13px;
      font-weight: 500;
      fill: var(--primary-text-color);
      font-family: var(--ha-font-family-body, Roboto, sans-serif);
    }
    .card-sub,
    .card-count {
      font-size: 11px;
      fill: var(--secondary-text-color);
      font-family: var(--ha-font-family-body, Roboto, sans-serif);
    }
    .card-count {
      text-anchor: end;
    }
    .controls {
      position: absolute;
      left: 16px;
      bottom: 16px;
      display: flex;
      flex-direction: column;
      background: var(--card-background-color, #fff);
      border-radius: 12px;
      box-shadow: var(--ha-card-box-shadow, 0 2px 6px rgba(0, 0, 0, 0.15));
      border: 1px solid var(--divider-color);
      overflow: hidden;
    }
    .controls button {
      width: 40px;
      height: 40px;
      border: none;
      background: none;
      color: var(--primary-text-color);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .controls button:hover {
      background: var(--secondary-background-color);
    }
    .controls svg {
      width: 20px;
      height: 20px;
      fill: currentColor;
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "nv-graph": NvGraph;
  }
}
