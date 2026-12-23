# Serves the site to the browsers under test and keeps what they report. Test only.
import http.server, time, os, re, sys, json, threading, subprocess, urllib.parse
W = os.getcwd() + '/'; HERE = W + 'safari-test/' if os.path.isdir(W + 'safari-test') else W; OUT = os.environ.get('OUT', '/tmp/out/')
os.makedirs(OUT, exist_ok=True); LOCK = threading.Lock()
T = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png'}
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def send(self, b, t='text/plain'):
        self.send_response(200); self.send_header('Content-Type', t); self.send_header('Content-Length', str(len(b))); self.send_header('Cache-Control', 'no-store'); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        with LOCK: open(OUT + 'requests.txt', 'a').write(time.strftime('%H:%M:%S ') + self.path + '\n')
        u = urllib.parse.urlparse(self.path); p = u.path.lstrip('/')
        if p == 'shot':
            n = re.sub(r'[^\w-]', '_', urllib.parse.parse_qs(u.query)['n'][0]); dev = open('/tmp/device').read().split()
            f = OUT + dev[1] + '__' + n
            r = subprocess.run(['xcrun', 'simctl', 'io', dev[0], 'screenshot', f + '.png'], capture_output=True, text=True)
            self.send((r.stderr or 'ok').encode()); return
        real = p.startswith('real/')
        f = (W + p.split('/', 1)[1]) if p.startswith(('n/', 'real/')) else HERE + p
        if not os.path.isfile(f): self.send_response(404); self.end_headers(); return
        b = open(f, 'rb').read(); e = os.path.splitext(f)[1]
        if f == W + 'pages.js': b = b.decode().replace(')(location.hostname, location.pathname)', ")('sergiomsobral.github.io','/')").encode()
        if real and p == 'real/index.html': b = b.replace(b'</body>', b'<script src="/walk.js"></script></body>')
        self.send(b, T.get(e, 'application/octet-stream'))
    def do_POST(self):
        d = self.rfile.read(int(self.headers['Content-Length'])).decode()
        with LOCK: open(OUT + ('rects.txt' if self.path == '/rects' else 'results.txt'), 'a', encoding='utf-8').write(d + '\n')
        self.send(b'ok')
http.server.ThreadingHTTPServer(('127.0.0.1', 8746), H).serve_forever()
