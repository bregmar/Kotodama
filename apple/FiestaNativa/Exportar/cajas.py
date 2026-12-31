"""Compara la página de la app con Chrome, caja por caja. Uso: cajas.py juego volcado.json salida.png"""
import http.server, json, os, re, subprocess, sys, tempfile, threading
juego, vol, sal = map(os.path.abspath, sys.argv[1:4]); V = json.load(open(vol)); fin = threading.Event(); R = {}
JS = """<script>addEventListener('load',()=>{document.querySelectorAll('[data-st]').forEach(e=>e.scrollTop=+e.dataset.st);document.querySelectorAll('*').forEach(e=>{e.style.setProperty('animation','none','important');e.style.setProperty('transition','none','important')});setTimeout(()=>{const r={};document.querySelectorAll('[data-kid]').forEach(e=>{const b=e.getBoundingClientRect();r[e.dataset.kid]=[b.left,b.top,b.width,b.height,e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.getAttribute('class')?'.'+e.getAttribute('class').trim().split(/\\s+/).join('.'):''),getComputedStyle(e).display,e.parentElement&&e.parentElement.dataset.kid]});fetch('/cajas',{method:'POST',body:JSON.stringify(r)})},300)})</script>"""
css = '*{font-family:ui-rounded,system-ui!important}' if False else ''
P = ('<!DOCTYPE html>' + V['html'].replace('</head>', '<link rel="stylesheet" href="/pagina.css"><style>%s</style>%s</head>' % (css, JS), 1)).encode()
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=os.path.join(juego, '../../../..'), **k)
    def do_POST(s): R.update(json.loads(s.rfile.read(int(s.headers['Content-Length'])))); s.send_response(204); s.end_headers(); fin.set()
    def do_GET(s):
        if s.path in ('/', '/pagina.css'):
            b = P if s.path == '/' else open(os.path.join(juego, 'pagina.css'), 'rb').read().replace(b'"M PLUS Rounded 1c"', b'"SF Pro Rounded","M PLUS Rounded 1c"').replace(b"'M PLUS Rounded 1c'", b"ui-rounded").replace(b"'Baloo 2'", b"ui-rounded").replace(b'"Baloo 2"', b"ui-rounded")
            s.send_response(200); s.send_header('Content-Type', 'text/html; charset=utf-8' if s.path == '/' else 'text/css; charset=utf-8'); s.send_header('Content-Length', str(len(b))); s.end_headers(); s.wfile.write(b)
        else: super().do_GET()
    def log_message(s, *a): pass
S = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=S.serve_forever, daemon=True).start()
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
    subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '--headless=new', '--hide-scrollbars', '--mute-audio', '--no-first-run', '--window-size=1280,807', '--virtual-time-budget=4000', '--screenshot=' + sal, '--user-data-dir=' + d, 'http://127.0.0.1:%d/' % S.server_port], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=60)
fin.wait(5); A = V['cajas']; mal = {}; n = 0
for k, w in R.items():
    if k not in A or w[5] == 'none' or w[2] * w[3] == 0 and A[k][2] * A[k][3] == 0: continue
    
    if re.match(r'(path|rect|g|circle|ellipse|line|poly|text|tspan|use|defs|stop|lin|rad|clip|mask|html|sym)', w[4]) and 'svg' not in w[4][:3]: continue
    n += 1; e = max(abs(A[k][i] - w[i]) for i in range(4))
    if e > 3: mal[k] = e
raiz = [k for k in mal if R[k][6] not in mal]
print('%d cajas, %d distintas (>3 px), %d de origen' % (n, len(mal), len(raiz)))
for k in raiz[:int(sys.argv[4]) if len(sys.argv) > 4 else 40]: print(R[k][4][:70], R[k][5], 'app', [round(x) for x in A[k]], 'web', [round(x) for x in R[k][:4]])
