# Sólo el tipo de cierre y los símbolos. No volcar el informe ni datos del usuario.
import json,pathlib,sys,re,subprocess
etiqueta = sys.argv[2]
carpeta=pathlib.Path.home()/'Library/Logs/DiagnosticReports'
carpetas=[carpeta,carpeta/'Retired']
if len(sys.argv)>3 and re.fullmatch(r'[0-9A-Fa-f-]{36}', sys.argv[3]):
    logs=pathlib.Path.home()/'Library/Developer/CoreSimulator/Devices'/sys.argv[3]/'data/Library/Logs'
    carpetas.extend([logs/'CrashReporter',logs/'DiagnosticReports'])
for f in (f for c in carpetas for f in c.glob('FiestaNativa*.ips')):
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
        # Nunca copiar un mensaje completo de runningboardd al informe.
        motivos=re.findall(r'(?i)\b(?:exit(?:ed)?|terminat(?:ed|ion)|signal|crash(?:ed)?|exception|exhausted|jetsam|killed|reason|watchdog|memory pressure|cpu limit|cpu usage|[a-z_]+_RESOURCE|[a-z_]+_GUARD|[0-9]+\s*MB|0x[0-9a-f]{8})\b',salida)
        print(etiqueta, 'MOTIVOS TV', sorted(set(motivos))[:25])
    except (OSError, subprocess.SubprocessError):
        print(etiqueta, 'estado de tvOS no disponible')

# Los registros del simulador son efímeros. Los dos desplazamientos de
# instrucción se traducen en el Mac que tiene los símbolos, nunca en la app.
if len(sys.argv)>4:
    import os,signal
    texto=pathlib.Path(sys.argv[4]).read_text(errors="replace")
    print(etiqueta,'TRAZA activa', 'KTV TRAZA lista' in texto)
    for linea in re.findall(r'KTV SENAL ((?:[0-9a-f]{16} ){3}[0-9a-f]{16})',texto):
        s,c,*puntos=[int(x,16) for x in linea.split()]
        print(etiqueta, 'TRAZA', signal.Signals(s).name, 'código', c)
        simbolos=pathlib.Path(os.getenv("RUNNER_TEMP","."))/"h/Build/Products/Release-appletvsimulator/FiestaNativa.app.dSYM/Contents/Resources/DWARF/FiestaNativa"
        locales=[hex(0x100000000+x) for x in puntos if x<0x20000000]
        locales += [hex(0x100000000+int(x,16)-1) for x in re.findall(r'KTV MARCO ([0-9a-f]{16})',texto)[:60]]
        objeto=simbolos.parents[4]/'FiestaNativa.app/FiestaNativa'
        if not simbolos.is_file(): simbolos=objeto
        if not locales or not simbolos.is_file(): continue
        try:
            traza=subprocess.run(["xcrun","atos","-arch","arm64","-o",str(simbolos),*locales],
                                 capture_output=True,text=True,timeout=10,check=True).stdout
            for l in traza.splitlines():
                if l.startswith("0x"): continue
                print(etiqueta, 'TRAZA', re.sub(r'/[^ ]+/', '', l)[:180])
        except (OSError,subprocess.SubprocessError): pass
        if objeto.is_file():
            import bisect
            try:
                tabla=subprocess.run(["xcrun","nm","-n",str(objeto)],capture_output=True,text=True,check=True,timeout=15).stdout
                funciones=sorted((int(k,16),f) for k,f in re.findall(r"^([0-9a-f]+) [tT] (\S+)$",tabla,re.M))
                posiciones=[x for x,_ in funciones]
                for x in locales:
                    i=bisect.bisect_right(posiciones,int(x,16))-1
                    if i>=0 and int(x,16)-posiciones[i]<65536:
                        print(etiqueta,"TRAZA local",funciones[i][1][:130])
            except (OSError,subprocess.SubprocessError): pass
