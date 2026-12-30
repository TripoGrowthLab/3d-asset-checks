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


def measure(path: str | Path) -> dict:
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
    }


def compare(source, candidates, *, max_area_pct=3., max_extent_pct=1.5,
            triangle_limit=None, require_closed=False):
    if not all(math.isfinite(t) and t >= 0 for t in (max_area_pct, max_extent_pct)):
        raise ValueError("Tolerances must be finite and non-negative")
    if triangle_limit is not None and triangle_limit <= 0:
        raise ValueError("Expected a positive triangle limit")
    candidates = [Path(p) for p in candidates]
    names = [Path(source).name] + [p.name for p in candidates]
    if len(names) < 2 or len(names) != len(set(names)):
        raise ValueError("Give a source and candidates with distinct filenames")
    ref = measure(source)
    original = np.asarray(ref["extents"])
    results = []
    for file in candidates:
        row = measure(file)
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
        row.update(area_delta_pct=round(area_delta, 5), bounds_delta_pct=round(extent_error, 5),
                   reduction_pct=round(100 * (1 - row["triangles"] / ref["triangles"]), 5),
                   issues=issues, passed=not issues)
        results.append(row)
    results.sort(key=lambda row: (row["triangles"], row["file"]))
    return {
        "source": ref, "candidates": results,
        "limits": {"max_area_pct": max_area_pct, "max_extent_pct": max_extent_pct,
                   "triangle_limit": triangle_limit, "require_closed": require_closed},
        "choice": next((row["file"] for row in results if row["passed"]), None),
    }


def as_csv(result):
    fields = ["file", "triangles", "reduction_pct", "area_delta_pct", "bounds_delta_pct",
              "watertight", "consistent_winding", "passed", "issues"]
    buf = StringIO()
    writer = csv.DictWriter(buf, fieldnames=fields, extrasaction="ignore")
    writer.writeheader()
    for row in result["candidates"]:
        name = row["file"]
        if name.lstrip().startswith(("=", "-", "+", "@")) or name[:1] in ("\t", "\r", "\n"):
            name = "'" + name
        writer.writerow({**row, "file": name, "issues": " ".join(row["issues"])})
    return buf.getvalue()


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("source", type=Path)
    p.add_argument("candidates", nargs="+", type=Path)
    p.add_argument("--max-area-pct", type=float, default=3.)
    p.add_argument("--max-extent-pct", type=float, default=1.5)
    p.add_argument("--triangle-limit", type=int)
    p.add_argument("--require-closed", action="store_true")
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
