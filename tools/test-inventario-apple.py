"""Regresión del inventario con un repositorio temporal de datos ficticios."""
import csv
import io
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


class Inventory(unittest.TestCase):
    def test_change_and_documentation(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)

            def git(*args):
                subprocess.run(["git", *args], cwd=root, check=True, capture_output=True)

            def commit():
                git("add", ".")
                git("-c", "user.name=Codex", "-c", "user.email=codex@users.noreply.github.com",
                    "commit", "-m", "Prueba local del inventario")

            def run(*args, check=True):
                return subprocess.run([sys.executable, "tools/inventario-apple.py", *args],
                                      cwd=root, check=check, text=True, capture_output=True)

            git("init")
            for folder in ("docs/revision/pro-apple", "tools", "snd/musica", "img/fiesta/anim"):
                (root / folder).mkdir(parents=True)
            shutil.copy(Path(__file__).with_name("inventario-apple.py"), root / "tools")
            (root / "docs/prueba.jpg").write_bytes(b"x")
            (root / "tools/prueba.mp3").write_bytes(b"x")
            (root / "img/fiesta/anim/LICENSE.txt").write_text("img/fiesta/anim/a.glb: CC0 1.0")
            (root / "img/fiesta/anim/a.glb").write_bytes(b"a")
            (root / "img/fiesta/anim/b.glb").write_bytes(b"b")
            doc = root / "snd/musica/LEEME.md"
            doc.write_text("Eleven Music\n| j-rpg-uno / dos .mp3 | Prueba |\n")
            audio = root / "snd/musica/j-rpg-dos.mp3"
            audio.write_bytes(b"a")
            commit()

            status = {r["ruta"]: r["estado"] for r in json.loads(run("--json").stdout)}
            self.assertEqual(status, {"img/fiesta/anim/a.glb": "Licencia citada",
                                      "img/fiesta/anim/b.glb": "Por acreditar",
                                      "snd/musica/j-rpg-dos.mp3": "Proceso descrito"})
            report = root / "docs/revision/pro-apple/inventario.md"
            report.write_text(run().stdout)
            run("--check")
            audio.write_bytes(b"b")
            run("--check")  # Solo HEAD
            commit()
            self.assertEqual(run("--check", check=False).returncode, 1)
            doc.write_text("Eleven Music\n| j-rpg-uno.mp3 | Prueba |\n")
            commit()
            self.assertNotIn("Proceso descrito", run("--json").stdout)

            docs = report.parent
            face = root / "img/rostro.webp"
            face.write_bytes(b"original")
            font = root / "fonts/demo.woff2"
            font.parent.mkdir()
            font.write_bytes(b"font")
            license = font.parent / "LICENSE.txt"
            license.write_text("SIL OPEN FONT LICENSE")

            def oid(file):
                return subprocess.check_output(["git", "hash-object", str(file)], cwd=root, text=True).strip()

            (docs / "fuentes.tsv").write_text(
                "ruta\tobjeto\tlicencia\tobjeto_licencia\n"
                f"fonts/demo.woff2\t{oid(font)}\tfonts/LICENSE.txt\t{oid(license)}\n")
            (docs / "lotes.tsv").write_text(
                f"ruta\tobjeto\trevision\nimg/rostro.webp\t{oid(face)}\t{'a'*40}\n")
            commit()

            def records():
                return {row["ruta"]: row for row in json.loads(run("--json").stdout)}

            rows = records()
            self.assertEqual(rows["img/rostro.webp"]["revision"], "a" * 40)
            self.assertEqual(rows["img/rostro.webp"]["estado"], "Por acreditar")
            self.assertEqual(rows["fonts/demo.woff2"]["estado"], "Licencia citada")
            sheet = csv.DictReader(io.StringIO(run("--expediente").stdout), delimiter=";")
            self.assertEqual(sum(int(row["Rutas"]) for row in sheet), len(rows))
            face.write_bytes(b"nueva")
            license.write_text("SIL OPEN FONT LICENSE revisada")
            commit()
            self.assertIsNone(records()["img/rostro.webp"]["revision"])
            self.assertEqual(records()["fonts/demo.woff2"]["estado"], "Por acreditar")


if __name__ == "__main__":
    unittest.main()
