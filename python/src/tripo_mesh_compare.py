"""Compare static meshes in a common coordinate system. No cloud requests."""
from __future__ import annotations

import argparse
import csv
from io import BytesIO, StringIO
import json
import math
from pathlib import Path
import struct
import sys
import numpy as np
import trimesh


def _guard_glb(raw: bytes) -> None:
    if len(raw) < 20 or raw[:4] != b"glTF" or raw[16:20] != b"JSON":
        raise ValueError("Expected a binary glTF 2.0 model")
    version, length, size = struct.unpack_from("<III", raw, 4)
    if version != 2 or len(raw) != length or not 0 < size <= min(16 << 20, length - 20):
        raise ValueError("Invalid GLB header or JSON size")
    doc = json.loads(raw[20:20+size])
    entries = doc.get("buffers", []) + doc.get("images", [])
    if any("uri" in item for item in entries):
        raise ValueError("Use a GLB with embedded buffer views only")
    if any(ext in doc.get("extensionsUsed", []) for ext in (
        "EXT_meshopt_compression", "KHR_meshopt_compression", "KHR_draco_mesh_compression"
    )):
        raise ValueError("Decompress the GLB before comparing its geometry")
    if doc.get("animations") or doc.get("skins"):
        raise ValueError("Export a static pose first")


def _load_mesh(path: str | Path):
    """Count instantiated triangles, applying static scene node transforms."""
    path = Path(path)
    kind = path.suffix.lower().lstrip(".")
    if kind not in ("glb", "stl"):
        raise ValueError("Supply an STL or an uncompressed GLB")
    if not path.is_file() or not 0 < path.stat().st_size <= (128 << 20):
        raise ValueError("Expected a nonempty local file under 128 MiB")
    raw = path.read_bytes()
    options = {}
    if kind == "glb":
        _guard_glb(raw)
        options["skip_materials"] = True
    scene = trimesh.load_scene(BytesIO(raw), file_type=kind, allow_remote=False,
                               process=False, **options)
    mesh = scene.to_geometry()
    if not isinstance(mesh, trimesh.Trimesh) or mesh.is_empty:
        raise ValueError("Expected a scene with triangle meshes")
    if not np.isfinite(mesh.vertices).all() or not np.isfinite(mesh.area) or mesh.area <= 0:
        raise ValueError("Invalid vertex or surface area")
    # Exact position weld for topology, independent of UV seams and normals.
    used = mesh.vertices[mesh.faces]
    vertices, indices = np.unique(used.reshape(-1, 3), axis=0, return_inverse=True)
    geometry = trimesh.Trimesh(vertices=vertices, faces=indices.reshape(-1, 3), process=False)
    return {
        "file": path.name, "triangles": len(geometry.faces), "area": float(geometry.area),
        "extents": geometry.extents.tolist(), "watertight": bool(geometry.is_watertight),
        "consistent_winding": bool(geometry.is_winding_consistent),
    }, geometry


def measure(path: str | Path) -> dict:
    """Measure a local static mesh without retaining the geometry."""
    return _load_mesh(path)[0]


def _project(points, size):
    """Scan-convert projected triangles at pixel centres. No culling or depth test."""
    diff = np.zeros((size, size + 1), dtype=np.int64)
    for begin in range(0, len(points), 2048):
        tri = points[begin:begin + 2048]
        idx = np.argsort(tri[:, :, 1], axis=1, kind="stable")
        ordered = np.take_along_axis(tri, idx[:, :, None], axis=1)
        bottom, middle, top = ordered.transpose(1, 0, 2)
        lo = np.ceil(bottom[:, 1]).astype(np.int64).clip(0, size)
        hi = np.ceil(top[:, 1]).astype(np.int64).clip(0, size)
        count = hi - lo
        end = np.cumsum(count)
        if end[-1] == 0:
            continue
        face = np.repeat(np.arange(len(tri)), count)
        y = np.arange(end[-1]) - (end - count)[face] + lo[face]
        low, mid, high = bottom[face], middle[face], top[face]

        def intersect(a, b):
            # Half-open vertical intervals exclude horizontal edges.
            return a[:, 0] + (b[:, 0] - a[:, 0]) * (
                (y - a[:, 1]) / (b[:, 1] - a[:, 1])
            )

        upper = (y >= mid[:, 1])[:, None]
        x1 = intersect(low, high)
        x2 = intersect(np.where(upper, mid, low), np.where(upper, high, mid))
        x1 = np.ceil(x1).astype(np.int64).clip(0, size)
        x2 = np.ceil(x2).astype(np.int64).clip(0, size)
        np.add.at(diff, (y, np.minimum(x1, x2)), 1)
        np.add.at(diff, (y, np.maximum(x1, x2)), -1)
    return np.cumsum(diff[:, :-1], axis=1) > 0


def _silhouettes(mesh, frame, size):
    """Axes follow the input file. Both models share one padded reference frame."""
    centre, span = frame
    coords = (mesh.vertices - centre) / span
    if not np.isfinite(coords).all():
        raise ValueError("Invalid normalized positions")
    if np.abs(coords).max() > .5:
        return None  # Never credit a candidate clipped to the source frame.
    samples = (coords + .5) * size - .5
    masks = {}
    for view, axes in (("xy", [0, 1]), ("xz", [0, 2]), ("yz", [1, 2])):
        points = samples[:, axes]
        masks[view] = _project(points[mesh.faces], size)
    return masks


def _shape_check(reference, candidate, minimum):
    if candidate is None:
        return {}, ["outside_reference_frame"]
    scores = {}
    for key, mask in reference.items():
        union = np.count_nonzero(mask | candidate[key])
        scores[key] = np.count_nonzero(mask & candidate[key]) / union
    return scores, ["silhouette"] if min(scores.values()) < minimum else []


def compare(source, candidates, *, max_area_pct=3., max_extent_pct=1.5,
            triangle_limit=None, require_closed=False,
            min_silhouette_iou=None, resolution=512):
    if not all(math.isfinite(t) and t >= 0 for t in (max_area_pct, max_extent_pct)):
        raise ValueError("Tolerances must be finite and non-negative")
    if triangle_limit is not None and triangle_limit <= 0:
        raise ValueError("Expected a positive triangle limit")
    candidates = [Path(p) for p in candidates]
    names = [Path(source).name] + [p.name for p in candidates]
    if len(names) < 2 or len(names) != len(set(names)):
        raise ValueError("Give a source and candidates with distinct filenames")
    if min_silhouette_iou is not None and not 0 <= min_silhouette_iou <= 1:
        raise ValueError("Silhouette IoU must be between 0 and 1")
    if not isinstance(resolution, int) or not 64 <= resolution <= 1024:
        raise ValueError("Choose a resolution from 64 to 1024 pixels")
    ref, src = _load_mesh(source)
    limits = {"max_area_pct": max_area_pct, "max_extent_pct": max_extent_pct,
              "triangle_limit": triangle_limit, "require_closed": require_closed}
    if min_silhouette_iou is not None:
        limits.update(min_silhouette_iou=min_silhouette_iou, resolution=resolution)
        frame = (src.bounds.mean(axis=0), max(src.extents) * 1.16)
        reference = _silhouettes(src, frame, resolution)
        if reference is None or not all(view.any() for view in reference.values()):
            raise ValueError("Reference has an empty view. Raise resolution or use a solid mesh")
    del src
    original = np.asarray(ref["extents"])
    results = []
    for file in candidates:
        row, mesh = _load_mesh(file)
        area_delta = (row["area"] / ref["area"] - 1) * 100
        extent_error = float(np.max(np.abs(np.asarray(row["extents"]) - original))
                             / original.max() * 100)
        issues = []
        if row["triangles"] >= ref["triangles"]:
            issues.append("not_lighter")
        if triangle_limit is not None and row["triangles"] > triangle_limit:
            issues.append("over_budget")
        if abs(area_delta) > max_area_pct:
            issues.append("surface_area")
        if extent_error > max_extent_pct:
            issues.append("bounds")
        if require_closed and not (row["watertight"] and row["consistent_winding"]):
            issues.append("open_or_inconsistent")
        if min_silhouette_iou is not None:
            masks = _silhouettes(mesh, frame, resolution)
            row["silhouette_iou"], failures = _shape_check(
                reference, masks, min_silhouette_iou)
            issues.extend(failures)
        del mesh
        row.update(area_delta_pct=round(area_delta, 5), bounds_delta_pct=round(extent_error, 5),
                   reduction_pct=round(100 * (1 - row["triangles"] / ref["triangles"]), 5),
                   issues=issues, passed=not issues)
        results.append(row)
    results.sort(key=lambda row: (row["triangles"], row["file"]))
    return {
        "source": ref, "candidates": results,
        "limits": limits,
        "choice": next((row["file"] for row in results if row["passed"]), None),
    }


def as_csv(result):
    fields = ["file", "triangles", "reduction_pct", "area_delta_pct", "bounds_delta_pct",
              "watertight", "consistent_winding", "passed", "issues"]
    shape = "min_silhouette_iou" in result.get("limits", {})
    if shape:
        fields[4:4] = ["iou_xy", "iou_xz", "iou_yz"]
    buf = StringIO()
    writer = csv.DictWriter(buf, fieldnames=fields, extrasaction="ignore")
    writer.writeheader()
    for row in result["candidates"]:
        name = row["file"]
        if name.lstrip().startswith(("=", "-", "+", "@")) or name[:1] in ("\t", "\r", "\n"):
            name = "'" + name
        scores = {"iou_" + view: value for view, value in row.get("silhouette_iou", {}).items()}
        writer.writerow({**row, **scores, "file": name, "issues": " ".join(row["issues"])})
    return buf.getvalue()


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("source", type=Path)
    p.add_argument("candidates", nargs="+", type=Path)
    p.add_argument("--max-area-pct", type=float, default=3.)
    p.add_argument("--max-extent-pct", type=float, default=1.5)
    p.add_argument("--triangle-limit", type=int)
    p.add_argument("--require-closed", action="store_true")
    p.add_argument("--min-silhouette-iou", type=float,
                   help="Require this overlap fraction (0 to 1) on XY, XZ and YZ")
    p.add_argument("--resolution", type=int, default=512,
                   help="Grid width for silhouette checks, 64 to 1024 (default 512)")
    p.add_argument("--csv", action="store_true", help="Write candidate rows instead of JSON")
    args = vars(p.parse_args(argv))
    use_csv = args.pop("csv")
    try:
        result = compare(**args)
    except (OSError, ValueError, TypeError, IndexError, KeyError, AttributeError, RuntimeError) as e:
        print("Cannot compare:", e, file=sys.stderr)
        return 2
    sys.stdout.write(as_csv(result) if use_csv else json.dumps(result, indent=2) + "\n")
    return 0 if result["choice"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
