"""Sonidos propios de la portada de la tele, hechos con cuentas (marimba, koto, campana y taiko). Melodías originales.
Uso: python3 sonidos-portada.py <carpeta>   (necesita numpy y ffmpeg)"""
import subprocess, sys, os
import numpy as np
SR = 44100; rng = np.random.default_rng(7)
N = {'D4': 293.66, 'A3': 220.0, 'A4': 440.0, 'D5': 587.33, 'E5': 659.26, 'F#5': 739.99, 'G5': 783.99, 'A5': 880.0, 'B5': 987.77, 'D6': 1174.66, 'F#6': 1479.98, 'A6': 1760.0, 'D3': 146.83}
def t(d): return np.arange(int(d * SR)) / SR
def ataque(x, ms=2):
    n = int(ms * SR / 1000); x[:n] *= np.linspace(0, 1, n); return x
def marimba(f, d=.7, v=1.):
    q = t(d); return ataque(v * (np.sin(2*np.pi*f*q)*np.exp(-q*7) + .28*np.sin(2*np.pi*f*3.93*q)*np.exp(-q*24) + .08*np.sin(2*np.pi*min(f*9.2, 15000)*q)*np.exp(-q*60)))
def campana(f, d=1.8, v=1.):
    q = t(d); return ataque(v * sum(a*np.sin(2*np.pi*f*r*q)*np.exp(-q*k) for r, a, k in ((1, .6, 2.6), (2.0, .3, 3.6), (2.76, .16, 6), (5.4, .06, 12))))
def koto(f, d=1.2, v=1.):
    n = int(SR / f); b = rng.uniform(-1, 1, n); b = (b + np.roll(b, 1)) / 2; o = np.empty(int(d * SR))
    for i in range(0, len(o), n): o[i:i+n] = b[:len(o[i:i+n])]; b = .995 * (.5*b + .5*np.roll(b, 1))
    return ataque(v * .6 * o)
def taiko(v=1., d=.6):
    q = t(d); return ataque(v * np.sin(2*np.pi*(72*q + 1.6*(1-np.exp(-q*30))))*np.exp(-q*8), 3)
def mezcla(dur, partes, sala=.16):
    x = np.zeros(int(dur * SR))
    for ini, s in partes:
        i = int(ini * SR); s = s[:len(x) - i]; x[i:i+len(s)] += s
    izq = x.copy(); der = x.copy()
    for lado, ecos in ((izq, (.029, .053, .083, .127)), (der, (.037, .061, .097, .139))): # sala corta
        for k, e in enumerate(ecos): n = int(e * SR); lado[n:] += sala * .62**k * x[:-n]
    y = np.stack([izq, der], 1); n = int(.08 * SR); y[-n:] *= np.linspace(1, 0, n)[:, None]; return y
S = {
 'entrada': (-3, 3.0, [(0, taiko(.8)), (0, koto(N['D4'], 1.2, .5)), (.16, marimba(N['A4'], .7, .7)), (.32, marimba(N['E5'], .7, .75)), (.48, marimba(N['B5'], .7, .7)), (.80, taiko(.9)), (.80, marimba(N['A5'], .9, .9)),
   (.80, koto(N['D5'], 1.6, .5)), (.83, koto(N['F#5'], 1.6, .45)), (.86, koto(N['A5'], 1.6, .4)), (.98, campana(N['D6'], 2, .45)), (1.10, campana(N['F#6'], 1.8, .22))]),
 'mover': (-13, .16, [(0, marimba(N['G5'], .14, .8) * np.exp(-t(.14) * 22))]),
 'elegir': (-8, .55, [(0, marimba(N['A5'], .4, .8)), (.07, marimba(N['D6'], .48, .9)), (.07, campana(N['D6'], .48, .18))]),
 'volver': (-10, .5, [(0, marimba(N['D5'], .4, .8)), (.08, marimba(N['A4'], .42, .7))]),
 'empezar': (-4, 1.6, [(i * .06, marimba(N[k], .6, .55 + i * .06)) for i, k in enumerate(('D5', 'E5', 'G5', 'A5', 'B5'))] + [(.34, taiko(1.)), (.34, marimba(N['D6'], .9, .9)), (.34, koto(N['F#5'], 1.2, .45)), (.36, koto(N['A5'], 1.2, .4)), (.42, campana(N['A6'], 1.1, .2))]),
}
for k, (pico, dur, partes) in S.items():
    y = mezcla(dur, partes, .16 if dur > 1 else .07); y *= 10**(pico / 20) / np.abs(y).max()
    p = subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '160k', os.path.join(sys.argv[1], k + '.mp3')], input=(y * 32767).astype('<i2').tobytes(), check=True)
