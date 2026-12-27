"""Comprueba indicios en GLB de HEAD. No descarga medios, no valida licencias."""
import argparse
import csv
import json
import os
from pathlib import Path
import re
import struct
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
REPORT = ROOT / "docs/revision/pro-apple/modelos.tsv"
ID = r"([0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12})"
FIELDS = (("meshes", "mesh"), ("materials", "material"), ("nodes", "node"))


def tripo(data):
    if len(data) < 20:
        raise ValueError("GLB incompleto")
    magic, version, total, n, kind = struct.unpack_from("<4sIII4s", data)
    if magic != b"glTF" or version != 2 or total != len(data) or kind != b"JSON" or n % 4 or n > total - 20:
        raise ValueError("Cabecera o bloque JSON de GLB inválido")
    doc = json.loads(data[20:20+n])
    # Un solo nombre, texto libre, nombres parciales o varios orígenes
    # mezclados no son suficientes para enlazar un archivo a un recurso.
    ids = set()
    fields = []
    for group, prefix in FIELDS:
        matches = {m[1] for entry in doc.get(group, [])
                   if (m := re.fullmatch("tripo_" + prefix + "_" + ID, entry.get("name", "")))}
        if matches:
            fields.append(group)
            ids.update(matches)
    if len(ids) == 1 and "meshes" in fields and "materials" in fields:
        return ",".join(fields), ids.pop()
    return "", ""


def scan():
    env = {**os.environ, "GIT_NO_LAZY_FETCH": "1"}
    def git(*args):
        return subprocess.check_output(["git", *args], env=env, cwd=ROOT)
    for line in git("ls-tree", "-rz", "HEAD", "img").split(b"\0"):
        if not line.endswith(b".glb"):
            continue
        meta, path = line.decode().split("\t", 1)
        oid = meta.split()[2]
        try:
            fields, ref = tripo(git("cat-file", "blob", oid))
        except (ValueError, subprocess.CalledProcessError) as exc:
            raise SystemExit(f"Revisa el objeto local de {path}. No se generó el informe.") from exc
        yield path, oid, fields, ref


HEADER = ["Ruta", "Objeto Git", "Campos coincidentes", "Referencia interna para cotejar",
                             "Proyecto confirmado", "Autor o cuenta", "Fecha de generación", "Plan vigente al crear",
                             "Permiso de los insumos", "Permiso comercial del modelo", "Permiso de la animación",
                             "Atribución requerida", "Prueba privada", "Decisión"]


def review(rows, sheet):
    """Solo comprueba integridad del expediente. Nunca interpreta contratos."""
    expected = {r[0]: list(r) for r in rows}
    seen = set()
    pending = 0
    if next(sheet, []) != HEADER:
        raise ValueError("Cabecera distinta de la hoja de modelos")
    for line, values in enumerate(sheet, 2):
        if len(values) != len(HEADER):
            raise ValueError(f"Cantidad de campos incorrecta en la fila {line}")
        path = values[0]
        if path in seen or values[:4] != expected.get(path):
            raise ValueError(f"Fila duplicada, alterada o desactualizada en la fila {line}")
        seen.add(path)
        if values[-1].strip() != "Revisado" or not all(v.strip() for v in values[4:-1]):
            pending += 1
    return pending + len(expected) - len(seen)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--check", action="store_true", help="Compara el TSV público con los archivos de HEAD.")
    mode.add_argument("--privado", type=Path, help="Crea una hoja privada fuera del repositorio sin sobrescribir.")
    mode.add_argument("--revisar", type=Path, help="Cuenta filas incompletas o desactualizadas sin imprimir información privada.")
    opts = parser.parse_args()
    rows = list(scan())
    matches = [row for row in rows if row[2]]
    if opts.revisar:
        try:
            with opts.revisar.open(encoding="utf-8-sig", newline="") as src:
                pending = review(rows, csv.reader(src, delimiter=";", strict=True))
        except (OSError, UnicodeError, csv.Error):
            parser.error("No se pudo leer el archivo privado como CSV UTF-8.")
        except ValueError as exc:
            parser.error(str(exc))
        if pending:
            raise SystemExit(f"Quedan {pending} de {len(rows)} modelos pendientes de documentar.")
        print("Expediente completo en forma. Falta verificar la validez de los permisos.")
        return
    if opts.privado:
        path = opts.privado.resolve()
        if ROOT == path or ROOT in path.parents:
            parser.error("Elige una ruta privada fuera del repositorio.")
        # Impedir que otro árbol de trabajo reciba el expediente por accidente.
        if subprocess.run(["git", "rev-parse", "--git-dir"], cwd=path.parent,
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL).returncode == 0:
            parser.error("No guardes referencias ni contratos en un repositorio.")
        with path.open("x", encoding="utf-8-sig", newline="", opener=lambda p, flags: os.open(p, flags, 0o600)) as f:
            writer = csv.writer(f, delimiter=";")
            writer.writerow(HEADER)
            for row in rows:
                writer.writerow([("'" + cell if cell.startswith(("=", "+", "-", "@")) else "") + cell for cell in row]
                                + [""] * 9 + ["Pendiente"])
        return
    # El informe público omite tanto las referencias internas como los datos de cuenta.
    report = "ruta\tobjeto\tcampos\n" + "".join(f"{p}\t{oid}\t{fields}\n" for p, oid, fields, _ in matches)
    if opts.check:
        if REPORT.read_text(encoding="utf-8") != report:
            raise SystemExit("Hay diferencias en los modelos. Revisa las marcas y regenera modelos.tsv.")
        print(f"{len(rows)} GLB leídos. {len(matches)} con marcas coincidentes de Tripo. Pendiente validar derechos.")
    else:
        sys.stdout.write(report)


if __name__ == "__main__":
    main()
