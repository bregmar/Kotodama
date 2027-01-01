"""python3 apple/FiestaNativa/PruebaGuardado/revisa.py (Python 3, Node 18+, C++ y en Mac, Swift)."""
import ctypes as ct
import pathlib
import re
import struct
import subprocess
import sys
import tempfile

pruebas = pathlib.Path(__file__).resolve().parent
tv = pruebas.parent
raiz = tv.parent.parent
app = tv / 'App'
swift = '\n'.join(p.read_text() for p in app.rglob('*.swift'))
puentes = re.findall(r'(?:directo|pon)\("(n[A-Z]\w*)"', swift)
puentes += re.findall(r'forKeyedSubscript: "(n[A-Z]\w*)" as NSString', swift)
assert 'nGuardaMalla' in puentes and 'nGuarda' in puentes
assert len(set(puentes)) == len(puentes), 'Nombres repetidos entre los puentes nativos'
print(len(puentes), 'puentes sin colisión', flush=True)


def compara(d):
    binario = d/'geo.so'
    modo = '-dynamiclib' if sys.platform == 'darwin' else '-shared'
    subprocess.run(['c++', '-std=c++17', '-O2', '-fPIC', modo, app/'Geo.cpp', '-o', binario], check=True)
    guarda = ct.CDLL(str(binario)).geo_guarda
    guarda.argtypes = [ct.c_void_p] + [ct.c_int] * 5 + [ct.c_void_p]
    guarda.restype = None
    bloques = total = 0
    with (d/'pares.bin').open('rb') as f:
        while True:
            cabecera = f.read(28)
            if not cabecera:
                break
            t, paso, ini, n, q, largo, salida = struct.unpack('7I', cabecera)
            a = ct.create_string_buffer(f.read(largo), largo)
            o = f.read(salida)
            esperado = f.read(largo)
            assert t in (0, 2) and n and paso >= 3 and (ini + paso * (n-1) + 3) * (1 if t == 0 else 2) <= largo
            assert len(o) >= n*12
            guarda(a, t, paso, ini, n, q, o)
            assert a.raw == esperado, f'No coincide el bloque {bloques}'
            bloques += 1
            total += largo
    assert bloques == 39
    print(bloques, 'bloques idénticos en C++ y JS,', total, 'bytes', flush=True)


def persistencia(d):
    # Se prueba la implementación real con copias temporales, sin usar los ajustes de la aplicación.
    fuente = (app/'pagina/Puente.swift').read_text().split('enum Guardado {', 1)[1].split('\n}', 1)[0]
    ruta = 'FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0]'
    assert fuente.count(ruta) == 1 and fuente.count('UserDefaults.standard') == 2
    fuente = fuente.replace(ruta, 'carpeta').replace('UserDefaults.standard', 'ajustesPrueba')
    (d/'main.swift').write_text((pruebas/'persistencia.swift').read_text().replace('// GUARDADO', 'enum Guardado {' + fuente + '\n}'))
    if sys.platform == 'darwin':
        subprocess.run(['xcrun', 'swift', '-swift-version', '5', 'main.swift'], cwd=d, check=True)
    else:
        print('Pendiente en Mac: ejecución de la persistencia de Foundation y CryptoKit')


with tempfile.TemporaryDirectory() as t:
    # Mismo corte que Exportar/revisa.sh, en una carpeta temporal.
    d = pathlib.Path(t)/'juego'
    inicio = 'cd "$(dirname "$0")/../../.." && D=apple/FiestaNativa/Datos/juego'
    corte = '\nmkdir -p "$D/modelos";'
    pasos = (tv/'Exportar/juego.sh').read_text()
    assert pasos.count(inicio) == pasos.count(corte) == 1
    subprocess.run(['bash', '-e'], input=pasos.split(corte)[0].replace(inicio, f'D="{d}"'),
                   text=True, cwd=raiz, check=True)
    subprocess.run(['node', pruebas/'mallas.cjs', raiz], cwd=d, check=True)
    compara(d)
    subprocess.run(['node', tv/'PruebaFluidez/capas.cjs', d], cwd=d, check=True)
    subprocess.run(['node', tv/'PruebaFluidez/tira.cjs', d], cwd=d, check=True)
    subprocess.run(['node', tv/'PruebaFluidez'/'pasos.cjs'], cwd=d, check=True)
    subprocess.run(["node", tv/"PruebaFluidez/dragon.cjs"], cwd=d, check=True)
    subprocess.run(['node', tv/'PruebaFluidez/metal-viajes.cjs', d], cwd=d, check=True)
    subprocess.run(['node', tv/'PruebaFluidez/filas.cjs'], cwd=d, check=True)
    persistencia(d)
