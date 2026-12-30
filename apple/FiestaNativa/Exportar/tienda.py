"""Habla con App Store Connect: registra el identificador de la app, da el equipo y dice si la ficha ya existe.
Lee ASC_KEY_ID, ASC_ISSUER_ID y ASC_KEY_PATH del entorno y nunca los escribe en pantalla.
Uso: tienda.py preparar jp.kotodama.fiestanativa  ->  escribe equipo=… en $GITHUB_OUTPUT"""
import json, os, sys, time, urllib.error, urllib.parse, urllib.request
import jwt

RAIZ = 'https://api.appstoreconnect.apple.com/v1/'


def pide(ruta, datos=None):
    ahora = int(time.time())
    llave = open(os.environ['ASC_KEY_PATH']).read()
    ficha = jwt.encode({'iss': os.environ['ASC_ISSUER_ID'], 'iat': ahora, 'exp': ahora + 600, 'aud': 'appstoreconnect-v1'},
                       llave, algorithm='ES256', headers={'kid': os.environ['ASC_KEY_ID']})
    r = urllib.request.Request(RAIZ + ruta, data=json.dumps(datos).encode() if datos else None,
                               headers={'Authorization': 'Bearer ' + ficha, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r, timeout=60) as f:
            return json.load(f)
    except urllib.error.HTTPError as e:
        try:
            detalle = '; '.join(x.get('detail') or x.get('title', '') for x in json.load(e)['errors'])
        except Exception:
            detalle = ''
        sys.exit(f'::error::App Store Connect respondió {e.code}: {detalle}')


def exacto(lista, campo, valor):
    return next((x for x in lista if x['attributes'].get(campo) == valor), None)


def preparar(ident):
    q = urllib.parse.quote(ident)
    b = exacto(pide(f'bundleIds?filter[identifier]={q}&limit=200')['data'], 'identifier', ident)
    if not b:
        b = pide('bundleIds', {'data': {'type': 'bundleIds', 'attributes': {
            'identifier': ident, 'name': 'Kotodama Fiesta', 'platform': 'IOS'}}})['data']
        print('Identificador registrado:', ident)
    equipo = b['attributes']['seedId']
    print('::add-mask::' + equipo)
    with open(os.environ['GITHUB_OUTPUT'], 'a') as f:
        f.write(f'equipo={equipo}\n')
    if not exacto(pide(f'apps?filter[bundleId]={q}&limit=200')['data'], 'bundleId', ident):
        sys.exit('::error::Falta crear la ficha de la app en App Store Connect con el identificador ' + ident)
    print('La ficha de la app existe.')


if __name__ == '__main__':
    if sys.argv[1:2] == ['preparar'] and len(sys.argv) == 3:
        preparar(sys.argv[2])
    else:
        sys.exit(__doc__)
