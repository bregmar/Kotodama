# Sólo el tipo de cierre y los símbolos. No volcar el informe ni datos del usuario.
import json,pathlib,sys,re,subprocess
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

# En CI el simulador puede terminar sin generar .ips. Registrar sólo
# los códigos de terminación de la app presentes en los mensajes de tvOS.
if len(sys.argv)>3:
    consulta = '(process == "runningboardd" OR process == "SpringBoard" OR process == "launchd_sim") AND eventMessage CONTAINS[c] "jp.kotodama.fiestanativa"'
    try:
        salida = subprocess.run(['xcrun','simctl','spawn',sys.argv[3],'log','show','--style','compact',
                                 '--last','3m','--predicate',consulta],
                                text=True,capture_output=True,timeout=20,check=True).stdout
        tipos = set(re.findall(r'(?i)\b(?:SIG(?:ABRT|SEGV|BUS|KILL|TERM|TRAP|ILL|FPE|PIPE)|jetsam|watchdog|EXC_[A-Z_]+|0x8badf00d|(?:code|signal|status)[=: ]+\d+)\b',salida))
        print(etiqueta, 'ESTADO TV', sorted(tipos)[:16])
    except (OSError, subprocess.SubprocessError):
        print(etiqueta, 'estado de tvOS no disponible')
