"""Pruebas de marcadores de modelo sin datos de las cuentas."""
import json
from pathlib import Path
import runpy
import struct
import unittest

scan = runpy.run_path(str(Path(__file__).with_name("procedencia-glb.py")))["tripo"]
A = "00000000-1111-2222-3333-444444444444"
B = "11111111-2222-3333-4444-555555555555"


def glb(mesh=A, material=A, node=None):
    doc = {"meshes": [{"name": "tripo_mesh_" + mesh}],
           "materials": [{"name": "tripo_material_" + material}],
           "extras": {"description": "tripo_mesh_" + A}}
    if node:
        doc["nodes"] = [{"name": "tripo_node_" + node}]
    content = json.dumps(doc).encode()
    content += b" " * (-len(content) % 4)
    return struct.pack("<4sIII4s", b"glTF", 2, len(content) + 20, len(content), b"JSON") + content


class Modelos(unittest.TestCase):
    def test_par_y_trio(self):
        self.assertEqual(scan(glb()), ("meshes,materials", A))
        self.assertEqual(scan(glb(node=A)), ("meshes,materials,nodes", A))

    def test_nombres_parciales_y_fuentes_distintas(self):
        for data in [glb(mesh=""), glb(material=A + "x"), glb(material=B), glb(node=B), glb(mesh="sin id", material="")]:
            self.assertEqual(scan(data), ("", ""))

    def test_corrupcion(self):
        for data in (b"glTF", glb()[:-4], glb().replace(b"JSON", b"BIN ")):
            with self.assertRaises(ValueError):
                scan(data)


if __name__ == "__main__":
    unittest.main()
