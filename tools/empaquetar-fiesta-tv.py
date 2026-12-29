"""Arma el proyecto descargable sin dependencias ni archivos locales de Xcode."""
import argparse
from pathlib import Path
import plistlib
import re
import xml.etree.ElementTree as ET
import zipfile

ROOT = Path(__file__).resolve().parents[1]
TV = ROOT / "apple/TV"
PROYECTO = TV / "Fiesta.xcodeproj"
SALIDA = ROOT / "docs/revision/fiesta-appletv468/Kotodama-Fiesta-Japon.zip"


def archivos():
    pbx = PROYECTO / "project.pbxproj"
    esquema = PROYECTO / "xcshareddata/xcschemes/Fiesta.xcscheme"
    leeme = TV / "INSTALAR.md"
    texto = pbx.read_text()
    ident = ET.parse(esquema).find(".//BuildableReference").get("BlueprintIdentifier")
    assert ident + " = { isa = PBXNativeTarget;" in texto
    for nombre in ("Info.plist", "PrivacyInfo.xcprivacy"):
        plistlib.loads((TV / nombre).read_bytes())
    fuentes = [pbx, esquema, leeme]
    for fila in texto.splitlines():
        if "isa = PBXFileReference" not in fila or "sourceTree = BUILT_PRODUCTS_DIR" in fila:
            continue
        nombre = re.search(r'path = "([^"]+)"', fila)[1]
        ruta = (TV / nombre).resolve()
        assert ruta.is_file() and (TV in ruta.parents or
            (ruta.parent == ROOT and re.fullmatch(r"fiesta-[a-z-]+\.js", ruta.name))), nombre
        fuentes.append(ruta)
    assert len({p for p in fuentes if p.suffix == ".js"}) == 10
    assert len({p for p in fuentes if p.suffix == ".swift"}) == 3
    return {("Kotodama-Fiesta-Japon/" + p.relative_to(ROOT).as_posix()): p.read_bytes() for p in fuentes}


def principal():
    parser = argparse.ArgumentParser()
    parser.add_argument("--comprobar", action="store_true")
    args = parser.parse_args()
    datos = archivos()
    if not args.comprobar:
        SALIDA.parent.mkdir(exist_ok=True, parents=True)
        with zipfile.ZipFile(SALIDA, "w") as paquete:
            for nombre, fuente in sorted(datos.items()):
                entrada = zipfile.ZipInfo(nombre, date_time=(2026, 12, 29, 0, 0, 0))
                entrada.external_attr = 0o100644 << 16
                paquete.writestr(entrada, fuente, compress_type=zipfile.ZIP_DEFLATED)
    with zipfile.ZipFile(SALIDA) as paquete:
        assert paquete.testzip() is None
        assert sorted(paquete.namelist()) == sorted(datos)
        for nombre, fuente in datos.items():
            assert paquete.read(nombre) == fuente, nombre
    print(f"{len(datos)} archivos comprobados, {SALIDA.stat().st_size} bytes")


if __name__ == "__main__":
    principal()
