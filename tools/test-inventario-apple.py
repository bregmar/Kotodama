"""Regresión del inventario con un repositorio temporal de datos ficticios."""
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


if __name__ == "__main__":
    unittest.main()
