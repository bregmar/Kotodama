"""Corre un minijuego en la web y guarda fotos. Uso: compara.py carpeta_del_juego carpeta_de_salida juego jugadores segundos,segundos"""
import http.server, json, os, subprocess, sys, tempfile, threading, time
juego, sal = map(os.path.abspath, sys.argv[1:3]); Q = json.dumps({'juego': sys.argv[3], 'n': int(sys.argv[4]), 'bi': int(os.environ.get('BI', 0)), 't': [float(x) for x in sys.argv[5].split(',')]}).encode(); os.makedirs(sal, exist_ok=True); aqui = os.path.dirname(os.path.abspath(__file__)); fin = threading.Event()
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=juego, **k)
    def do_POST(s):
        n = int(s.headers.get('Content-Length', 0)); b = s.rfile.read(n); s.send_response(204); s.end_headers()
        if s.path.startswith('/foto'): open(os.path.join(sal, 'web-%s-%s.png' % (sys.argv[3], s.path.split('?')[1])), 'wb').write(b)
        elif s.path.startswith('/volcado'): open(os.path.join(sal, 'tablero.bin' if 'bin' in s.path else 'tablero.json'), 'wb').write(b); print(s.path, n, flush=True)
        else:
            t = b.decode('utf8', 'replace'); print(t[:9000], flush=True)
            if t.startswith('FIN'): fin.set()
    def do_GET(s):
        if s.path.split('?')[0] == '/fiesta-japon.html':
            b = open(os.path.join(juego, 'fiesta-japon.html'), 'rb').read(); i = b.index(b'src="vendor/three.js'); j = b.index(b'</script>', i) + 9
            b = b[:j] + b'<script>window.COMPARA=' + Q + b';window.LUCES=' + json.dumps(open(os.environ['LUCES']).read() if os.environ.get('LUCES') else '').encode() + b'/*luces.js*/;' + open(os.path.join(aqui, 'encuadre.js'), 'rb').read() + open(os.path.join(aqui, 'compara.js'), 'rb').read() + b'</script>' + b[j:]
            s.send_response(200); s.send_header('Content-Type', 'text/html; charset=utf-8'); s.send_header('Content-Length', str(len(b))); s.end_headers(); s.wfile.write(b)
        else: super().do_GET()
    def log_message(s, *a): pass
S = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=S.serve_forever, daemon=True).start()
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
    p = subprocess.Popen(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '--headless=new', '--use-angle=metal', '--mute-audio', '--no-first-run', '--window-size=1920,1080', '--user-data-dir=' + d, f'http://127.0.0.1:{S.server_port}/fiesta-japon.html' + ('' if sys.argv[3] == 'tablero' else '?auto')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    ok = fin.wait(100); p.terminate(); p.wait(10)
print('terminado' if ok else 'SIN TERMINAR')
