"""Cruce de modelos, imágenes y revisiones. Solo se leen identificadores de Git."""
import csv
import hashlib
import os
import re
import subprocess
from collections import defaultdict
from pathlib import Path

GESTOS = ("atk", "hurt", "joy", "tired")
HEADER = ["Familia", "Revisión", "Archivos", "Identificador del conjunto", "Autor o proveedor",
          "Plan y fecha", "Permiso de insumos", "Distribución comercial", "Atribución",
          "Referencia privada", "Responsable", "Decisión"]


def group(tree, ids, references):
    if (not isinstance(ids, list) or not ids or
            any(not isinstance(i, str) or not re.fullmatch("[a-z][a-z0-9]*[0-9]", i) for i in ids)
            or len(set(ids)) != len(ids)):
        raise ValueError("Lista de formas vacía, repetida o inválida.")
    batches, needs, missing = defaultdict(list), defaultdict(set), []
    remaining = {p for p in tree if p.startswith(("img/arena/", "img/arena3d/"))
                 and not p.endswith(".json")}

    def link(name, family, path):
        if path not in remaining:
            raise ValueError("Falta un archivo o se repite en el catálogo de Arena.")
        remaining.remove(path)
        rev = references.get(path, {}).get("revision", "Sin rastrear")
        key = family, rev
        needs[name].add(key)
        batches[key].append((path, tree[path][0]))

    for name in sorted(ids):
        link(name, "Modelo", f"img/arena3d/{name}.glb")
        link(name, "Retrato", f"img/arena/{name}.webp")
        for gesture in GESTOS:
            file = f"img/arena/expr/{name}_{gesture}.webp"
            if file in tree:
                link(name, "Expresión", file)
            else:
                missing.append((name, gesture))
    for path in sorted(remaining):
        if not re.fullmatch(r"img/arena/bg-[a-z0-9-]+\.webp", path):
            raise ValueError("Hay recursos de Arena sin clasificar. Revisa el catálogo antes de continuar.")
        link(Path(path).stem, "Fondo", path)
    rows = {}
    for key, files in sorted(batches.items()):
        data = "".join(path + "\t" + obj + "\n" for path, obj in sorted(files))
        rows[key] = [*key, str(len(files)), "git-" + hashlib.sha256(data.encode()).hexdigest()]
    return rows, needs, missing


def create(path, rows):
    path = path.resolve()
    root = Path(__file__).resolve().parents[1]
    if root in path.parents or not path.parent.is_dir() or subprocess.run(
            ["git", "rev-parse", "--git-dir"], cwd=path.parent, capture_output=True).returncode == 0:
        raise ValueError("Usa una carpeta privada existente fuera de Git.")
    with open(path, "x", encoding="utf-8-sig", newline="", opener=lambda p, f: os.open(p, f, 0o600)) as file:
        writer = csv.writer(file, delimiter=";")
        writer.writerow(HEADER)
        for row in rows.values():
            writer.writerow(row + [""] * 7 + ["Pendiente"])


def review(file, rows):
    reader = csv.reader(file, delimiter=";", strict=True)
    unseen, complete = set(rows), set()
    if next(reader, None) != HEADER:
        raise ValueError("Cabecera de permisos de Arena inválida.")
    for line in reader:
        key = tuple(line[:2])
        if len(line) != len(HEADER) or key not in unseen or rows[key] != line[:4]:
            raise ValueError("Hay lotes modificados, repetidos o ajenos a la revisión actual.")
        unseen.remove(key)
        if line[-1] == "Documentado":
            if not all(value.strip() for value in line[4:-1]) or key[1] == "Sin rastrear":
                raise ValueError("Faltan campos o procedencia en un lote marcado como documentado.")
            complete.add(key)
        elif line[-1] not in ("Pendiente", "Excluir"):
            raise ValueError("Decisión desconocida en la hoja de Arena.")
    if unseen:
        raise ValueError("Faltan lotes en la hoja de Arena.")
    return complete


def run(tree, ids, references, args):
    rows, needs, missing = group(tree, ids, references)
    if args.arena_privado:
        create(args.arena_privado, rows)
        return
    if args.arena_revisar:
        try:
            with args.arena_revisar.open(encoding="utf-8-sig", newline="") as file:
                done = review(file, rows)
        except (UnicodeError, csv.Error, OSError):
            raise ValueError("No se pudo leer el CSV privado de Arena.") from None
        pending = {name for name, deps in needs.items() if not deps <= done}
        print(f"{len(done)}/{len(rows)} lotes con campos completos. "
              f"Pendientes en archivos de {len(pending.intersection(ids))} formas y "
              f"{len(pending.difference(ids))} fondos. Gestos sin WebP que revisar aparte: {len(missing)}.")
        print("La cobertura de campos no certifica licencias ni incluye el arte dibujado en código.")
        if pending:
            raise SystemExit(1)
        return
    print("# Arena · Procedencia por forma y fondo\n")
    print(f"{len(ids)} formas y {len(needs)-len(ids)} fondos agrupan {sum(int(r[2]) for r in rows.values())} "
          f"archivos en {len(rows)} lotes. Cada lote distingue la familia del recurso y una revisión "
          "en la que coincide su objeto Git. Los permisos se comprueban por separado.\n")
    print("## Lotes a revisar\n\n|Familia|Revisión de referencia|Archivos|\n|---|---|---:|")
    for (family, rev), row in rows.items():
        url = rev if rev == "Sin rastrear" else f"[{rev[:8]}](https://github.com/bregmar/Kotodama/commit/{rev})"
        print(f"|{family}|{url}|{row[2]}|")
    print("\n## Dependencias\n\nLas columnas muestran las revisiones abreviadas. "
          "Una forma puede necesitar justificantes de varios lotes de expresiones.\n")
    print("|Forma o fondo|Modelo|Retrato|Expresiones|Fondo|\n|---|---|---|---|---|")
    for name, deps in needs.items():
        print("|" + name + "|" + "|".join(", ".join(sorted(r[:8] if r != "Sin rastrear" else r
              for f, r in deps if f == family)) or "–" for family in ("Modelo", "Retrato", "Expresión", "Fondo")) + "|")
    print("\n## Gestos sin WebP\n\nRevisar por separado el arte implementado en código.\n")
    for name, gesture in missing:
        print(f"- {name} · {gesture}")
