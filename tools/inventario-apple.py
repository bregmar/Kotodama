"""Audita los recursos del último commit local sin ejecutar JS ni leer medios."""
import argparse
import hashlib
import json
import os
import re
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


def classify(path):
    folder, _, name = path.rpartition("/")
    stem = Path(name).stem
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
        yield dict(ruta=path, objeto=oid, bytes=size, familia=family, estado=status, evidencia=source.split())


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
    lines += ["", "Huella SHA-256 del inventario por ruta, objeto Git, tamaño y clasificación.", "", f"`{digest}`", ""]
    return "\n".join(lines)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--json", action="store_true", help="Lista todas las rutas y objetos Git.")
    mode.add_argument("--check", action="store_true", help="Falla si el inventario guardado difiere de HEAD.")
    args = parser.parse_args()
    tree = {}
    for record in git("ls-tree", "-rlz", "HEAD").split(b"\0"):
        if record:
            meta, path = record.decode().split("\t", 1)
            _, kind, obj, length = meta.split()
            if kind == "blob":
                tree[path] = (obj, int(length))
    rows = list(inventory())
    if args.check:
        if not REPORT.exists() or REPORT.read_text(encoding="utf-8") != report(rows):
            raise SystemExit("El inventario ha cambiado. Revisa las diferencias y regenera inventario.md.")
        print(f"Inventario vigente para {len(rows)} rutas de HEAD. Queda la revisión de derechos.")
    elif args.json:
        print(json.dumps(rows, ensure_ascii=False, indent=2))
    else:
        print(report(rows), end="")
