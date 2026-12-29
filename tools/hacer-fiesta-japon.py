"""Genera fiesta-japon.html (edición solo Fiesta) desde index.html. Con --comprobar avisa si quedó desactualizada."""
import re, sys
from pathlib import Path
R = Path(__file__).resolve().parents[1]
FUERA = re.compile(r'^(vendor/(?!three)|rpg|kana|gramatica|kanji|parchis|domino|chess|liar|academy|camino|content|talk|extra|world|app\.|lecciones|villano|logros|vitrina|invitar|consola|lugares|offline|mascots|arena-(simple|gamepad|lectura|panel|tiempo|poderes|escena)|arena\.js)')
def html():
    s = (R / 'index.html').read_text('utf8')
    s = re.sub(r'<script src="([^"]+)"></script>', lambda m: '' if FUERA.match(m[1]) else m[0], s)
    s = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: '' if re.match(r'(rpg|gramatica|kanji|camino|lecciones|logros|vitrina|invitar|arena-simple)', m[1]) else m[0], s)
    s = s.replace('<title>Kotodama</title>', '<title>Kotodama Fiesta Japón</title>').replace('content="Kotodama">', 'content="Fiesta Japón">')
    s = re.sub(r'<meta name="claude:search"[^>]*>\n', '', s)
    s = s.replace('manifest.json', 'fiesta-japon.webmanifest').replace('Cargando tu aventura…', 'Preparando la fiesta…')
    s = s.replace('</head>', '<link rel="stylesheet" href="fiesta-japon.css">\n</head>', 1)
    s = s.replace('<script src="guard.js">', '<script src="fiesta-japon-ini.js"></script>\n<script src="guard.js">', 1)
    s = s.replace('</body>', '<script src="fiesta-japon-en.js"></script>\n<script src="fiesta-japon.js"></script>\n</body>')
    s = re.sub(r'\n(<!--.*?-->)?\s*\n+', '\n', s)
    return s.replace('<head>', '<head>\n<!-- Generado por tools/hacer-fiesta-japon.py. No editar a mano. -->', 1)
if __name__ == '__main__':
    d = R / 'fiesta-japon.html'; t = html()
    if '--comprobar' in sys.argv:
        ok = d.exists() and d.read_text('utf8') == t
        print('al día' if ok else 'fiesta-japon.html está desactualizado'); sys.exit(not ok)
    d.write_text(t, 'utf8'); print(len(re.findall('<script src', t)), 'scripts')
