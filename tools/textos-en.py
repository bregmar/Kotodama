"""Une fiesta-japon-en.tsv (español, tabulador, inglés) con el motor de abajo y escribe fiesta-japon-en.js."""
import json
from pathlib import Path
R = Path(__file__).resolve().parents[1]
D = dict(l.split('\t', 1) for l in (R / 'fiesta-japon-en.tsv').read_text('utf8').splitlines() if '\t' in l)
M = (R / 'tools/textos-en-motor.js').read_text('utf8')
(R / 'fiesta-japon-en.js').write_text(M.replace('__DIC__', json.dumps(D, ensure_ascii=False, separators=(',', ':'))), 'utf8')
print(len(D), 'textos')
