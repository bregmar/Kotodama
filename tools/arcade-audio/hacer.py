#!/usr/bin/env python3
"""Sonidos y música del salón de Shibuya, sintetizados aquí mismo (sin muestras ajenas).

python3 tools/arcade-audio/hacer.py      necesita numpy y ffmpeg
Escribe snd/arcade-v1/efectos.mp3 y snd/musica/arcade-*.mp3, y dice el inicio y la duración de cada
efecto para copiarlos en MAPA de fiesta-arcade-sonido.js.
"""
import json, os, re, subprocess, tempfile, wave
import numpy as np

SR = 44100
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
azar = np.random.default_rng(7)

def tiempo(d): return np.arange(int(d * SR)) / SR
def fase(f, n): return np.cumsum(np.broadcast_to(f, n)) / SR
def barrido(a, b, n, k=1.0): return a * (b / a) ** (np.linspace(0, 1, n) ** k)
def pulso(f, n, ancho=.5):
    # Onda cuadrada suavizada en los flancos para que no raspe.
    p = fase(f, n) % 1
    dt = np.broadcast_to(f, n) / SR
    y = np.where(p < ancho, 1., -1.)
    for c, s in ((p, 1), ((p - ancho) % 1, -1)):
        a = c < dt; y[a] += s * (2 * c[a] / dt[a] - (c[a] / dt[a]) ** 2 - 1)
        b = c > 1 - dt; u = (c[b] - 1) / dt[b]; y[b] += s * (u * u + 2 * u + 1)
    return y - (2 * ancho - 1)
def tri(f, n): return 2 * np.abs(2 * (fase(f, n) % 1) - 1) - 1
def seno(f, n): return np.sin(2 * np.pi * fase(f, n))
def ruido(n, cada=1):
    y = azar.uniform(-1, 1, n // cada + 1)
    return np.repeat(y, cada)[:n]
def grave(y, fc):
    a = 1 - np.exp(-2 * np.pi * np.asarray(fc) / SR); o = np.empty_like(y); s = 0.
    a = np.broadcast_to(a, len(y))
    for i in range(len(y)): s += a[i] * (y[i] - s); o[i] = s
    return o
def agudo(y, fc): return y - grave(y, fc)
def cae(n, k=5., ataque=.003):
    t = np.arange(n) / SR; d = n / SR
    return np.minimum(1, t / ataque) * np.exp(-k * t / d) * np.minimum(1, (d - t) / .008)
def junta(*partes):
    fin = max(int(t * SR) + len(y) for t, y in partes); o = np.zeros(fin)
    for t, y in partes: i = int(t * SR); o[i:i + len(y)] += y
    return o
def nota(f, d, ancho=.25, k=4.): n = int(d * SR); return pulso(f, n, ancho) * cae(n, k)
def campana(f, d, k=5.):
    n = int(d * SR); return sum(a * seno(f * r, n) * cae(n, k * q) for r, a, q in ((1, .6, 1), (2.01, .3, 1.6), (2.98, .2, 2.3), (5.4, .1, 4)))
def m(x): return 440 * 2 ** ((x - 69) / 12)

def efectos():
    N = lambda d: int(d * SR); E = {}
    E['punto'] = junta((0, nota(m(83), .07, .5, 2)), (.06, nota(m(88), .2, .5, 5))) * .6
    E['perfecto'] = junta(*[(i * .05, nota(m(x), .22, .25, 5) * .6) for i, x in enumerate((79, 83, 86, 91))], (.2, campana(m(98), .4) * .5))
    E['racha'] = junta(*[(i * .045, nota(m(x), .18, .125, 4) * .6) for i, x in enumerate((74, 78, 81, 86, 90, 93))], (.27, campana(m(98), .5) * .6))
    n = N(.26); E['mal'] = grave(pulso(barrido(233, 98, n), n, .5) * cae(n, 3), 1800) * .9
    n = N(.17); E['salto'] = pulso(barrido(260, 720, n, .7), n, .25) * cae(n, 3) * .6
    n = N(.23); E['saltazo'] = pulso(barrido(260, 1050, n, .7), n, .25) * cae(n, 2.5) * .6
    n = N(.09); E['cae'] = (grave(ruido(n, 3), 900) * 1.2 + seno(barrido(150, 70, n), n) * .7) * cae(n, 5)
    n = N(.12); E['paso'] = pulso(barrido(520, 700, n), n, .125) * cae(n, 5) * .5
    n = N(.15); E['laser'] = pulso(barrido(1500, 240, n, .6), n, .25) * cae(n, 4) * .5
    n = N(.5); E['explota'] = (grave(ruido(n, 4), barrido(3800, 180, n)) * 1.7 + seno(barrido(120, 38, n), n) * .8) * cae(n, 4.5)
    n = N(.26); E['rompe'] = (grave(ruido(n, 3), barrido(5200, 500, n)) * 1.3 + tri(barrido(300, 80, n), n) * .5) * cae(n, 5)
    n = N(.1); E['pala'] = junta((0, pulso(m(76), n, .5) * cae(n, 4) * .55), (0, seno(barrido(300, 150, n), n) * cae(n, 5) * .5))
    n = N(.08); E['pared'] = pulso(m(69), n, .5) * cae(n, 5) * .45
    E['gol'] = junta(*[(t, nota(m(x), d, .25, 2.4) * .55) for t, x, d in ((0, 74, .1), (.09, 74, .1), (.18, 79, .12), (.29, 83, .5))], *[(.29, nota(m(x), .5, .5, 3) * .25) for x in (67, 74)])
    n = N(.22); E['golpe'] = (grave(ruido(n, 2), barrido(3000, 300, n)) + seno(barrido(210, 60, n), n) * 1.1) * cae(n, 6)
    n = N(.36); E['mazo'] = junta((0, (grave(ruido(n, 3), 700) + seno(barrido(170, 52, n), n) * 1.3) * cae(n, 6)), (.05, pulso(barrido(300, 900, N(.2)), N(.2), .5) * cae(N(.2), 4) * .3))
    n = N(.34); E['taiko'] = seno(barrido(165, 62, n, .4), n) * cae(n, 5) * 1.2 + junta((0, grave(ruido(N(.04), 2), 2500) * cae(N(.04), 4)), (0, np.zeros(n)))[:n]
    n = N(.34); E['agua'] = grave(agudo(ruido(n), 500), barrido(5200, 900, n)) * cae(n, 4) * 1.5 + junta((.05, seno(barrido(380, 950, N(.1)), N(.1)) * cae(N(.1), 3) * .4), (0, np.zeros(n)))[:n]
    n = N(.13); E['burbuja'] = seno(barrido(340, 1150, n, 1.6), n) * cae(n, 2.5) * .7
    n = N(.1); E['cava'] = grave(ruido(n, 5), barrido(2600, 700, n)) * cae(n, 4) * 1.2
    n = N(.42); E['saco'] = junta((0, tri(barrido(900, 200, n), n) * cae(n, 1) * .4), (.33, E['golpe'] * .8))
    E['moneda'] = junta((0, nota(m(88), .08, .5, 2) * .6), (.07, nota(m(93), .42, .5, 5) * .6), (.07, campana(m(100), .5) * .3))
    n = N(.09); E['madera'] = junta((0, (seno(barrido(620, 410, n), n) + tri(980, n) * .3) * cae(n, 7) * .9), (0, grave(ruido(N(.02)), 5000) * .5))
    n = N(.6); E['derrumbe'] = junta(*[(i * .075 + (i % 2) * .02, E['madera'] * (1 - i * .09)) for i in range(7)], (0, grave(ruido(n, 5), 600) * cae(n, 3)))
    n = N(.16); E['flecha'] = junta((0, agudo(grave(ruido(n), barrido(7000, 1500, n)), 700) * cae(n, 4) * 1.1), (.13, E['madera'] * .9))
    n = N(.75); E['rayo'] = junta((0, agudo(ruido(N(.09)), 1500) * cae(N(.09), 2) * .9), (.05, grave(ruido(n, 6), barrido(1800, 90, n)) * cae(n, 3.5) * 2))
    n = N(.36); E['freno'] = (seno(barrido(2300, 1700, n), n) * .22 + agudo(ruido(n), 4000) * .2) * cae(n, 2)
    E['anden'] = junta(*[(i * .13, campana(m(x), .5) * .6) for i, x in enumerate((79, 76, 83))])
    n = N(.3); E['viento'] = agudo(grave(ruido(n), 1500 + 1100 * np.sin(np.linspace(0, np.pi, n))), 400) * np.sin(np.linspace(0, np.pi, n)) * 1.6
    E['recoge'] = junta((0, nota(m(79), .06, .25, 2) * .6), (.05, nota(m(86), .14, .25, 4) * .6))
    n = N(.2); E['pasa'] = pulso(barrido(420, 980, n), n, .5) * cae(n, 3) * .35 + agudo(ruido(n), 2500) * cae(n, 5) * .4
    E['campana'] = junta((0, campana(m(62), 1.1, 4) * .9), (0, campana(m(69), .8, 5) * .35))
    E['tic'] = nota(m(93), .05, .5, 4) * .5
    E['cuenta'] = junta((0, nota(m(74), .16, .5, 3) * .55), (0, E['madera'] * .6))
    E['ya'] = junta((0, nota(m(86), .42, .25, 3) * .5), (0, nota(m(79), .42, .5, 3) * .3), (0, E['taiko'] * .8))
    E['fin'] = junta((0, E['taiko']), (.14, E['taiko']), (.3, E['campana'] * .8))
    E['listo'] = junta((0, nota(m(81), .07, .5, 3) * .5), (.06, nota(m(86), .12, .5, 4) * .5))
    E['premio'] = junta(*[(i * .07, nota(m(x), .3, .25, 4) * .5) for i, x in enumerate((74, 79, 83, 86, 91))], (.35, nota(m(95), .5, .25, 4) * .4), (.35, campana(m(98), .6) * .5))
    f = ((0, 74, .14), (.13, 74, .1), (.22, 74, .1), (.31, 79, .28), (.55, 78, .14), (.68, 79, .14), (.81, 83, .9))
    E['victoria'] = junta(*[(t, nota(m(x), d, .25, 2.2) * .5) for t, x, d in f], *[(t, nota(m(x - 7), d, .5, 2.5) * .25) for t, x, d in f],
                          (0, E['taiko'] * .6), (.31, E['taiko'] * .7), (.81, E['taiko']), (.81, campana(m(98), .9) * .4))
    E['empate'] = junta(*[(i * .14, nota(m(x), .3, .25, 3) * .5) for i, x in enumerate((79, 78, 79, 74))])
    return E

# ---------- Música. Cada compás tiene 8 corcheas. Un número es un grado de la escala
# (0 = tónica, 5 = octava), «-» alarga y «.» calla. Los tonos son de la escala pentatónica.
def grado(g, esc, base): o, k = divmod(g, len(esc)); return base + 12 * o + esc[k]
def linea(texto):
    r = []
    for x in texto.replace('|', ' ').split():
        if x == '-' and r: r[-1][2] += 1
        elif x == '.': r.append([None, 0, 1])
        else: r.append([int(x), 0, 1])
    i = 0
    for q in r: q[1] = i; i += q[2]
    return r, i

def componer(nombre, bpm, base, esc, melodias, forma, acordes, bajo, bateria, arpegio, ancho=.25, eco=.3, vaiven=0.):
    c = 60 / bpm / 2; compases = sum(len(acordes[s]) for s in forma); total = int((compases * 8 * c + 1.2) * SR)
    izq = np.zeros(total); der = np.zeros(total)
    def en(pos, y, v, pan=0.):
        pos = pos + (vaiven if pos % 2 >= 1 else 0); i = int(pos * c * SR); y = y[:total - i]
        izq[i:i + len(y)] += y * v * (1 - max(0, pan)); der[i:i + len(y)] += y * v * (1 + min(0, pan))
    def lead(f, d, w):
        n = int(d * SR); t = np.arange(n) / SR
        v = f * (1 + .006 * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - .14) * 6, 0, 1))
        env = np.minimum(1, t / .006) * (.55 + .45 * np.exp(-t * 7)) * np.minimum(1, (d - t) / .03).clip(0)
        return grave(pulso(v, n, w), 5200) * env
    n = int(.19 * SR); bombo = seno(barrido(150, 45, n, .5), n) * cae(n, 4)
    n = int(.13 * SR); caja = (agudo(grave(ruido(n, 2), 6000), 900) * .8 + seno(barrido(240, 160, n), n) * .5) * cae(n, 5)
    n = int(.035 * SR); plato = agudo(ruido(n), 7000) * cae(n, 4)
    n = int(.07 * SR); clave = seno(1250, n) * cae(n, 6)
    pos = 0
    for vuelta, s in enumerate(forma):
        ac = acordes[s]; largo = 8 * len(ac); r, k = linea(melodias[s]); assert k == largo, (nombre, s, k, largo)
        for g, i, d in r:
            if g is None: continue
            f = m(grado(g, esc, base + 12)); y = lead(f, d * c * .93, ancho)
            en(pos + i, y, .2, -.12)
            en(pos + i + 1.5, y, .2 * eco, .55); en(pos + i + 3, y, .2 * eco * eco, -.55)
            if s != forma[0] or vuelta > 1:  # segunda voz, dos grados por debajo
                en(pos + i, lead(m(grado(g - 2, esc, base + 12)), d * c * .9, .5), .06, .4)
        for b, raiz in enumerate(ac):
            p0 = pos + b * 8
            for i, x in enumerate(bajo[s]):
                if x in '.-': continue
                d = 1
                while i + d < 8 and bajo[s][i + d] == '-': d += 1
                n = int(d * c * .9 * SR); f = m(grado(raiz, esc, base - 12) + {'0': 0, '5': 7, '8': 12}[x])
                en(p0 + i, tri(f, n) * np.minimum(1, np.arange(n)[::-1] / 400) * np.minimum(1, np.arange(n) / 100), .3)
            for i in range(16):
                a = arpegio[i % len(arpegio)]
                if a == '.': continue
                n = int(c * .5 * SR); en(p0 + i * .5, pulso(m(grado(raiz + int(a), esc, base)), n, .125) * cae(n, 3), .062, .5 if i % 2 else -.5)
            patron = bateria[s]
            relleno = b == len(ac) - 1
            for i in range(16):
                x = patron[i] if not (relleno and i >= 12) else 'ssks'[i - 12]
                if x == 'k': en(p0 + i * .5, bombo, .55)
                if x == 's': en(p0 + i * .5, caja, .3)
                if x == 'c': en(p0 + i * .5, clave, .13, .3)
                if x in 'hks' and i % 2 == 0: en(p0 + i * .5, plato, .13, .2)
        pos += largo
    y = np.stack([izq, der]); y = np.tanh(y * 1.25); y *= .86 / np.abs(y).max()
    f = int(1.1 * SR); y[:, -f:] *= np.linspace(1, 0, f)
    ruta = f'{RAIZ}/snd/musica/{nombre}.mp3'; guarda(y, ruta, '128k')
    # Mismo volumen que los demás temas de la app (-18 LUFS).
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', ruta, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    guarda(y * 10 ** ((-18 - float(re.findall(r'I:\s+(-[\d.]+)', r)[-1])) / 20), ruta, '128k')
    print(nombre, round(total / SR, 1), 's')

def guarda(y, ruta, tasa):
    os.makedirs(os.path.dirname(ruta), exist_ok=True)
    y = np.atleast_2d(y); z = (np.clip(y, -1, 1).T * 32767).astype('<i2')
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        with wave.open(t.name, 'wb') as w: w.setnchannels(len(y)); w.setsampwidth(2); w.setframerate(SR); w.writeframes(z.tobytes())
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', t.name, '-b:a', tasa, ruta], check=True)

def musica():
    MAY, MEN = [0, 2, 4, 7, 9], [0, 3, 5, 7, 10]
    IN, HIRA = [0, 1, 5, 7, 8], [0, 2, 3, 7, 8]
    componer('arcade-carrera', 152, 62, MAY,
        {'a': '5 - 5 6 7 - 6 5 | 4 - 5 - 3 - - . | 4 - 4 5 6 - 5 4 | 3 - 4 - 2 - - . | 5 - 5 6 7 - 8 7 | 6 - 7 - 5 - - . | 4 5 6 7 6 5 4 3 | 5 - - - . . 4 5',
         'b': '7 - - 8 7 - 5 - | 6 - - 7 6 - 4 - | 5 6 7 - 8 - 9 - | 7 - - - - - . . | 7 - - 8 7 - 5 - | 6 - - 7 6 - 4 - | 3 4 5 6 5 4 3 2 | 5 - - - 5 . 5 .'},
        'aabab'[:4] , {'a': [0, 4, 3, 1, 0, 4, 3, 0], 'b': [4, 1, 3, 0, 4, 1, 3, 0]},
        {'a': '0.80.80.', 'b': '0080.080'}, {'a': 'k.h.s.h.k.k.s.h.', 'b': 'k.hhs.hkk.k.s.hh'}, '02420242')
    componer('arcade-feria', 128, 57, MEN,
        {'a': '5 . 5 6 7 - 6 . | 5 . 4 . 3 - . . | 5 . 5 6 7 - 8 . | 7 - 6 - 5 - . . | 8 . 7 6 7 - 5 . | 6 . 5 4 3 - . . | 4 . 5 . 6 5 4 3 | 5 - - . 5 . 5 .',
         'b': '3 - 4 - 5 - 6 - | 5 - - - 3 - . . | 4 - 5 - 6 - 7 - | 6 - - - 4 - . . | 8 - 8 7 6 - 5 - | 6 - 6 5 4 - 3 - | 5 4 3 4 5 6 7 6 | 5 - - - . . . .'},
        'aaba', {'a': [0, 3, 0, 4, 1, 3, 2, 0], 'b': [3, 0, 2, 4, 1, 3, 2, 0]},
        {'a': '0..00.5.', 'b': '0-5-0-5-'}, {'a': 'k..ck.c.s..ck.c.', 'b': 'k.c.s.c.kkc.s.c.'}, '0.2.4.2.', .5, .22, .12)
    componer('arcade-espacio', 140, 64, HIRA,
        {'a': '5 - - - 7 - 6 - | 5 - - - 3 - - - | 4 - - - 5 - 7 - | 8 - - - 7 - - - | 9 - - - 8 - 7 - | 8 - - - 5 - - - | 6 - 5 - 4 - 3 - | 5 - - - - - . .',
         'b': '5 7 8 - 7 8 9 - | 8 - 7 - 5 - - . | 4 5 7 - 5 7 8 - | 7 - 5 - 3 - - . | 5 7 8 - 7 8 10 - | 9 - 8 - 7 - - . | 6 - 7 - 6 5 4 3 | 5 - - - . . . .'},
        'aabb', {'a': [0, 4, 3, 0, 0, 3, 4, 0], 'b': [0, 3, 4, 0, 0, 3, 4, 0]},
        {'a': '0-0-8-0-', 'b': '08080808'}, {'a': 'k...s...k.k.s...', 'b': 'k.h.s.hhk.k.s.h.'}, '0246424202464242', .25, .42)
    componer('arcade-patio', 126, 67, MAY,
        {'a': '4 . 5 . 7 . 5 . | 4 . 3 . 2 - . . | 3 . 4 . 5 . 4 . | 3 . 2 . 1 - . . | 4 . 5 . 7 . 8 . | 7 - 5 - 7 - . . | 6 . 5 . 4 . 3 . | 5 - . 5 5 - . .',
         'b': '2 - 3 - 4 - . 4 | 5 - 4 - 2 - . . | 3 - 4 - 5 - . 5 | 7 - 5 - 4 - . . | 7 7 . 5 7 - . . | 8 8 . 7 5 - . . | 6 5 4 3 4 3 2 1 | 0 - - . 5 . . .'},
        'abab', {'a': [0, 4, 1, 3, 0, 4, 3, 0], 'b': [4, 0, 1, 3, 4, 0, 3, 0]},
        {'a': '0.5.0.5.', 'b': '0.080.5.'}, {'a': 'k.c.s.c.k.kcs.c.', 'b': 'k.h.s.h.k.k.s.hh'}, '..2...4...2...4.', .5, .2, .1)
    componer('arcade-mina', 118, 62, IN,
        {'a': '5 - . 6 5 - 3 . | 4 - . 3 1 - - . | 3 - . 4 3 - 5 . | 7 - 6 - 5 - - . | 5 - . 6 5 - 3 . | 4 - . 3 1 - - . | 0 1 3 4 3 1 0 1 | 0 - - - . . . .',
         'b': '8 - 7 - 6 - 5 - | 6 - 5 - 3 - - . | 4 - 5 - 6 - 7 - | 5 - - - - - . . | 8 - 7 - 6 - 5 - | 6 - 5 - 3 - - . | 4 3 1 3 4 6 5 3 | 5 - - - . . . .'},
        'abab'[:3], {'a': [0, 3, 0, 4, 0, 3, 2, 0], 'b': [2, 3, 4, 0, 2, 3, 4, 0]},
        {'a': '0..0.05.', 'b': '0.0.5.8.'}, {'a': 'k..c..k.s..c....', 'b': 'k..ck.k.s..ck.c.'}, '0...3...2...4...', .125, .4)

if __name__ == '__main__':
    E = efectos(); hueco = .07
    # Un pulso inicial da la referencia: cada lector de MP3 añade un silencio distinto al principio.
    y = [np.zeros(int(.1 * SR)), np.concatenate([np.ones(40), -np.ones(40)]) * .8]; t = sum(map(len, y)) / SR; mapa = {}
    y.append(np.zeros(int(.15 * SR))); t += .15
    for k, s in E.items():
        s = s / np.abs(s).max() * .8
        mapa[k] = [round(t - .1, 4), round(len(s) / SR, 3)]
        y += [s, np.zeros(int(hueco * SR))]; t += (len(s) + int(hueco * SR)) / SR
    guarda(np.concatenate(y), f'{RAIZ}/snd/arcade-v1/efectos.mp3', '128k')
    print(json.dumps(mapa))  # va en MAPA, dentro de fiesta-arcade-sonido.js
    print(len(mapa), 'efectos', round(t, 1), 's')
    musica()
