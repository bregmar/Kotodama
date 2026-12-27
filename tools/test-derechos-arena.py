"""Datos sintéticos. Nunca se leen hojas de permisos del proyecto."""
import csv
import io
import json
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from derechos_arena import HEADER, create, group, review


class Lotes(unittest.TestCase):
    def setUp(self):
        self.files = ["img/arena3d/sol0.glb", "img/arena/sol0.webp", "img/arena/expr/sol0_atk.webp",
                      "img/arena/expr/sol0_hurt.webp", "img/arena/bg-isla.webp"]
        self.tree = {path: (str(i)*40, None) for i, path in enumerate(self.files)}
        self.refs = {path: {"revision": ("b" if "hurt" in path else "a")*40} for path in self.files}
        self.rows, self.needs, self.missing = group(self.tree, ["sol0"], self.refs)
        self.lines = [row + ["dato"]*7 + ["Documentado"] for row in self.rows.values()]

    def read(self, lines, rows=None):
        buf = io.StringIO()
        csv.writer(buf, delimiter=";").writerows([HEADER] + lines)
        buf.seek(0)
        return review(buf, rows or self.rows)

    def test_independence(self):
        self.assertEqual(len(self.rows), 5)
        self.assertEqual(len(self.needs["sol0"]), 4)
        self.assertEqual(len(self.missing), 2)
        self.assertEqual(self.read(self.lines), set(self.rows))
        next(r for r in self.lines if r[1] == "b"*40)[-1] = "Excluir"
        done = self.read(self.lines)
        self.assertFalse(self.needs["sol0"] <= done)
        self.assertTrue(self.needs["bg-isla"] <= done)

    def test_catalogue(self):
        for ids in [[], ["sol0"]*2, ["=1"], ["sol1"]]:
            with self.assertRaises(ValueError):
                group(self.tree, ids, self.refs)
        self.tree["img/arena/otro.webp"] = ("c"*40, 1)
        with self.assertRaises(ValueError):
            group(self.tree, ["sol0"], self.refs)

    def test_stale_or_incomplete(self):
        self.tree[self.files[0]] = ("e"*40, 1)
        latest = group(self.tree, ["sol0"], self.refs)[0]
        with self.assertRaises(ValueError):
            self.read(self.lines, latest)
        for lines in [self.lines[:-1], self.lines*2, [r[:-1] for r in self.lines]]:
            with self.assertRaises(ValueError):
                self.read(lines)
        self.lines[0][4] = " "
        with self.assertRaises(ValueError):
            self.read(self.lines)

    def test_private(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "prueba.csv"
            create(path, self.rows)
            self.assertEqual(path.stat().st_mode & 0o077, 0)
            with path.open(encoding="utf-8-sig", newline="") as file:
                self.assertEqual(review(file, self.rows), set())
            with self.assertRaises(FileExistsError):
                create(path, self.rows)
        with self.assertRaises(ValueError):
            create(Path(__file__), self.rows)


class Parcial(unittest.TestCase):
    def test_metadata(self):
        mod = runpy.run_path(str(Path(__file__).with_name("inventario-apple.py")))
        item = dict(type="blob", path="img/uno", sha="e"*40, size=123)
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp)/"arbol.json"
            for info in (dict(tree=[item], truncated=True), dict(tree=[item]*2, truncated=False),
                         dict(tree=[dict(item, size=-1)], truncated=False)):
                path.write_text(json.dumps(info))
                with self.assertRaises(ValueError):
                    mod["sizes_from"](path)
            path.write_text(json.dumps(dict(tree=[item], truncated=False)))
            sizes = mod["sizes_from"](path)
        read = mod["read_tree"]
        for length, oid, value in [("BAD", "e", 123), ("BAD", "f", None), ("2", "e", 2)]:
            data = f"100644 blob {oid*40} {length}\timg/uno\0".encode()
            with patch.dict(read.__globals__, {"git": lambda *args: data}):
                self.assertEqual(read(True, sizes)["img/uno"][1], value)


if __name__ == "__main__":
    unittest.main()
