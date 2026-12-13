import json
import tempfile
import unittest
from pathlib import Path

from preflight import audit, matrix, MISSIONS, TESTS


class AlphaPreflightTests(unittest.TestCase):
    def test_matrix(self):
        rows = list(matrix("fixture"))
        self.assertEqual(len(rows), 30)
        self.assertEqual(len({(r["mission"], r["country"], r["seed"]) for r in rows}), 30)
        self.assertTrue(all(r["prudence"] == "not_tested" for r in rows))

    def test_missing_profiles_are_gaps(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            p = root / "proto"
            p.mkdir()
            for name, content in (
                ("scenarios.json", {"scenarios": [{"id": m} for m in MISSIONS]}),
                ("world-data.json", {"prof": {"asw": {}}}),
                ("director-data.json", {"mis": {"asw": {}, "hc": {}}}),
            ):
                (p / name).write_text(json.dumps(content), encoding="utf-8")
            for name in ("build.py", "naval-alloc.test.js", *TESTS):
                (p / name).touch()
            checks = audit(root)
            self.assertEqual({c["id"] for c in checks if c["status"] == "gap"},
                             {"c4-national-profile", "hc-national-profile", "c4-director-profile"})


if __name__ == "__main__":
    unittest.main()
