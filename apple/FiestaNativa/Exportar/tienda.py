"""Habla con App Store Connect: registra el identificador de la app, da el equipo y dice si la ficha ya existe.
Lee ASC_KEY_ID, ASC_ISSUER_ID y ASC_KEY_PATH del entorno y nunca los escribe en pantalla.
Uso: tienda.py preparar jp.kotodama.fiestanativa  ->  escribe equipo=… en $GITHUB_OUTPUT
     tienda.py grupo jp.kotodama.fiestanativa     ->  grupo interno de TestFlight con el dueño de la cuenta; dice el estado de las versiones"""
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


def grupo(ident):
    app = exacto(pide('apps?limit=200&filter[bundleId]=' + urllib.parse.quote(ident))['data'], 'bundleId', ident)
    if not app:
        sys.exit('::error::No existe la ficha de la app')
    a = app['id']
    g = next((x for x in pide(f'apps/{a}/betaGroups?limit=50')['data'] if x['attributes'].get('isInternalGroup')), None)
    if not g:
        g = pide('betaGroups', {'data': {'type': 'betaGroups',
                 'attributes': {'name': 'Casa', 'isInternalGroup': True, 'hasAccessToAllBuilds': True},
                 'relationships': {'app': {'data': {'type': 'apps', 'id': a}}}}})['data']
        print('Grupo interno creado.')
    dueno = next(x for x in pide('users?limit=200')['data'] if 'ACCOUNT_HOLDER' in x['attributes']['roles'])['attributes']
    correo = dueno['username']
    print('::add-mask::' + correo)
    ya = [x['attributes'].get('email') or '' for x in pide(f"betaGroups/{g['id']}/betaTesters?limit=200")['data']]
    if correo.lower() not in [x.lower() for x in ya]:
        pide('betaTesters', {'data': {'type': 'betaTesters',
             'attributes': {'email': correo, 'firstName': dueno['firstName'], 'lastName': dueno['lastName']},
             'relationships': {'betaGroups': {'data': [{'type': 'betaGroups', 'id': g['id']}]}}}})
        print('Dueño de la cuenta agregado como probador.')
    r = pide(f'builds?filter[app]={a}&sort=-uploadedDate&limit=5&include=buildBetaDetail')
    detalle = {x['id']: x['attributes'].get('internalBuildState') for x in r.get('included') or []}
    for b in r['data']:
        d = (b['relationships']['buildBetaDetail'].get('data') or {}).get('id')
        print('Versión', b['attributes']['version'], b['attributes']['processingState'], detalle.get(d))
    # Estado de la invitación, sin escribir nombres ni correos (el registro es público).
    for x in pide(f"betaGroups/{g['id']}/betaTesters?limit=200")['data']:
        print('Probador', x['attributes'].get('state'), x['attributes'].get('inviteType'))
        if x['attributes'].get('state') in ('INVITED', 'NOT_INVITED'):
            pide('betaTesterInvitations', {'data': {'type': 'betaTesterInvitations', 'relationships': {
                'app': {'data': {'type': 'apps', 'id': a}}, 'betaTester': {'data': {'type': 'betaTesters', 'id': x['id']}}}}})
            print('Invitación enviada otra vez.')
    print('Versiones del grupo', [x['attributes']['version'] for x in pide(f"betaGroups/{g['id']}/builds?limit=10")['data']],
          'todas:', g['attributes'].get('hasAccessToAllBuilds'))
    # Las subidas que Apple rechaza no salen como versión: aquí se ve el motivo.
    for s in pide(f'apps/{a}/buildUploads?limit=5')['data']:
        at = s['attributes']
        e = at.get('state') or {}
        print('Subida', at.get('cfBundleShortVersionString'), at.get('cfBundleVersion'), e.get('state'))
        for clase in ('errors', 'warnings', 'infos'):
            for m in e.get(clase) or []:
                print('  ', clase, m.get('code'), m.get('description'))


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
    orden = {'preparar': preparar, 'grupo': grupo}.get(sys.argv[1] if len(sys.argv) == 3 else '')
    if orden:
        orden(sys.argv[2])
    else:
        sys.exit(__doc__)
