/**
 * Tidy tree layout with wrapped rows.
 *
 * The children of a node are packed into rows no wider than `maxRowWidth`
 * (subtrees first, then leaves). A coordinator with 60 end devices or a hub
 * with four large networks therefore grows downwards instead of producing
 * one row several thousand pixels wide. Rows after the first are reached by
 * a trunk line on the left edge of the block.
 */

export interface LayoutOptions {
  nodeW: number;
  nodeH: number;
  gapX: number;
  gapY: number;
  rowGap: number;
  maxRowWidth: number;
}

export interface Placed {
  id: string;
  x: number; // left
  y: number; // top
  cx: number; // horizontal centre
  /** Row inside the parent's child block; 0 for the first row. */
  row: number;
  /** Left edge of the parent's child block, used to route the trunk line. */
  gridLeft: number;
  parent: string | null;
}

export interface LayoutResult {
  nodes: Map<string, Placed>;
  width: number;
  height: number;
}

interface Item {
  id: string;
  w: number;
  h: number;
  leaf: boolean;
}

interface Row {
  items: Item[];
  width: number;
  height: number;
}

interface Measure {
  w: number;
  h: number;
  blockW: number;
  rows: Row[];
}

export function layoutTree(
  root: string,
  children: Map<string, string[]>,
  opts: LayoutOptions,
): LayoutResult {
  const measures = new Map<string, Measure>();
  const gapBetween = (a: Item, b: Item) => (a.leaf && b.leaf ? opts.gapX : opts.gapX * 2);

  const measure = (id: string, depth: number): Measure => {
    const kids = depth > 64 ? [] : children.get(id) ?? [];
    const items: Item[] = kids.map((k) => {
      const m = measure(k, depth + 1);
      return { id: k, w: m.w, h: m.h, leaf: (children.get(k) ?? []).length === 0 };
    });
    // Subtrees first, leaves after; the incoming order is kept otherwise.
    items.sort((a, b) => Number(a.leaf) - Number(b.leaf));
    const limit = Math.max(opts.maxRowWidth, ...items.map((i) => i.w));
    const rows: Row[] = [];
    for (const item of items) {
      const row = rows[rows.length - 1];
      const last = row?.items[row.items.length - 1];
      const extra = last ? gapBetween(last, item) + item.w : item.w;
      if (row && row.width + extra <= limit) {
        row.items.push(item);
        row.width += extra;
        row.height = Math.max(row.height, item.h);
      } else {
        rows.push({ items: [item], width: item.w, height: item.h });
      }
    }
    const blockW = Math.max(0, ...rows.map((r) => r.width));
    const blockH =
      rows.reduce((sum, r) => sum + r.height, 0) + Math.max(0, rows.length - 1) * opts.rowGap;
    const m: Measure = {
      w: Math.max(opts.nodeW, blockW),
      h: opts.nodeH + (rows.length ? opts.gapY + blockH : 0),
      blockW,
      rows,
    };
    measures.set(id, m);
    return m;
  };

  const nodes = new Map<string, Placed>();
  const place = (
    id: string,
    left: number,
    top: number,
    parent: string | null,
    row: number,
    gridLeft: number,
  ) => {
    const m = measures.get(id)!;
    const cx = left + m.w / 2;
    nodes.set(id, { id, x: cx - opts.nodeW / 2, y: top, cx, row, gridLeft, parent });
    const blockLeft = left + (m.w - m.blockW) / 2;
    let rowTop = top + opts.nodeH + opts.gapY;
    m.rows.forEach((r, index) => {
      let cursor = blockLeft + (m.blockW - r.width) / 2;
      r.items.forEach((item, i) => {
        if (i > 0) cursor += gapBetween(r.items[i - 1], item);
        place(item.id, cursor, rowTop, id, index, blockLeft);
        cursor += item.w;
      });
      rowTop += r.height + opts.rowGap;
    });
  };

  const rootMeasure = measure(root, 0);
  place(root, 0, 0, null, 0, 0);
  return { nodes, width: rootMeasure.w, height: rootMeasure.h };
}

/** Orthogonal "bus" connector; returns the shared part and the final drop. */
export function busPath(
  parent: Placed,
  child: Placed,
  opts: LayoutOptions,
): { trunk: string; drop: string; dropTop: number } {
  const startY = parent.y + opts.nodeH;
  const busY = startY + opts.gapY / 2;
  const childTop = child.y;
  if (child.row === 0) {
    return {
      trunk: `M${parent.cx},${startY}V${busY}H${child.cx}`,
      drop: `M${child.cx},${busY}V${childTop}`,
      dropTop: busY,
    };
  }
  const rowBus = childTop - opts.rowGap / 2;
  const trunkX = child.gridLeft - opts.gapX / 2;
  return {
    trunk: `M${parent.cx},${startY}V${busY}H${trunkX}V${rowBus}H${child.cx}`,
    drop: `M${child.cx},${rowBus}V${childTop}`,
    dropTop: rowBus,
  };
}

/** Smooth connector used by the infrastructure view. */
export function curvePath(parent: Placed, child: Placed, opts: LayoutOptions): string {
  const x1 = parent.cx;
  const y1 = parent.y + opts.nodeH;
  const x2 = child.cx;
  const y2 = child.y;
  const my = (y1 + y2) / 2;
  return `M${x1},${y1}C${x1},${my} ${x2},${my} ${x2},${y2}`;
}
