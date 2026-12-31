#!/usr/bin/env python3
# Arma snd/tanuki-v1 con las tomas de generar.py e imprime los cortes que usa apple/FiestaNativa/Exportar/previa.py.
import json, os, subprocess, sys, wave
W = sys.argv[1]; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'snd', 'tanuki-v1'); os.makedirs(R, exist_ok=True)
G = ['mapa', 'guia', 'asoma', 'isla', 'grulla', 'remos', 'barco', 'sendero', 'tierra', 'portal', 'sello', 'adios']
def junta(l, ks, nom):
    dat, c, t = b'\0' * 2 * 4410, [], .1
    for k in ks:
        w = wave.open(f'{W}/{l}-{k}.wav'); n = w.getnframes(); c.append([round(t - .02, 3), round(n / 44100 + .06, 3)]); dat += w.readframes(n) + b'\0' * 2 * 13230; t += n / 44100 + .3
    o = f'{W}/junto.wav'; w = wave.open(o, 'wb'); w.setparams((1, 2, 44100, 0, 'NONE', '')); w.writeframes(dat); w.close()
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', o, '-b:a', '96k', f'{R}/{nom}.mp3'], check=True); return c
print(json.dumps({'viaje': [junta(l, G, l + '-viaje') for l in ('es', 'en')], 'hola': [junta(l, ['hola', 'hola2'], l + '-hola') for l in ('es', 'en')], 'gracias': [junta(l, ['gracias', 'gracias2'], l + '-gracias') for l in ('es', 'en')]}))
for l in ('es', 'en'):
    for k in ('premio', 'premio2', 'veamos', 'mayor', 'mayor2', 'bien', 'casi'): junta(l, [k], f'{l}-{k}')
