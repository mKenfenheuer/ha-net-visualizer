"""Protocol independent topology model.

The modules in this package are pure Python and do not import Home Assistant,
so the topology logic can be tested without a running instance.
"""

from __future__ import annotations

from dataclasses import asdict, dataclass, field
from typing import Any

# Protocols / layers a node can belong to.
PROTO_HUB = "hub"
PROTO_ZIGBEE = "zigbee"
PROTO_THREAD = "thread"
PROTO_IP = "ip"

# Roles, ordered roughly from core to edge.
ROLE_HUB = "hub"
ROLE_NETWORK = "network"
ROLE_COORDINATOR = "coordinator"
ROLE_BORDER_ROUTER = "border_router"
ROLE_LEADER = "leader"
ROLE_ROUTER = "router"
ROLE_REED = "reed"
ROLE_END_DEVICE = "end_device"
ROLE_SLEEPY_END_DEVICE = "sleepy_end_device"
ROLE_UNKNOWN = "unknown"

INFRASTRUCTURE_ROLES = {
    ROLE_HUB,
    ROLE_NETWORK,
    ROLE_COORDINATOR,
    ROLE_BORDER_ROUTER,
    ROLE_LEADER,
    ROLE_ROUTER,
}

# Link kinds.
LINK_UPLINK = "uplink"  # Logical connection, e.g. Home Assistant -> coordinator
LINK_MESH = "mesh"  # Router <-> router radio link
LINK_CHILD = "child"  # Parent router -> child end device
LINK_INFERRED = "inferred"  # No radio data, attached to keep the tree complete

# Link quality scales.
SCALE_ZIGBEE_LQI = "zigbee_lqi"  # 0..255
SCALE_THREAD_LQ = "thread_lq"  # 0..3
SCALE_RSSI = "rssi"  # dBm

LEVEL_GOOD = "good"
LEVEL_FAIR = "fair"
LEVEL_POOR = "poor"
LEVEL_UNKNOWN = "unknown"


def to_int(value: Any) -> int | None:
    """Convert ints, numeric strings and hex strings to int."""
    if value is None or isinstance(value, bool):
        return None
    if isinstance(value, int):
        return value
    if isinstance(value, float):
        return int(value)
    if isinstance(value, str):
        text = value.strip()
        if not text:
            return None
        try:
            if text.lower().startswith("0x"):
                return int(text, 16)
            return int(float(text))
        except ValueError:
            return None
    return None


def quality_score(value: int | None, scale: str) -> int | None:
    """Normalise a raw link metric to a 0-100 score."""
    if value is None:
        return None
    if scale == SCALE_ZIGBEE_LQI:
        return max(0, min(100, round(value / 255 * 100)))
    if scale == SCALE_THREAD_LQ:
        return max(0, min(100, round(value / 3 * 100)))
    if scale == SCALE_RSSI:
        # -40 dBm or better is excellent, -95 dBm is barely usable.
        return max(0, min(100, round((value + 95) / 55 * 100)))
    return None


def quality_level(score: int | None) -> str:
    """Classify a 0-100 score."""
    if score is None:
        return LEVEL_UNKNOWN
    if score >= 60:
        return LEVEL_GOOD
    if score >= 30:
        return LEVEL_FAIR
    return LEVEL_POOR


@dataclass
class Node:
    """A device or virtual element in the topology."""

    id: str
    name: str
    protocol: str
    role: str
    network: str | None = None
    technologies: list[str] = field(default_factory=list)
    available: bool | None = None
    virtual: bool = False
    device_id: str | None = None
    manufacturer: str | None = None
    model: str | None = None
    sw_version: str | None = None
    area_id: str | None = None
    area_name: str | None = None
    icon_hint: str | None = None
    lqi: int | None = None
    rssi: int | None = None
    last_seen: str | None = None
    parent: str | None = None
    depth: int = 0
    attrs: dict[str, Any] = field(default_factory=dict)

    def as_dict(self) -> dict[str, Any]:
        """Return a JSON serialisable dict."""
        return asdict(self)


@dataclass
class Link:
    """A connection between two nodes.

    ``metrics`` holds the raw values reported by each side, for example
    ``{"lqi_source": 120, "lqi_target": 98}`` where ``lqi_source`` is the
    quality of ``target`` as seen by ``source``.
    """

    source: str
    target: str
    kind: str
    scale: str | None = None
    metrics: dict[str, Any] = field(default_factory=dict)
    tree: bool = False

    @property
    def key(self) -> tuple[str, str]:
        """Return the undirected key of the link."""
        return (self.source, self.target) if self.source < self.target else (
            self.target,
            self.source,
        )

    @property
    def quality(self) -> int | None:
        """Return the best known quality score of the link (0-100)."""
        if self.scale is None:
            return None
        values = [
            v
            for k, v in self.metrics.items()
            if k.startswith(("lqi_", "lq_")) and isinstance(v, int)
        ]
        if self.scale == SCALE_RSSI:
            values = [
                v for k, v in self.metrics.items() if k.startswith("rssi") and isinstance(v, int)
            ]
        if not values:
            return None
        # A link is only as good as its weaker direction.
        return quality_score(min(values), self.scale)

    def as_dict(self) -> dict[str, Any]:
        """Return a JSON serialisable dict."""
        score = self.quality
        return {
            "id": f"{self.key[0]}|{self.key[1]}",
            "source": self.source,
            "target": self.target,
            "kind": self.kind,
            "tree": self.tree,
            "scale": self.scale,
            "quality": score,
            "level": quality_level(score),
            "metrics": self.metrics,
        }


class Topology:
    """Mutable container used while building a topology snapshot."""

    def __init__(self) -> None:
        """Initialise an empty topology."""
        self.nodes: dict[str, Node] = {}
        self.links: dict[tuple[str, str], Link] = {}
        self.networks: dict[str, dict[str, Any]] = {}
        self.sources: dict[str, dict[str, Any]] = {}
        # child id -> list of candidate parent ids reported by the radio layer
        self.parent_hints: dict[str, list[str]] = {}

    def add_node(self, node: Node) -> Node:
        """Add a node or merge it into an existing one."""
        existing = self.nodes.get(node.id)
        if existing is None:
            self.nodes[node.id] = node
            return node
        for key, value in node.__dict__.items():
            if key == "attrs":
                existing.attrs.update(value)
            elif key == "technologies":
                for tech in value:
                    if tech not in existing.technologies:
                        existing.technologies.append(tech)
            elif value is not None and getattr(existing, key) in (None, ROLE_UNKNOWN):
                setattr(existing, key, value)
        return existing

    def add_link(
        self,
        source: str,
        target: str,
        kind: str,
        scale: str | None = None,
        **metrics: Any,
    ) -> Link | None:
        """Add a link or merge metrics into an existing one.

        Metric names ending in ``_source``/``_target`` are interpreted relative
        to the arguments and flipped when the stored link runs the other way.
        """
        if source == target:
            return None
        key = (source, target) if source < target else (target, source)
        link = self.links.get(key)
        if link is None:
            link = Link(source=source, target=target, kind=kind, scale=scale)
            self.links[key] = link
        flipped = link.source != source
        for name, value in metrics.items():
            if value is not None:
                link.metrics[_flip(name) if flipped else name] = value
        # A parent/child relation is more specific than a generic mesh link.
        if kind == LINK_CHILD and link.kind != LINK_CHILD:
            link.kind = LINK_CHILD
            # Orient child links parent -> child.
            if flipped:
                link.source, link.target = link.target, link.source
                link.metrics = {
                    _flip(k): v for k, v in link.metrics.items()
                }
        if link.scale is None:
            link.scale = scale
        return link

    def hint_parent(self, child: str, parent: str) -> None:
        """Record that the radio layer reported ``parent`` as parent of ``child``."""
        if child == parent:
            return
        hints = self.parent_hints.setdefault(child, [])
        if parent not in hints:
            hints.append(parent)

    def link_between(self, a: str, b: str) -> Link | None:
        """Return the link between two nodes, if any."""
        return self.links.get((a, b) if a < b else (b, a))


def _flip(name: str) -> str:
    if name.endswith("_source"):
        return name[: -len("_source")] + "_target"
    if name.endswith("_target"):
        return name[: -len("_target")] + "_source"
    return name
