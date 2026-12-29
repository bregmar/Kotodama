"""Convierte el volcado en un solo archivo para Metal: mallas unidas por material, color horneado en el vértice y animaciones en media precisión.
Uso: empacar.py carpeta_del_volcado salida.fnt"""
import json, math, struct, subprocess, sys, os, tempfile
from concurrent.futures import ThreadPoolExecutor
from array import array
ent, sal = sys.argv[1:3]; J = json.load(open(ent + '/tablero.json')); B = open(ent + '/tablero.bin', 'rb').read()
G, M, T, D = J['geos'], J['mats'], J['texs'], J['dib']
def F(r): a = array('f'); a.frombytes(B[r[0]:r[0] + r[1]]); return a
def U(r): a = array('I'); a.frombytes(B[r[0]:r[0] + r[1]]); return a
V = bytearray(); I = array('I'); Sk = bytearray(); X = bytearray(); An = bytearray(); nv = 0; cache = {}
caja = [1e9] * 3 + [-1e9] * 3
PV = struct.Struct('<3f4b2f4e4e')  # 40 bytes: posición, normal, uv, color+opacidad, emisión+aspereza
def clave(m, d): return (m['map'] if m['map'] >= 0 else m['emap'], int(m['at'] > 0), int(m['tr']), m['sd'], int(m['t'] == 'MeshBasicMaterial'), int(m['dw']), int(bool(d['cs'])), int(m['fog']))
def vertices(g, m, w, tinte_v):
    """Escribe los vértices de una geometría con el material horneado; w = matriz de mundo o None."""
    global nv
    n = g['n']; p = F(g['p']); no = F(g['no']) if 'no' in g else array('f', [0, 1, 0] * n); uv = F(g['uv']) if 'uv' in g else array('f', bytes(8 * n)); c = F(g['c']) if 'c' in g and tinte_v else None
    t = T[m['map'] if m['map'] >= 0 else m['emap']] if max(m['map'], m['emap']) >= 0 else None
    r = m['c']; e = [min(8, x * (m.get('ei') if m.get('ei') is not None else 1)) for x in (m['em'] or [0, 0, 0])]; e = [0, 0, 0] if m['map'] >= 0 and m['emap'] >= 0 else e; ro = m['ro'] if m.get('ro') is not None else 1; o = m['o']; ini = nv
    if w:
        a = w; s = [1 / max(1e-12, a[k] ** 2 + a[k + 1] ** 2 + a[k + 2] ** 2) for k in (0, 4, 8)]
    for i in range(n):
        x, y, z = p[i * 3], p[i * 3 + 1], p[i * 3 + 2]; q, h, l = no[i * 3], no[i * 3 + 1], no[i * 3 + 2]
        if w:
            x, y, z = a[0] * x + a[4] * y + a[8] * z + a[12], a[1] * x + a[5] * y + a[9] * z + a[13], a[2] * x + a[6] * y + a[10] * z + a[14]
            q, h, l = q * s[0], h * s[1], l * s[2]; q, h, l = a[0] * q + a[4] * h + a[8] * l, a[1] * q + a[5] * h + a[9] * l, a[2] * q + a[6] * h + a[10] * l
        k = math.sqrt(q * q + h * h + l * l) or 1; k = 127 / k
        if k != k: q = l = 0; h = 1; k = 127
        u, v = uv[i * 2], uv[i * 2 + 1]
        if t: u = u * t['rp'][0] + t['of'][0]; v = v * t['rp'][1] + t['of'][1]; v = 1 - v if t['fy'] else v
        if c: cr, cg, cb, ca = r[0] * c[i * 4], r[1] * c[i * 4 + 1], r[2] * c[i * 4 + 2], o * c[i * 4 + 3]
        else: cr, cg, cb, ca = r[0], r[1], r[2], o
        V.extend(PV.pack(x, y, z, int(q * k), int(h * k), int(l * k), 0, u, v, cr, cg, cb, ca, e[0], e[1], e[2], ro))
    nv += n; return ini
def partes(d, g):
    tot = g['i'][1] // 4; a, k = g['dr']; fin = tot if k < 0 else min(tot, a + k)
    if len(d['m']) > 1 and g['gr']: return [(s, min(c, tot - s), d['m'][mi]) for s, c, mi in g['gr'] if mi < len(d['m'])]
    return [(a, fin - a, d['m'][0])]
estaticos = {}; dibujos = []; agua = []
for d in D:
    g = G[d['g']]; ix = U(g['i'])
    for s, c, mi in partes(d, g):
        m = M[mi]
        if c <= 0 or (m['o'] or 0) <= .01: continue
        if m['t'] == 'ShaderMaterial':
            if 'uDeep' in m['u']: ini = vertices(g, m, d['w'], False); a0 = len(I); I.extend(x + ini for x in ix[s:s + c]); agua.append([a0, c])
            continue
        K = clave(m, d)
        if 'k' in d:
            ini = vertices(g, m, None, m['vc']); si, sw = F(g['si']), F(g['sw']); Sk.extend(bytes(8 * (ini - len(Sk) // 8)))
            for i in range(g['n']):
                w4 = sw[i * 4:i * 4 + 4]; t = sum(w4) or 1; Sk.extend(struct.pack('8B', *[int(x) for x in si[i * 4:i * 4 + 4]], *[min(255, round(255 * x / t)) for x in w4]))
            a0 = len(I); I.extend(x + ini for x in ix[s:s + c]); dibujos.append({'i': [a0, c], 'k': K, 'e': d['k']})
        elif 'ni' in d:
            cl = (d['g'], mi)
            if cl not in cache: cache[cl] = vertices(g, m, None, m['vc'])
            ini = cache[cl]; a0 = len(I); I.extend(x + ini for x in ix[s:s + c]); im = F(d['im']); ic = F(d['ic']) if 'ic' in d else None; w = d['w']; x0 = len(X) // 64
            for q in range(d['ni']):
                b = im[q * 16:q * 16 + 16]; R = [sum(w[k * 4 + r] * b[c2 * 4 + k] for k in range(4)) for c2 in range(4) for r in range(3)]
                X.extend(struct.pack('<16f', *R, *(ic[q * 3:q * 3 + 3] if ic else (1, 1, 1)), 0))
            dibujos.append({'i': [a0, c], 'k': K, 'x': [x0, d['ni']]})
        else:
            w = d['w']; ini = vertices(g, m, w, m['vc']); L = ix[s:s + c]
            det = w[0] * (w[5] * w[10] - w[6] * w[9]) - w[4] * (w[1] * w[10] - w[2] * w[9]) + w[8] * (w[1] * w[6] - w[2] * w[5])
            if det < 0: L[1::3], L[2::3] = L[2::3], L[1::3]
            estaticos.setdefault(K, array('I')).extend(x + ini for x in L)
            if d['cs']:
                for i in range(ini, nv, 7):
                    P = struct.unpack_from('<3f', V, i * 40)
                    for k in range(3): caja[k] = min(caja[k], P[k]); caja[k + 3] = max(caja[k + 3], P[k])
# Zonas: lo que queda fuera de cámara no se dibuja. Lejos se usa una malla con menos triángulos sobre los mismos vértices.
CELDA = 11.0; LEJOS = 0.24
pos = lambda v: struct.unpack_from('<3f', V, v * 40)
def bola(ps):
    a = [min(p[k] for p in ps) for k in range(3)]; b = [max(p[k] for p in ps) for k in range(3)]; c = [(a[k] + b[k]) / 2 for k in range(3)]
    return [round(x, 3) for x in c] + [round(max(math.dist(c, p) for p in ps) + .02, 3)]
def simple(L, paso):
    rep = {}; de = {}; out = array('I')
    for v in L:
        if v in de: continue
        x, y, z, n0, n1, n2, _, u, w, r0, g0, b0 = struct.unpack_from('<3f4b2f3e', V, v * 40)
        q = (int(x // paso), int(y // paso), int(z // paso), n0 > 0, n1 > 40, n1 < -40, n2 > 0, round(u * 5), round(w * 5), round(r0 * 5), round(g0 * 5), round(b0 * 5)); de[v] = rep.setdefault(q, v)
    for k in range(0, len(L), 3):
        a, b, c = de[L[k]], de[L[k + 1]], de[L[k + 2]]
        if a != b and b != c and a != c: out.extend((a, b, c))
    return out
def lejano(d, L, paso):
    q = simple(L, paso)
    if len(q) < len(L) * .7: d['l'] = [len(I), len(q)]; I.extend(q)
for K, L in estaticos.items():
    zona = {}
    if len(L) < 1500: zona[0] = L
    else:
        for k in range(0, len(L), 3): x, _, z = pos(L[k]); zona.setdefault((x // CELDA, z // CELDA), array('I')).extend(L[k:k + 3])
    for q in zona.values(): d = {'i': [len(I), len(q)], 'k': K, 'b': bola([pos(v) for v in set(q)])}; I.extend(q); (len(q) > 2400 and lejano(d, q, LEJOS)); dibujos.append(d)
partidos = []; X2 = bytearray()
for d in dibujos:
    L = I[d['i'][0]:sum(d['i'])]
    if 'e' in d: ps = [pos(v) for v in set(L)]; lejano(d, L, bola(ps)[3] / 26); partidos.append(d); continue
    if 'x' not in d: partidos.append(d); continue
    x0, n = d['x']; b = bola([pos(v) for v in set(L)]); es = []
    for q in range(x0, x0 + n):
        m = struct.unpack_from('<12f', X, q * 64); c = [m[0 + k] * b[0] + m[3 + k] * b[1] + m[6 + k] * b[2] + m[9 + k] for k in range(3)]; es.append((c, b[3] * max(math.hypot(*m[k:k + 3]) for k in (0, 3, 6)), q))
    if len(L) > 1800: lejano(d, L, b[3] / 11)
    zona = {}
    for e in es: zona.setdefault((e[0][0] // CELDA, e[0][2] // CELDA) if n * len(L) > 6000 else 0, []).append(e)
    for g in zona.values():
        c = [sum(e[0][k] for e in g) / len(g) for k in range(3)]; partidos.append({**d, 'x': [len(X2) // 64, len(g)], 'b': [round(x, 3) for x in c] + [round(max(math.dist(c, e[0]) + e[1] for e in g), 3)]})
        for e in g: X2.extend(X[e[2] * 64:e[2] * 64 + 64])
dibujos = partidos; X = X2
esq = []; vistos = {}
for e in J['esq']:
    cl = {}
    for c in e['clips']:
        if c['n'] in ('_pose', 'idle', 'wave', 'cheer', 'bow', 'jump', 'walk', 'run', 'dance'):
            a = F(c['d']); cl[c['n']] = [len(An) // 24 * 3, c['nf'], c['dur']]; An.extend(struct.pack(f'<{len(a)}e', *a))
    esq.append({'huesos': e['huesos'], 'raiz': e['raiz'], 'clips': cl})
usadas = sorted({d['k'][0] for d in dibujos if d['k'][0] >= 0} | {0}); tx = bytearray(); LT = {}
def comprime(t):
    q = T[t]
    if not q['d']: return None
    with tempfile.TemporaryDirectory() as td:
        open(td + '/a.png', 'wb').write(B[q['d'][0]:sum(q['d'])]); gris = ['--srgb_format', '--gamma_in=sRGB', '--gamma_out=sRGB'] if q['srgb'] else []
        subprocess.run(['xcrun', 'TextureConverter', '--compression_format=ASTC' + ('6x6' if t else '5x5'), '--compressor=ARM', '--compression_quality=Normal', '--max_extent=1024', '--wrap_mode=' + ('Repeat' if q['ws'] == 1000 else 'Clamp'), *gris, '--output=' + td + '/a.ktx', td + '/a.png'], check=True, capture_output=True)
        return open(td + '/a.ktx', 'rb').read()
with ThreadPoolExecutor(4) as ex: hechas = list(ex.map(comprime, usadas))
for t, b in zip(usadas, hechas):
    if b: q = T[t]; tx.extend(bytes(-len(tx) % 16)); LT[t] = [len(tx), len(b), int(q['ws'] == 1000), int(q['wt'] == 1000), int(q['srgb'])]; tx.extend(b)
Sk.extend(bytes(8 * (nv - len(Sk) // 8)))
sec = {}; cuerpo = bytearray()
for n, b in (('v', V), ('i', I.tobytes()), ('sk', Sk), ('x', X), ('an', An), ('tx', tx)): cuerpo.extend(bytes(-len(cuerpo) % 256)); sec[n] = [len(cuerpo), len(b)]; cuerpo.extend(b)
W = next(m for m in M if m['t'] == 'ShaderMaterial' and 'uDeep' in m['u'])['u']
cab = json.dumps({'casillas': J['casillas'], 'sec': sec, 'dib': dibujos, 'agua': agua, 'esq': esq, 'tex': LT, 'luces': J['luces'], 'niebla': J['niebla'], 'cam': J['cam'], 'exp': J['exp'], 'caja': caja, 'mar': {k: W[k] for k in ('uDeep', 'uShallow', 'uSky', 'uSun', 'uLuz', 'uCenit', 'uMedio', 'uHorizonte')}}).encode()
cab += b' ' * (-(len(cab) + 8) % 256)
open(sal, 'wb').write(b'FNT1' + struct.pack('<I', len(cab)) + cab + cuerpo)
print('vértices', nv, 'dibujos', len(dibujos), 'índices', len(I), 'MB', round((len(cuerpo) + len(cab)) / 1e6, 1), 'caja', [round(x, 1) for x in caja], {k: round(v[1] / 1e6, 1) for k, v in sec.items()})
print('raíces', [[round(e['raiz'][k], 1) for k in (12, 13, 14)] for e in esq])
