"""Sustituye únicamente el dibujo de las dos pruebas de naves en la copia para tvOS."""
from pathlib import Path
import sys

carpeta = Path(sys.argv[1])
juegos = carpeta / 'fiesta-arcade-juegos.js'
fondos = carpeta / 'fiesta-arcade-paisajes.js'
arte = Path(__file__).with_suffix('.js').read_text()
s = juegos.read_text()
f = fondos.read_text()
inicio = 'function naves(A){'
marca = '  if(A.veta)return;'
if s.count(inicio) != 1 or f.count(marca) != 1 or 'R.fondoNaves' in s:
    raise SystemExit('Ha cambiado el exportador de arcade. Revisar las dos naves.')
a = s.index(inicio)
b = s.index('  A.pintar=g=>{', a)
c = s.index("\n}\njuego('cometa',", b)
if s[b:c].count('A.pintar') != 1 or not s[b:c].endswith('  };'):
    raise SystemExit('Revisar el cierre del pintor de naves.')
juegos.write_text(s[:a] + arte + '\n' + s[a:b] + '  A.pintar=g=>pintaNaves(g,A,estrella);' + s[c:])
fondos.write_text(f.replace(marca, "  if(id==='cometa'||id==='astros'){R.fondoNaves(g,A);return;}\n" + marca))
