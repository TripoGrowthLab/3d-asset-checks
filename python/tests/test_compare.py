import json
from pathlib import Path
import subprocess
import tempfile
import unittest
import numpy as np
import trimesh
from tripo_mesh_compare import compare, measure, as_csv

EXAMPLES = Path(__file__).resolve().parents[2] / "examples" / "printing"


class CompareTest(unittest.TestCase):
    def test_source_and_candidate(self):
        result = compare(EXAMPLES / "original.stl", [EXAMPLES / "reduced.stl"])
        self.assertEqual(result["source"]["triangles"], 31234)
        self.assertEqual(result["choice"], "reduced.stl")
        self.assertEqual(result["candidates"][0]["triangles"], 4590)
        self.assertFalse(result["candidates"][0]["watertight"])
        self.assertIn("reduced.stl", as_csv(result))

    def test_hard_filters(self):
        for rules in ({"triangle_limit": 1000}, {"require_closed": True}, {"max_area_pct": 0}):
            result = compare(EXAMPLES / "original.stl", [EXAMPLES / "reduced.stl"], **rules)
            self.assertIsNone(result["choice"])

    def test_handles_instancing_in_glb(self):
        with tempfile.TemporaryDirectory() as workspace:
            path = Path(workspace) / "boxes.glb"
            scene = trimesh.Scene()
            scene.add_geometry(trimesh.creation.box(), geom_name="left")
            scene.add_geometry(trimesh.creation.box(), geom_name="right",
                               transform=trimesh.transformations.translation_matrix([3, 0, 0]))
            path.write_bytes(scene.export(file_type="glb"))
            model = measure(path)
            self.assertEqual(model["triangles"], 24)
            np.testing.assert_allclose(model["extents"], [4, 1, 1])

    def test_malformed_and_duplicate_names(self):
        with self.assertRaises(ValueError):
            compare(EXAMPLES / "original.stl", [EXAMPLES / "original.stl"])
        with self.assertRaises(ValueError):
            compare(EXAMPLES / "original.stl", [EXAMPLES / "reduced.stl"], max_area_pct=float("nan"))
        with self.assertRaises(ValueError):
            measure(EXAMPLES / "wrong.obj")

    def test_cli_outcomes(self):
        args = ["tripo-mesh-compare", EXAMPLES / "original.stl", EXAMPLES / "reduced.stl"]
        result = subprocess.run(args, capture_output=True, check=True)
        self.assertEqual(json.loads(result.stdout)["choice"], "reduced.stl")
        self.assertEqual(subprocess.run(args + ["--require-closed"], capture_output=True).returncode, 1)
        self.assertEqual(subprocess.run(args + ["--max-area-pct", "-2"], capture_output=True).returncode, 2)


if __name__ == "__main__":
    unittest.main()
