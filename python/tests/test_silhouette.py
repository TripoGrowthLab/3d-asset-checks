import csv
import io
import json
from pathlib import Path
import subprocess
import tempfile
import unittest

import numpy as np
import trimesh

from tripo_mesh_compare import _project, as_csv, compare

EXAMPLES = Path(__file__).resolve().parents[2] / "examples" / "printing"


class SilhouetteTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.source = self.root / "detailed.glb"
        self.candidate = self.root / "simple.glb"
        self.box = trimesh.creation.box(extents=[2., 3., 4.])
        self.box.subdivide().export(self.source)
        self.box.export(self.candidate)

    def trial(self, **kw):
        return compare(self.source, [self.candidate], min_silhouette_iou=.99, **kw)

    def test_same_surface_different_triangulation(self):
        row = self.trial(require_closed=True)["candidates"][0]
        self.assertTrue(row["passed"])
        self.assertEqual(row["silhouette_iou"], dict(xy=1., xz=1., yz=1.))

    def test_translation_changes_overlap_without_changing_area(self):
        self.box.apply_translation((.19, 0., 0.)).export(self.candidate)
        self.assertEqual(compare(self.source, [self.candidate])["choice"], self.candidate.name)
        result = self.trial()
        self.assertIsNone(result["choice"])
        row = result["candidates"][0]
        self.assertEqual(row["issues"], ["silhouette"])
        self.assertEqual(row["silhouette_iou"]["yz"], 1.)
        self.assertLess(row["silhouette_iou"]["xy"], .9)
        csvrow = next(csv.DictReader(io.StringIO(as_csv(result))))
        self.assertEqual(float(csvrow["iou_xz"]), row["silhouette_iou"]["xz"])

    def test_offset_not_clipped(self):
        self.box.apply_translation((4., 0., 0.)).export(self.candidate)
        result = self.trial()
        row = result["candidates"][0]
        self.assertEqual(row["silhouette_iou"], {})
        self.assertEqual(row["issues"], ["outside_reference_frame"])
        self.assertEqual(next(csv.DictReader(io.StringIO(as_csv(result))))["iou_xy"], "")

    def test_real_stl_at_multiple_grids(self):
        # At a coarse resolution the thin side profile can pass by a few pixels.
        for size in (512, 768):
            record = compare(EXAMPLES / "original.stl", [EXAMPLES / "reduced.stl"],
                             min_silhouette_iou=.99, resolution=size, require_closed=True)
            row = record["candidates"][0]
            self.assertIsNone(record["choice"])
            self.assertGreater(min(row["silhouette_iou"].values()), .97)
            self.assertEqual(row["issues"], ["open_or_inconsistent", "silhouette"])

    def test_bad_limits_and_no_silent_csv_change(self):
        for size in (0, 63, 4096, 128.5):
            with self.assertRaises(ValueError):
                self.trial(resolution=size)
        for x in (-.5, 1.1, float("nan")):
            with self.assertRaises(ValueError):
                compare(self.source, [self.candidate], min_silhouette_iou=x)
        before = compare(self.source, [self.candidate])
        self.assertNotIn("silhouette_iou", before["candidates"][0])
        self.assertNotIn("iou_xy", as_csv(before))

    def test_scanlines_match_point_in_triangle(self):
        rng = np.random.default_rng(45)
        size = 64
        yy, xx = np.mgrid[:size, :size]
        # Independent point-in-triangle computation on pixel centres.
        for _ in range(24):
            corners = rng.uniform(-1.0, size + 1., (3, 2))
            a, b, c = corners
            signs = [(q[0] - p[0]) * (yy - p[1]) - (q[1] - p[1]) * (xx - p[0])
                     for p, q in [(a, b), (b, c), (c, a)]]
            result = (np.max(signs, axis=0) < 0) | (np.min(signs, axis=0) > 0)
            for tri in [corners, corners[::-1]]:
                np.testing.assert_array_equal(_project(tri[None], size), result)

    def test_cli_switches(self):
        args = ["tripo-mesh-compare", str(self.source), str(self.candidate),
                "--min-silhouette-iou", ".99", "--resolution", "512"]
        data = json.loads(subprocess.check_output(args))
        self.assertEqual(data["limits"]["resolution"], 512)
        self.assertEqual(data["choice"], self.candidate.name)
        self.assertIn("iou_yz", subprocess.check_output(args + ["--csv"], text=True))
        self.assertEqual(subprocess.run(args + ["--resolution", "0"],
                                        capture_output=True).returncode, 2)


if __name__ == "__main__":
    unittest.main()
