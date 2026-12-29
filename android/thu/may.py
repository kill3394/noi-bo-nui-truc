# Máy chủ giả: trang app tổng trong kho, lịch tem ở /hsd (chuyển hướng giống Apps Script), bản mới ở /app/
import http.server, os, sys
F, KHO, RA = sys.argv[1:4]
class H(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        self.rfile.read(int(self.headers.get('Content-Length', 0)))
        self.send_response(302); self.send_header('Location', '/kq-ykien' if self.path == '/ykien' else '/kq'); self.send_header('Content-Length', '0'); self.end_headers()
    def do_GET(self):
        if self.path == '/kq-ykien':
            y = F.replace('lich.json', 'ykien.json')
            b = open(y, 'rb').read() if os.path.exists(y) else b'{"ok":true,"luc":0,"yKien":0,"binhLuan":0}'
            self.send_response(200); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b); return
        if self.path != '/kq': return super().do_GET()
        b = open(F, 'rb').read() if os.path.exists(F) else b'{"ok":true,"tem":[]}'
        self.send_response(200); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def translate_path(self, p):
        p = p.split('?')[0].split('#')[0].lstrip('/')
        return os.path.join(RA if p.startswith('app/') else KHO, p)
http.server.ThreadingHTTPServer(('0.0.0.0', 8080), H).serve_forever()
