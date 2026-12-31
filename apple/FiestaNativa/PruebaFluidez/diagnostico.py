# Sólo el tipo de cierre y los símbolos. No volcar el informe ni datos del usuario.
import json,pathlib,sys
etiqueta = sys.argv[2]
for f in (pathlib.Path.home()/'Library/Logs/DiagnosticReports').glob('FiestaNativa*.ips'):
    if f.stat().st_mtime < int(sys.argv[1]): continue
    try:
        datos=json.loads(f.read_text().split('\n',1)[1])
        e=datos.get('exception',{}); t=datos.get('termination',{})
        print(etiqueta, 'DIAGNÓSTICO',e.get('type'),e.get('signal'),t.get('namespace'),t.get('code'))
        for h in datos.get('threads',[]):
            if h.get('triggered'):
                for marco in h.get('frames',[])[:12]:
                    print(etiqueta, 'TRAZA',str(marco.get('symbol',''))[:140],marco.get('imageOffset'))
    except (OSError,ValueError,IndexError):
        print(etiqueta, 'DIAGNÓSTICO no disponible')
