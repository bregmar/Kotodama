# Toca los casos en Chrome y guarda el resumen.
import http.server, subprocess, sys, tempfile, threading
casos = open('casos.js').read(); fin = threading.Event()
P = '<body></body><script>' + casos + ''';(async()=>{const r={};for(const k in CASOS){const a=new OfflineAudioContext(2,48000,48000);CASOS[k](a,a.destination);const b=await a.startRendering();r[k]=resume(b.getChannelData(0),b.getChannelData(1))}fetch('/',{method:'POST',body:JSON.stringify(r)})})()</script>'''
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(s): s.send_response(200); s.send_header('Content-Type', 'text/html; charset=utf-8'); s.end_headers(); s.wfile.write(P.encode())
    def do_POST(s): open(sys.argv[1], 'wb').write(s.rfile.read(int(s.headers['Content-Length']))); s.send_response(200); s.end_headers(); fin.set()
    def log_message(s, *a): pass
S = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=S.serve_forever, daemon=True).start()
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
    c = subprocess.Popen(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '--headless=new', '--mute-audio', '--no-first-run', '--user-data-dir=' + d, 'http://127.0.0.1:%d/' % S.server_port], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); ok = fin.wait(30); c.terminate(); c.wait(5)
sys.exit(0 if ok else 1)
