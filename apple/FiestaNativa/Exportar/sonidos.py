"""Copia la música del tablero y genera los efectos con la misma receta que fiesta.js. Uso: sonidos.py carpeta_del_juego carpeta_de_salida"""
import array, math, os, random, shutil, sys, wave
juego, sal = sys.argv[1:3]; os.makedirs(sal, exist_ok=True); R = 44100; random.seed(7)
for m in ('sensoji', 'minijuego', 'j-gana', 'j-pierde'): shutil.copy(f'{juego}/snd/musica/{m}.mp3', f'{sal}/{m}.mp3')
def nota(b, f, t0, d, ty, v, f2=None):
    fase = 0.0; at = min(.014, d * .3); v = min(v, .2)
    for k in range(int(d * R)):
        t = k / R; fr = f * (f2 / f) ** (t / d) if f2 else f; fase = (fase + fr / R) % 1
        g = v * t / at if t < at else v * (.0005 / v) ** ((t - at) / (d - at)); b[int(t0 * R) + k] += g * (math.sin(2 * math.pi * fase) if ty == 'sine' else 1 - 4 * abs(fase - .5))
def ruido(b, t0, d, v, corte):
    y = 0.0; a = 1 - math.exp(-2 * math.pi * corte / R)
    for k in range(int(d * R)): y += a * (random.uniform(-1, 1) - y); b[int(t0 * R) + k] += y * v * (1 - k / (d * R)) * 2
def campana(b, f, t0=0, d=.5, v=.08): nota(b, f, t0, d, 'sine', v); nota(b, f * 2, t0, d * .6, 'sine', v * .35); nota(b, f * 3.01, t0, d * .3, 'sine', v * .12)
P = [0, 2, 4, 7, 9, 12]; semi = lambda f, s: f * 2 ** (s / 12)
def tira(b):
    for k in range(6): campana(b, semi(660, random.choice(P)), k * .05, .12, .03)
E = {
  'paso': lambda b: (nota(b, 420, 0, .12, 'sine', .12, 760), nota(b, 150, .1, .12, 'sine', .16, 80), ruido(b, .1, .06, .08, 600)),
  'ficha': lambda b: [campana(b, semi(1047, P[k]), k * .075, .35, .06) for k in range(3)],
  'pierde': lambda b: (nota(b, 523, 0, .22, 'triangle', .08, 392), nota(b, 392, .16, .3, 'triangle', .08, 330)),
  'gira': tira, 'golpe': lambda b: (campana(b, 784, 0, .25), campana(b, 1175, .06, .35, .07)),
  'evento': lambda b: [campana(b, semi(523, s), k * .09, .4, .06) for k, s in enumerate((0, 2, 4, 7))],
  'ya': lambda b: (campana(b, 1047, 0, .6, .09), campana(b, 1568, .05, .6, .06)), 'mueve': lambda b: campana(b, 784, 0, .2, .06) }
for n, f in E.items():
    b = [0.0] * R; f(b); fin = max((k for k, x in enumerate(b) if abs(x) > 1e-4), default=0) + 400; m = 2.2
    w = wave.open(f'{sal}/{n}.wav', 'wb'); w.setparams((1, 2, R, 0, 'NONE', '')); w.writeframes(array.array('h', [int(max(-1, min(1, x * m)) * 32767) for x in b[:fin]]).tobytes()); w.close()
print(len(E), 'efectos')
