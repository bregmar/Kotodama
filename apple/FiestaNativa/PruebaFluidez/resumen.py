"""Lee medidas.txt local, sin subirlo ni imprimir nombres. Uso: python3 resumen.py medidas.txt"""
import argparse
from collections import defaultdict
import math
import re

PANTALLAS = ['Menú', 'Tablero', 'Caminando', 'Ruleta', 'Destino', 'Minijuego', 'Ventana', 'Carga']


def resumen(lineas):
    datos = defaultdict(lambda: [0] * 5)
    turnos = defaultdict(list)
    for linea in lineas:
        m = re.search(r'\bintervalos ((?:\d+,){5}\d+(?: +(?:\d+,){5}\d+)*)', linea)
        if m:
            for bloque in m[1].split():
                pantalla, n, bien, rapidos, graves, pico = map(int, bloque.split(','))
                if pantalla >= len(PANTALLAS) or not 0 <= rapidos <= bien <= n or not n:
                    continue
                fila = datos[pantalla]
                for i, valor in enumerate((n, bien, rapidos, graves)):
                    fila[i] += valor
                fila[4] = max(fila[4], pico)
        m = re.search(r'turnoCPU mapa=(\d+) ronda=\d+ plaza=\d+ ms=(\d+) interrumpido=0\b', linea)
        if m:
            turnos[int(m[1])].append(int(m[2]))
    if not datos:
        yield 'Sin intervalos medidos. Se necesita una sesión a velocidad normal.'
        return
    yield 'Pantalla       Cuadros   A tiempo   A 60 Hz    >250 ms   Peor ms'
    for p, (n, ok, rapidos, graves, pico) in sorted(datos.items()):
        yield f'{PANTALLAS[p]:<14} {n:7} {ok/n:10.1%} {rapidos/n:9.1%} {graves:10} {pico:9}'
    for mapa, ms in sorted(turnos.items()):
        ms.sort()
        p95 = ms[math.ceil(.95 * len(ms)) - 1]
        yield f'Tablero {mapa} · {len(ms)} turnos CPU sin interrupción · media {sum(ms)/len(ms)/1000:.2f} s · p95 {p95/1000:.2f} s'
    yield 'Solo se cuentan las muestras conservadas. No certifican una partida completa.'


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('registro', type=argparse.FileType(encoding='utf-8'))
    with parser.parse_args().registro as archivo:
        print(*resumen(archivo), sep='\n')
