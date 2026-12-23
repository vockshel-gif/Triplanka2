"""Merge the districts in geography.json into the five travel regions of the monthly map.

Run from the repository root after geography.json changes: python sources/regions.py
Needs shapely. Writes regions.json: one outline per region, plus the whole coast.
"""
import json
import re

from shapely.geometry import MultiPolygon, Polygon
from shapely.ops import unary_union

# Same order as the "regions" translations and the region index in map.ts.
REGIONS = [
    ["Galle", "Hambantota", "Matara", "Colombo", "Gampaha", "Kalutara", "Puttalam"],
    ["Ampara", "Batticaloa", "Trincomalee", "Monaragala"],
    ["Polonnaruwa", "Anuradhapura", "Kurunegala", "Matale"],
    ["Badulla", "Ratnapura", "Kandy", "Kegalle", "Nuwara Eliya"],
    ["Jaffna", "Kilinochchi", "Mannar", "Mullaitivu", "Vavuniya"],
]


def shape(path):
    area = Polygon()
    for ring in re.findall(r"M([^MZ]+)", path):
        points = [tuple(map(float, p.split(","))) for p in ring.split()]
        if len(points) > 3:
            # Even-odd fill: an inner ring is a hole.
            area = area.symmetric_difference(Polygon(points).buffer(0))
    return area


def parts(area):
    return list(area.geoms) if isinstance(area, MultiPolygon) else [area]


def path(area):
    out = ""
    for part in parts(area):
        if part.area < 5:
            continue
        for ring in [part.exterior, *(r for r in part.interiors if Polygon(r).area > 12)]:
            out += "M" + " ".join(f"{x:.1f},{y:.1f}" for x, y in ring.coords[:-1]) + "Z"
    return out


source = json.load(open("geography.json", encoding="utf-8"))
districts = {d["name"]: shape(d["path"]) for d in source["districts"]}
assert sorted(sum(REGIONS, [])) == sorted(districts)
# The small outward and inward buffer closes hairline gaps between neighbours.
merge = lambda areas: unary_union([a.buffer(0.6) for a in areas]).buffer(-0.6).simplify(0.45)
json.dump(
    {
        "coast": path(merge(districts.values())),
        "areas": [path(merge([districts[n] for n in names])) for names in REGIONS],
    },
    open("regions.json", "w", encoding="utf-8", newline="\n"),
)
