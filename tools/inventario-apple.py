"""Audita los recursos del último commit local sin ejecutar JS ni leer medios."""
import argparse
import csv
import hashlib
import json
import os
import re
import sys
import subprocess
from collections import Counter
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPORT = ROOT / "docs/revision/pro-apple/inventario.md"
LICENSE = "Licencia citada"
PROCESS = "Proceso descrito"
CLUE = "Indicio"
OPEN = "Por acreditar"
MEDIA = re.compile(r"\.(?:webp|avif|png|jpe?g|gif|svg|glb|gltf|obj|fbx|mp3|aac|m4[av]|mp4|webm|mov|wav|ogg|opus|flac|woff2?|ttf|otf|wasm|tflite|usdz)$", re.I)
ART = {
    "img/arena": "Arena · retratos", "img/arena/expr": "Arena · expresiones",
    "img/arena3d": "Arena · modelos", "img/rpg/caras": "RPG · retratos",
    "img/fiesta/clips": "Fiesta · demostraciones", "img/fiesta": "Fiesta · decorado",
    "img/fiesta/pj": "Fiesta · retratos", "img/fiesta/pj-cut": "Fiesta · recortes",
    "img/fiesta/pj-busto": "Fiesta · bustos", "img/fiesta/equipos": "Fiesta · equipos",
    "img/fiesta/maps": "Fiesta · tableros", "img/fiesta/somen": "Fiesta · fideos",
    "img/fiesta/items": "Fiesta · objetos", "img": "Idiomas · mascotas",
    "img/inicio": "Inicio", "img/titulo": "Portada", "fonts": "Fuentes locales",
    "snd/premio-tanuki": "Voces · premio Tanuki", "snd/premio-v2": "Voces · premio v2",
    "snd/ronda-anunciador": "Voces · rondas", "snd/tienda-tanuki": "Voces · tienda",
}


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT, env={**os.environ, "GIT_NO_LAZY_FETCH": "1"})


@lru_cache(None)
def document(path):
    return git("show", "HEAD:" + path).decode() if path in tree else ""


@lru_cache(None)
def music_tracks():
    # La tabla abrevia los nombres en grupo. «rpg-hoshimura / bosque»
    # significa rpg-hoshimura.mp3 y rpg-bosque.mp3. Conservar prefijos j-rpg-.
    tracks = set()
    source = document("snd/musica/LEEME.md")
    if "Eleven Music" not in source:
        return tracks
    for line in source.splitlines():
        if not line.startswith("| "):
            continue
        field = line.split("|")[1].strip()
        if not field.endswith(".mp3"):
            continue
        names = [s.strip() for s in field[:-4].split("/")]
        prefix = next((p for p in ("j-rpg-", "rpg-") if names[0].startswith(p)), "")
        for name in names:
            tracks.add((name if name.startswith(prefix) else prefix + name) + ".mp3")
    return tracks


def candidates():
    for path in sorted(tree):
        if path.startswith(("docs/", "tools/")) or path.endswith((".md", "/LICENSE", "/LICENSE.txt")):
            continue
        if path.startswith(("img/", "snd/", "fonts/", "vendor/")) or MEDIA.search(path) or path == "speech-processor.js":
            yield path


FOLDER = "docs/revision/pro-apple/"
# Únicamente las revisiones cuyo texto menciona explícitamente la herramienta.
TRACE = {
    "4af39aeda50bda2919194aea7c01ad034c1409b1": "Arena · Tripo",
    "0db07354d5dc88befa2ef72c57862a257e7f16ad": "Fiesta · Tripo y animaciones Meshy",
    "10464cbba5ebafdb5bd64e5f5675b80e2b12a2ad": "Fiesta · Meshy",
}


@lru_cache(None)
def register(name):
    entries = {}
    for rec in csv.DictReader(document(FOLDER + name + ".tsv").splitlines(), delimiter="\t"):
        key = rec["ruta"]
        if key in entries:
            raise ValueError("Referencia duplicada en " + name + " para " + key)
        if key not in tree or tree[key][0] != rec["objeto"]:
            continue  # Nunca heredar la atribución de un recurso sustituido.
        if name == "lotes" and not re.fullmatch("[0-9a-f]{40}", rec["revision"]):
            raise ValueError("Revisión inválida para " + key)
        entries[key] = rec
    return entries


def classify(path):
    folder, _, name = path.rpartition("/")
    stem = Path(name).stem
    font = register("fuentes").get(path)
    if font:
        lic = font["licencia"]
        if lic in tree and tree[lic][0] == font["objeto_licencia"] and "SIL OPEN FONT LICENSE" in document(lic):
            return "Fuentes · SIL OFL 1.1", LICENSE, lic + " " + FOLDER + "fuentes.tsv"
    # La marca del material y de la malla coincide en el GLB de esta revisión.
    # No identifica la cuenta ni el origen de la animación.
    model = register("modelos").get(path)
    if model and model["campos"] in ("meshes,materials", "meshes,materials,nodes"):
        if folder == "img/arena3d":
            return "Arena · marca Tripo", CLUE, FOLDER + "modelos.tsv"
        if folder == "img/fiesta/pj3d":
            return "Fiesta · marca Tripo y posible animación Meshy", CLUE, FOLDER + "modelos.tsv " + FOLDER + "rastreo.md"
    trace = register("lotes").get(path)
    if trace:
        label = TRACE.get(trace["revision"])
        if label:
            return label, CLUE, FOLDER + "rastreo.md"
    if folder == "img/lugares":
        # Lee el identificador y la licencia. No exporta nombres de autores.
        for line in document("lugares.js").splitlines():
            label = re.search(r"CC BY(?:-SA)? \d\.\d", line)
            if label and f"photo: '{path}'" in line and "cr:" in line and "src:" in line:
                return "Postales · " + label[0], LICENSE, "lugares.js"
    if folder == "img/fiesta/anim":
        source = folder + "/LICENSE.txt"
        if any(line.startswith(path + ":") and "CC0 1.0" in line for line in document(source).splitlines()):
            return "Fiesta · Quaternius CC0 1.0", LICENSE, source
    if folder == "snd/musica":
        source = folder + "/LEEME.md"
        if name in music_tracks():
            return "Música · Eleven Music", PROCESS, source
        return "Música · fuera de la lista", OPEN, ""
    if re.fullmatch(r"snd/voces2(-es)?/[^/]+/[^/]+\.mp3", path):
        source = "tools/voces2/LEEME.md"
        if "voice-design" in document(source) and "speech-2.6" in document("tools/voces2/generar.py"):
            lang = "ES" if path.startswith("snd/voces2-es/") else "EN"
            return "Voces · MiniMax " + lang, PROCESS, source + " tools/voces2/generar.py"
    if folder == "img/rpg/vid" and f"| {name} |" in document(folder + "/LEEME.md"):
        return "RPG · historia", PROCESS, folder + "/LEEME.md"
    if folder == "img/rpg/cine" and "MMAudio" in document("rpg-cine.js"):
        return "RPG · poderes", CLUE, "rpg-cine.js"
    if folder == "img/fiesta/pj3d" or path == "img/fiesta/ciervo.glb":
        source = "fiesta-nara.js" if stem == "ciervo" else "fiesta-anim.js"
        if "Meshy" in document(source):
            return "Fiesta · modelos asociados a Meshy", CLUE, source
    if path in ("apple-touch-icon.png", "icon-v2-192.png", "icon-v2-512.png"):
        return "Iconos instalables", OPEN, ""
    if folder == "vendor/mediapipe" and "Apache License" in document(folder + "/LICENSE"):
        return "MediaPipe · " + ("modelo" if name.endswith(".tflite") else "motor"), CLUE, folder + "/LICENSE"
    if folder == "vendor" or path == "speech-processor.js":
        return "Dependencia · " + name, OPEN, ""
    if folder == "snd":
        return "Sonido · " + name, OPEN, ""
    if name.endswith(".json"):
        return "Datos gráficos · " + folder, OPEN, ""
    return ART.get(folder, "Otros · revisar ruta"), OPEN, ""


def inventory():
    for path in candidates():
        family, status, source = classify(path)
        oid, size = tree[path]
        yield dict(ruta=path, objeto=oid, bytes=size, familia=family, estado=status, evidencia=source.split(),
                   revision=register("lotes").get(path, {}).get("revision"))


def report(rows):
    counts = Counter(r["estado"] for r in rows)
    groups = Counter()
    sizes = Counter()
    for row in rows:
        key = row["estado"], row["familia"], " ".join(row["evidencia"])
        groups[key] += 1
        sizes[key] += row["bytes"]
    digest = hashlib.sha256(json.dumps(rows, sort_keys=True).encode()).hexdigest()
    total = sum(sizes.values())
    lines = ["# Inventario comercial de Kotodama", "",
             f"{len(rows)} rutas candidatas en {len(groups)} grupos. {total} bytes ({total / 2**20:.1f} MiB) en Git.",
             "El tamaño suma rutas, incluidas copias. No estima la descarga de la tienda ni la memoria en juego.",
             "", "[Criterios, límites y tareas para Apple](README.md)", "",
             "|Evidencia local|Rutas|", "|---|---:|"]
    for status in (LICENSE, PROCESS, CLUE, OPEN):
        lines.append(f"|{status}|{counts[status]}|")
    lines += ["", "|Familia|Rutas|MiB|Estado|Referencia en el repositorio|", "|---|---:|---:|---|---|"]
    for key in sorted(groups):
        status, family, source = key
        links = " · ".join(f"[{s}](../../../{s})" for s in source.split())
        lines.append(f"|{family}|{groups[key]}|{sizes[key] / 2**20:.3f}|{status}|{links or 'Pendiente'}|")
    matches = [r["revision"] for r in rows if r["revision"]]
    lines += ["", "## Trazabilidad", "",
              f"{len(matches)} archivos actuales coinciden por ruta y objeto con {len(set(matches))} revisiones históricas.",
              "Esto identifica un lote de trabajo, sin acreditar su licencia comercial.",
              "[Cómo comprobarlos](rastreo.md) · [Detalle por archivo](lotes.tsv)"]
    lines += ["", "Huella SHA-256 del inventario por ruta, objeto Git, tamaño y clasificación.", "", f"`{digest}`", ""]
    return "\n".join(lines)


def plan(rows):
    # Solo escribe en stdout. Las facturas y contratos se conservan fuera de Git.
    groups = Counter((r["familia"], r["estado"], r["revision"] or "") for r in rows)
    writer = csv.writer(sys.stdout, delimiter=";", lineterminator="\n")
    writer.writerow(["Familia", "Clasificación", "Revisión", "Rutas", "Proyecto o autor",
                     "Licencia y plan al crear", "Insumos", "Distribución comercial",
                     "Atribución", "Justificante privado", "Responsable", "Decisión"])
    for (family, status, rev), n in sorted(groups.items(), key=lambda pair: (-pair[1], pair[0])):
        link = "https://github.com/bregmar/Kotodama/commit/" + rev if rev else ""
        writer.writerow([family, status, link, n, "", "", "", "", "", "", "", "Pendiente"])


def sizes_from(path):
    """Tamaños opcionales para clones parciales. Git local sigue definiendo rutas y objetos."""
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, dict) or data.get("truncated") is not False or not isinstance(data.get("tree"), list):
        raise ValueError("El árbol de GitHub está incompleto.")
    sizes = {}
    for item in data["tree"]:
        if not isinstance(item, dict):
            raise ValueError("Entrada de árbol inválida.")
        if item.get("type") != "blob":
            continue
        name, oid, size = item.get("path"), item.get("sha"), item.get("size")
        if (not isinstance(name, str) or not isinstance(oid, str) or not re.fullmatch("[a-f0-9]{40}", oid)
                or type(size) is not int or size < 0 or name in sizes):
            raise ValueError("Entrada de tamaño inválida o duplicada.")
        sizes[name] = (oid, size)
    return sizes


def read_tree(with_sizes, sizes):
    entries = {}
    for record in git("ls-tree", "-rlz" if with_sizes else "-rz", "HEAD").split(b"\0"):
        if not record:
            continue
        meta, path = record.decode().split("\t", 1)
        _, kind, obj, *length = meta.split()
        if kind != "blob":
            continue
        size = int(length[0]) if length and length[0].isdecimal() else None
        if size is None and path in sizes and sizes[path][0] == obj:
            size = sizes[path][1]
        entries[path] = (obj, size)
    return entries


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--json", action="store_true", help="Lista todas las rutas y objetos Git.")
    mode.add_argument("--expediente", action="store_true", help="Plantilla CSV de revisión privada por lote.")
    mode.add_argument("--check", action="store_true", help="Falla si el inventario guardado difiere de HEAD.")
    mode.add_argument("--arena", action="store_true", help="Mapa de dependencias y lotes de Arena.")
    mode.add_argument("--arena-privado", type=Path, help="Crea un CSV de permisos de Arena fuera de Git.")
    mode.add_argument("--arena-revisar", type=Path, help="Comprueba cobertura y vigencia del CSV local.")
    parser.add_argument("--metadatos", type=Path, help="Árbol recursivo GitHub en JSON para clones parciales.")
    args = parser.parse_args()
    arena = args.arena or args.arena_privado or args.arena_revisar
    try:
        tree = read_tree(not (arena or args.expediente), sizes_from(args.metadatos) if args.metadatos else {})
        if arena:
            from derechos_arena import run
            run(tree, json.loads(document("img/arena3d/lista.json")), register("lotes"), args)
            sys.exit(0)
    except (ValueError, OSError, csv.Error) as error:
        parser.error(str(error))
    if not args.expediente and any(tree[p][1] is None for p in candidates()):
        parser.error("Faltan tamaños. Usa un clon completo o --metadatos con el árbol de GitHub de esta versión.")
    rows = list(inventory())
    if args.check:
        if not REPORT.exists() or REPORT.read_text(encoding="utf-8") != report(rows):
            raise SystemExit("El inventario ha cambiado. Revisa las diferencias y regenera inventario.md.")
        print(f"Inventario vigente para {len(rows)} rutas de HEAD. Queda la revisión de derechos.")
    elif args.expediente:
        plan(rows)
    elif args.json:
        print(json.dumps(rows, ensure_ascii=False, indent=2))
    else:
        print(report(rows), end="")
