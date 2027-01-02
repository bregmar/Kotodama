"""Boca precalculada de las voces de la tele (snd/voces5 y snd/voces5-es).
Usa la misma medida de articulacion.py sobre el audio final. Solo al cambiar el banco:
    python3 apple/FiestaNativa/Exportar/diccion5.py
"""
from pathlib import Path
import hashlib, json
from articulacion import guia, raiz, aqui
guias = {}
for lang, carpeta in [('en', 'voces5'), ('es', 'voces5-es')]:
    base = raiz / 'snd' / carpeta
    for f in sorted(base.glob('*/*.mp3')):
        id = lang + '/' + str(f.relative_to(base).with_suffix(''))
        guias[id] = [hashlib.sha256(f.read_bytes()).hexdigest()[:16]] + guia(f)
for k in guias: assert ('en' if k[:2] == 'es' else 'es') + k[2:] in guias, k
(aqui / 'diccion5.json').write_text('{\n' + ',\n'.join(json.dumps(k) + ':' + json.dumps(v, separators=(',', ':')) for k, v in guias.items()) + '\n}\n')
print(len(guias), 'grabaciones', sum(len(v[-1]) // 2 for v in guias.values()), 'poses')
