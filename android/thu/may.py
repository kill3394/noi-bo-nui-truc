# Máy chủ giả trả lịch tem, có chuyển hướng giống Apps Script. Đổi lịch bằng cách ghi file lich.json
import http.server, json, os, sys
F = sys.argv[1]
class H(http.server.BaseHTTPRequestHandler):
    def do_POST(self):
        self.rfile.read(int(self.headers.get('Content-Length', 0)))
        self.send_response(302); self.send_header('Location', '/kq'); self.send_header('Content-Length', '0'); self.end_headers()
    def do_GET(self):
        b = open(F, 'rb').read() if os.path.exists(F) else b'{"ok":true,"tem":[]}'
        self.send_response(200); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
http.server.ThreadingHTTPServer(('0.0.0.0', 8080), H).serve_forever()
