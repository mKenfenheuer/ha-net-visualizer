import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { mdiChevronDown, mdiChevronUp, mdiFamilyTree, mdiMagnify, mdiRouterNetwork } from "@mdi/js";
import type { Counts } from "../filters";
import { LEVEL_COLORS, PROTOCOL_COLORS } from "../icons";
import type { Localize, StringKey } from "../localize";
import type { Filters, NvTopology, Toggles, ViewMode } from "../types";
import { fireEvent } from "../util";

type FacetKey = "status" | "roles" | "quality" | "areas" | "manufacturers";

const ROLE_KEYS = [
  "coordinator",
  "border_router",
  "leader",
  "router",
  "reed",
  "end_device",
  "sleepy_end_device",
  "unknown",
];

@customElement("nv-sidebar")
export class NvSidebar extends LitElement {
  @property({ attribute: false }) topology?: NvTopology;
  @property({ attribute: false }) counts?: Counts;
  @property({ attribute: false }) filters!: Filters;
  @property({ attribute: false }) toggles!: Toggles;
  @property({ attribute: false }) localize!: Localize;
  @property() view: ViewMode = "topology";

  @state() private _collapsed = new Set<string>(["areas", "manufacturers", "sources"]);

  private _setFilter(key: FacetKey, value: string, checked: boolean): void {
    const next = { ...this.filters, [key]: new Set(this.filters[key] as Set<string>) } as Filters;
    const set = next[key] as Set<string>;
    if (checked) set.add(value);
    else set.delete(value);
    fireEvent(this, "filters-changed", next);
  }

  private _toggle(key: keyof Toggles, value: boolean): void {
    fireEvent(this, "toggles-changed", { ...this.toggles, [key]: value });
  }

  private _collapse(section: string): void {
    const next = new Set(this._collapsed);
    if (next.has(section)) next.delete(section);
    else next.add(section);
    this._collapsed = next;
  }

  protected render() {
    const l = this.localize;
    if (!this.filters || !this.toggles) return nothing;
    const counts = this.counts;
    const areas = [...(counts?.areas.keys() ?? [])].sort((a, b) => a.localeCompare(b));
    const manufacturers = [...(counts?.manufacturers.keys() ?? [])].sort((a, b) =>
      a.localeCompare(b),
    );

    return html`
      <div class="tabs" role="tablist">
        ${this._tab("topology", mdiFamilyTree, l("view_topology"))}
        ${this._tab("infrastructure", mdiRouterNetwork, l("view_infrastructure"))}
      </div>

      <label class="search">
        <svg viewBox="0 0 24 24"><path d=${mdiMagnify}></path></svg>
        <input
          type="search"
          .value=${this.filters.search}
          placeholder=${l("search")}
          aria-label=${l("search")}
          @input=${(ev: Event) =>
            fireEvent(this, "filters-changed", {
              ...this.filters,
              search: (ev.target as HTMLInputElement).value,
            })}
        />
      </label>

      <div class="toggles">
        ${this.view === "topology"
          ? this._switch("endDevices", l("toggle_end_devices"))
          : nothing}
        ${this._switch("meshLinks", l("toggle_mesh_links"))}
        ${this._switch("linkLabels", l("toggle_link_labels"))}
        ${this._switch("qualityColors", l("toggle_quality_colors"))}
        ${this._switch("spotlight", l("toggle_spotlight"))}
      </div>

      ${this._section(
        "status",
        l("section_status"),
        (["online", "offline", "unknown"] as const)
          .filter((s) => counts?.status.get(s))
          .map((s) =>
            this._check("status", s, l(`status_${s}`), counts?.status.get(s) ?? 0, LEVEL_COLORS[
              s === "online" ? "good" : s === "offline" ? "poor" : "unknown"
            ]),
          ),
      )}
      ${this._section(
        "roles",
        l("section_roles"),
        ROLE_KEYS.filter((r) => counts?.roles.get(r)).map((r) =>
          this._check("roles", r, l(`role_${r}` as StringKey), counts?.roles.get(r) ?? 0),
        ),
      )}
      ${this._section(
        "quality",
        l("section_quality"),
        (["good", "fair", "poor", "unknown"] as const)
          .filter((q) => counts?.quality.get(q))
          .map((q) =>
            this._check("quality", q, l(`quality_${q}`), counts?.quality.get(q) ?? 0, LEVEL_COLORS[q]),
          ),
      )}
      ${areas.length
        ? this._section(
            "areas",
            l("section_areas"),
            areas.map((a) => this._check("areas", a, a, counts?.areas.get(a) ?? 0)),
          )
        : nothing}
      ${manufacturers.length
        ? this._section(
            "manufacturers",
            l("section_manufacturers"),
            manufacturers.map((m) =>
              this._check("manufacturers", m, m, counts?.manufacturers.get(m) ?? 0),
            ),
          )
        : nothing}
      ${this._section("sources", l("section_sources"), this._renderSources())}
      ${this._section("legend", l("section_legend"), this._renderLegend())}

      <button class="clear" @click=${() => fireEvent(this, "filters-cleared")}>
        ${l("clear_filters")}
      </button>
    `;
  }

  private _tab(view: ViewMode, icon: string, label: string) {
    const active = this.view === view;
    return html`<button
      role="tab"
      aria-selected=${active}
      class=${active ? "active" : ""}
      @click=${() => fireEvent(this, "view-changed", view)}
    >
      <svg viewBox="0 0 24 24"><path d=${icon}></path></svg>${label}
    </button>`;
  }

  private _switch(key: keyof Toggles, label: string) {
    return html`<label class="switch">
      <span>${label}</span>
      <input
        type="checkbox"
        role="switch"
        .checked=${this.toggles[key]}
        @change=${(ev: Event) => this._toggle(key, (ev.target as HTMLInputElement).checked)}
      />
    </label>`;
  }

  private _section(id: string, title: string, content: unknown) {
    const collapsed = this._collapsed.has(id);
    return html`<section>
      <button class="section-header" aria-expanded=${!collapsed} @click=${() => this._collapse(id)}>
        <span>${title}</span>
        <svg viewBox="0 0 24 24"><path d=${collapsed ? mdiChevronDown : mdiChevronUp}></path></svg>
      </button>
      ${collapsed ? nothing : html`<div class="section-body">${content}</div>`}
    </section>`;
  }

  private _check(key: FacetKey, value: string, label: string, count: number, color?: string) {
    const checked = (this.filters[key] as Set<string>).has(value);
    return html`<label class="check">
      <input
        type="checkbox"
        .checked=${checked}
        @change=${(ev: Event) => this._setFilter(key, value, (ev.target as HTMLInputElement).checked)}
      />
      ${color ? html`<span class="dot" style="background:${color}"></span>` : nothing}
      <span class="text">${label}</span>
      <span class="count">${count}</span>
    </label>`;
  }

  private _renderSources() {
    const l = this.localize;
    const sources = this.topology?.sources ?? {};
    return (["zha", "matter", "thread", "otbr"] as const).map((key) => {
      const source = sources[key];
      const ok = source?.available;
      const extra =
        key === "otbr" && source?.api ? ` (${source.api}, ${source.routers} routers)` : "";
      return html`<div class="source" title=${source?.error ?? ""}>
        <span class="dot" style="background:${ok ? LEVEL_COLORS.good : LEVEL_COLORS.unknown}"></span>
        <span class="text">${l(`source_${key}`)}</span>
        <span class="count">${ok ? `${l("source_ok")}${extra}` : l("source_missing")}</span>
      </div>`;
    });
  }

  private _renderLegend() {
    const l = this.localize;
    return html`
      ${(["zigbee", "thread", "ip"] as const).map(
        (p) => html`<div class="legend"><span class="ring" style="border-color:${PROTOCOL_COLORS[p]}"></span>${l(`protocol_${p}`)}</div>`,
      )}
      <div class="legend"><span class="badge">M</span>${l("tech_matter")}</div>
      ${(["good", "fair", "poor"] as const).map(
        (q) => html`<div class="legend"><span class="line" style="background:${LEVEL_COLORS[q]}"></span>${l(`quality_${q}`)}</div>`,
      )}
      <div class="legend"><span class="line dashed"></span>${l("link_kind_inferred")}</div>
      <div class="legend"><span class="line mesh"></span>${l("toggle_mesh_links")}</div>
    `;
  }

  static styles = css`
    :host {
      display: block;
      padding: 12px 12px 24px;
      box-sizing: border-box;
      font-family: var(--ha-font-family-body, Roboto, sans-serif);
      color: var(--primary-text-color);
    }
    svg {
      width: 20px;
      height: 20px;
      fill: currentColor;
      flex: none;
    }
    .tabs {
      display: flex;
      gap: 4px;
      padding: 4px;
      border-radius: 12px;
      background: var(--secondary-background-color);
      margin-bottom: 12px;
    }
    .tabs button {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      border: none;
      border-radius: 9px;
      padding: 8px 6px;
      font: inherit;
      font-size: 14px;
      background: none;
      color: var(--secondary-text-color);
      cursor: pointer;
    }
    .tabs button.active {
      background: var(--card-background-color);
      color: var(--primary-color);
      font-weight: 500;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
    }
    .search {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0 12px;
      height: 40px;
      border-radius: 10px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--secondary-text-color);
      margin-bottom: 8px;
    }
    .search input {
      flex: 1;
      border: none;
      outline: none;
      background: none;
      font: inherit;
      color: var(--primary-text-color);
      min-width: 0;
    }
    .toggles {
      border-bottom: 1px solid var(--divider-color);
      padding: 4px 0 8px;
    }
    .switch {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 4px;
      font-size: 14px;
      cursor: pointer;
    }
    .switch input {
      appearance: none;
      width: 36px;
      height: 20px;
      border-radius: 10px;
      background: var(--switch-unchecked-track-color, var(--disabled-color, #bdbdbd));
      position: relative;
      cursor: pointer;
      transition: background 0.2s;
      margin: 0;
      flex: none;
    }
    .switch input::after {
      content: "";
      position: absolute;
      top: 2px;
      left: 2px;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: #fff;
      transition: transform 0.2s;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
    }
    .switch input:checked {
      background: var(--switch-checked-track-color, var(--primary-color));
    }
    .switch input:checked::after {
      transform: translateX(16px);
    }
    .switch input:focus-visible,
    .check input:focus-visible,
    button:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
    section {
      border-bottom: 1px solid var(--divider-color);
    }
    .section-header {
      display: flex;
      width: 100%;
      align-items: center;
      justify-content: space-between;
      padding: 12px 4px;
      border: none;
      background: none;
      font: inherit;
      font-size: 14px;
      font-weight: 500;
      color: var(--primary-text-color);
      cursor: pointer;
    }
    .section-header svg {
      color: var(--secondary-text-color);
    }
    .section-body {
      padding-bottom: 8px;
    }
    .check,
    .source {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 6px 4px;
      font-size: 14px;
      cursor: pointer;
    }
    .source {
      cursor: default;
      font-size: 13px;
    }
    .check input {
      width: 18px;
      height: 18px;
      margin: 0;
      accent-color: var(--primary-color);
      flex: none;
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex: none;
    }
    .text {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .count {
      color: var(--secondary-text-color);
      font-size: 12px;
    }
    .legend {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 4px;
      font-size: 13px;
      color: var(--secondary-text-color);
    }
    .ring {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      border: 2.5px solid;
      box-sizing: border-box;
    }
    .badge {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: var(--nv-matter-color);
      color: #fff;
      font-size: 9px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .line {
      width: 18px;
      height: 3px;
      border-radius: 2px;
    }
    .line.dashed {
      background: repeating-linear-gradient(90deg, var(--nv-edge-color) 0 4px, transparent 4px 7px);
    }
    .line.mesh {
      height: 2px;
      background: repeating-linear-gradient(90deg, var(--nv-good-color) 0 3px, transparent 3px 6px);
    }
    .clear {
      margin-top: 12px;
      border: none;
      background: none;
      color: var(--primary-color);
      font: inherit;
      font-size: 14px;
      cursor: pointer;
      padding: 8px 4px;
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "nv-sidebar": NvSidebar;
  }
}
