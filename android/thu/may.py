# Máy chủ giả: trang app tổng trong kho, lịch tem ở /hsd (chuyển hướng giống Apps Script), bản mới ở /app/
import http.server, os, sys
F, KHO, RA = sys.argv[1:4]
class H(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        than = self.rfile.read(int(self.headers.get('Content-Length', 0)))
        self.send_response(302); self.send_header('Location', '/kq-tag' if b'tagxem' in than else '/kq-ykien' if self.path == '/ykien' else '/kq'); self.send_header('Content-Length', '0'); self.end_headers()
    def do_GET(self):
        if self.path in ('/kq-ykien', '/kq-tag'):
            y = F.replace('lich.json', self.path[4:] + '.json')
            b = open(y, 'rb').read() if os.path.exists(y) else b'{"ok":true,"tag":[]}' if self.path == '/kq-tag' else b'{"ok":true,"luc":0,"yKien":0,"binhLuan":0}'
            self.send_response(200); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b); return
        if self.path == '/' and os.path.exists(F.replace('lich.json', 'thu-anh')): # trang thử máy ảnh và chọn ảnh
            b = '''<meta charset=utf-8><meta name=viewport content="width=device-width"><body style="margin:0;font:30px sans-serif">
<div id=k style="height:10vh" onclick="e.click()">CHUA CO ANH</div><button style="width:100%;height:20vh" onclick="n.click()">CHON NHIEU</button><button style="width:100%;height:30vh" onclick="c.click()">CHUP</button><button style="width:100%;height:30vh" onclick="d.click()">CHON</button>
<input id=n type=file accept="image/*" multiple hidden onchange=y(this)><input id=c type=file accept="image/*" capture=environment hidden onchange=x(this)><input id=d type=file accept="image/*" hidden onchange=x(this)><input id=e type=file accept=".xlsx" hidden onchange=z(this)>
<script>async function z(e){try{const b=await e.files[0].arrayBuffer();fetch('/bao-tep-'+b.byteLength)}catch(r){fetch('/bao-tep-loi-'+encodeURIComponent(r))}}
async function y(e){const f=[...e.files];let t=f.length;try{for(const a of f){const b=await createImageBitmap(a);t+='_'+b.width+'.'+a.lastModified}}catch(r){t+='_LOI_'+f.map(a=>a.size+'.'+a.type+'.'+a.lastModified).join('_')+encodeURIComponent(r+'|'+await f[0].arrayBuffer().then(b=>'doc '+b.byteLength,e=>e+''))+navigator.userAgent.match(/Chrome.[0-9]+/)[0]}k.textContent=t;fetch('/bao-nhieu-'+t)}
async function x(e){try{const b=await createImageBitmap(e.files[0]);k.textContent='NHAN ANH '+(b.width>9);fetch('/bao-anh-'+b.width+'x'+b.height)}catch(r){k.textContent='LOI '+r}}</script>'''.encode()
            self.send_response(200); self.send_header('Content-Type', 'text/html'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b); return
        thu = [k for k in ('luu', 'huy') if os.path.exists(F.replace('lich.json', 'thu-' + k))]
        if self.path == '/' and thu: # trang thử lưu, chia sẻ, sao chép ảnh (luu) hoặc widget chụp hủy (huy)
            b = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), thu[0] + '.html'), 'rb').read()
            self.send_response(200); self.send_header('Content-Type', 'text/html'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b); return
        if self.path != '/kq': return super().do_GET()
        b = open(F, 'rb').read() if os.path.exists(F) else b'{"ok":true,"tem":[]}'
        self.send_response(200); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def translate_path(self, p):
        p = p.split('?')[0].split('#')[0].lstrip('/')
        return os.path.join(RA if p.startswith('app/') else KHO, p)
http.server.ThreadingHTTPServer(('0.0.0.0', 8080), H).serve_forever()
