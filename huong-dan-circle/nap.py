#!/usr/bin/env python3
"""Nạp một tài liệu vào app: python3 nap.py tai-lieu/<mã>  (link app lấy từ link.txt)
python3 nap.py tai-lieu/file-goc.json nạp mọi mục trong file .json (mục chỉ mở file gốc)
Bài có "kin":1 cần mã xem (Sheet, tab Mã xem); hình của bài kín có mã bắt đầu bằng kin/
Mã hình = <mã tài liệu>/<8 ký tự băm>, nên đổi hình là điện thoại tự lấy hình mới."""
import base64,hashlib,json,pathlib,subprocess,sys,tempfile
G=pathlib.Path(__file__).parent
LOAI={'.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.mp4':'video/mp4'}
def dong_goi(T):
    t=json.loads((T/'tai-lieu.json').read_text()); h={}
    def ma(f):
        b=(T/'hinh'/f).read_bytes(); m=('kin/' if t.get('kin') else '')+t['ma']+'/'+hashlib.sha256(b).hexdigest()[:8]
        h[m]={'loai':LOAI[pathlib.Path(f).suffix],'dl':base64.b64encode(b).decode()}; return m
    if t.get('bia'): t['bia']=ma(t['bia'])  # mục chỉ có link không có hình
    for b in t['buoc']:
        for x in b['hinh']:
            x['wh']=[int(v) for v in subprocess.check_output(['identify','-format','%w %h',str(T/'hinh'/x['ma'])]).split()]
            x['ma']=ma(x['ma'])
            if x.get('video'): x['video']=ma(x['video'])
    for c in t.get('cau',[]):
        if c.get('hinh'): c['hinh']=ma(c['hinh'])
    return t,h
if __name__=='__main__':
    link=(G/'link.txt').read_text().strip(); khoa=(G/'khoa-nap.txt').read_text().strip()
    def gui(o):
        with tempfile.NamedTemporaryFile('w',suffix='.json') as f:
            json.dump({**o,'khoa':khoa},f); f.flush()
            r=subprocess.run(['curl','-sSL','--data-binary','@'+f.name,'-H','Content-Type: text/plain',link],capture_output=True,text=True).stdout
        if '"ok":true' not in r: sys.exit('Lỗi nạp: '+r[:300])
    if sys.argv[1].endswith('.json'): bai=[(t,{}) for t in json.loads(pathlib.Path(sys.argv[1]).read_text())]
    else: bai=[dong_goi(pathlib.Path(sys.argv[1]))]
    for t,h in bai:
      for m,x in h.items(): gui({'type':'naphinh','ma':m,'tl':t['ma'],**x}); print('hình',m,x['loai'])
      gui({'type':'nap','tl':t}); print('xong',t['ten'])
