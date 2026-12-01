"""Derive a display tree from a mesh graph."""

from __future__ import annotations

import heapq

from .model import (
    LINK_CHILD,
    LINK_INFERRED,
    LINK_MESH,
    ROLE_BORDER_ROUTER,
    ROLE_COORDINATOR,
    ROLE_LEADER,
    ROLE_ROUTER,
    Topology,
)

ROUTING_ROLES = {ROLE_COORDINATOR, ROLE_BORDER_ROUTER, ROLE_LEADER, ROLE_ROUTER}

# Cost of a hop without quality information, in units of a perfect hop.
UNKNOWN_HOP_COST = 4.0


def _hop_cost(quality: int | None) -> float:
    if quality is None:
        return UNKNOWN_HOP_COST
    # A perfect link costs 1, a link at 0 % costs 6.
    return 1.0 + (100 - quality) / 20


def assign_tree(
    topo: Topology,
    members: set[str],
    root: str | None,
    attach_to: str,
) -> None:
    """Set ``parent`` for every node in ``members``.

    Routers get the cheapest path to ``root`` over mesh links (Dijkstra),
    end devices get the parent reported by the radio layer or their best
    neighbouring router. Nodes without any usable information hang off
    ``root`` (or ``attach_to`` when there is no root) through an inferred link.
    The root itself is attached to ``attach_to`` by the caller.
    """
    if root is not None and root not in members:
        root = None
    adjacency: dict[str, list[tuple[str, float]]] = {m: [] for m in members}
    for link in topo.links.values():
        if link.source not in members or link.target not in members:
            continue
        if link.kind not in (LINK_MESH, LINK_CHILD):
            continue
        cost = _hop_cost(link.quality)
        adjacency[link.source].append((link.target, cost))
        adjacency[link.target].append((link.source, cost))

    routers = {
        m for m in members if topo.nodes[m].role in ROUTING_ROLES or m == root
    }
    parents: dict[str, str] = {}

    if root is not None:
        dist: dict[str, float] = {root: 0.0}
        heap: list[tuple[float, str]] = [(0.0, root)]
        while heap:
            d, current = heapq.heappop(heap)
            if d > dist.get(current, float("inf")):
                continue
            for neighbour, cost in adjacency[current]:
                if neighbour not in routers:
                    continue
                nd = d + cost
                if nd < dist.get(neighbour, float("inf")):
                    dist[neighbour] = nd
                    parents[neighbour] = current
                    heapq.heappush(heap, (nd, neighbour))

    fallback = root if root is not None else attach_to

    # End devices and other non-routing members.
    for member in sorted(members - routers):
        # Only routers can be parents; this also rules out cycles.
        candidates = [p for p in topo.parent_hints.get(member, []) if p in routers]
        if not candidates:
            candidates = [n for n, _ in adjacency[member] if n in routers]
        if candidates:
            parents[member] = max(
                candidates,
                key=lambda p: (
                    (topo.link_between(member, p).quality or -1)
                    if topo.link_between(member, p)
                    else -1,
                    p in topo.parent_hints.get(member, []),
                ),
            )

    for member in members:
        node = topo.nodes[member]
        if member == root:
            continue
        parent = parents.get(member)
        if parent is None:
            parent = fallback
            if topo.link_between(member, parent) is None:
                topo.add_link(parent, member, LINK_INFERRED)
        node.parent = parent
        link = topo.link_between(member, parent)
        if link is not None:
            link.tree = True


def compute_depths(topo: Topology, top: str) -> None:
    """Set ``depth`` for all nodes reachable from ``top``."""
    children: dict[str, list[str]] = {}
    for node in topo.nodes.values():
        if node.parent is not None:
            children.setdefault(node.parent, []).append(node.id)
    stack = [(top, 0)]
    seen: set[str] = set()
    while stack:
        current, depth = stack.pop()
        if current in seen:
            continue
        seen.add(current)
        topo.nodes[current].depth = depth
        stack.extend((child, depth + 1) for child in children.get(current, []))
