# Đóng dấu giờ, ngày, địa chỉ quán lên ảnh (dauanh.js của app tổng). Ra hsd-moi.html, cl-moi.html, nang13.json
import json
H0=open('/tmp/hs.html').read();C0=open('/tmp/cs.html').read()
DAU="""function anhCo(){return window.DauAnh?DauAnh.oQuan(3000):Promise.resolve(false)}
function anhSan(){if(window.DauAnh)DauAnh.san(true)}
function anhDau(bm,luc,co,o){
  if(!window.DauAnh||!luc)return {c:bm,f:1,m:'0000'};
  var k=Math.min(1,1280/Math.max(bm.width,bm.height)),w=Math.max(1,Math.round(bm.width*k)),h=Math.max(1,Math.round(bm.height*k)),c=document.createElement('canvas'),x=c.getContext('2d'),H=h;
  var r=DauAnh.khung(x,w,h,luc,co),tren=Math.max(0,r.y-Math.min(w,h)/900*52),sach=tren;
  if(o!==undefined&&(o?(o[1]+o[3])*h:h)>tren){H=Math.ceil(h+h-r.y);for(var i=0;i<4;i++){r=DauAnh.khung(x,w,H,luc,co);H=Math.ceil(h+H-r.y)}sach=h}
  c.width=w;c.height=H;x.fillStyle='#1c1c1c';x.fillRect(0,0,w,H);x.drawImage(bm,0,0,w,h);DauAnh.ve(x,w,H,luc,co);
  return {c:c,f:h/H,m:'1'+('00'+Math.min(999,Math.floor(sach/H*1000))).slice(-3)};
}
"""
def chon(ma):
    return [
("function anhChon(f%s){\n"%ma, DAU+"function anhChon(f,ma,luc,co){\n  if(luc===undefined)luc=Date.now();if(co===undefined)co=anhCo();\n"),
("anhMo(f).then(function(bm){\n    var a=anhThu(bm,1280,.62);if(a.length>6e5)a=anhThu(bm,1024,.5);\n    var u='a'+Date.now().toString(36)+Math.random().toString(36).slice(2,10)+'0000';",
 "Promise.all([anhMo(f),co]).then(function(kq){\n    var bm=kq[0];if(typeof anhTruocLuu==='function')g.them=anhTruocLuu(bm,ma);\n    var t=g.them,d=anhDau(bm,luc,kq[1]===true,t?t.o:undefined),a=anhThu(d.c,1280,.62);if(a.length>6e5)a=anhThu(d.c,1024,.5);\n    if(t&&d.c!==bm){t.o=anhDoiO(t.o,d.f);t.ca=anhThu(bm,1280,.62)}\n    var u='a'+Date.now().toString(36)+(Math.random().toString(36)+'00000000').slice(2,10)+d.m;"),
("nho:anhThu(bm,400,.55)};\n    if(typeof anhTruocLuu==='function')g.them=anhTruocLuu(bm,ma);\n","nho:anhThu(d.c,400,.55)};\n"),
('<script src="https://so2nuitruc.github.io/noi-bo-nui-truc/lui.js"></script>','<script src="https://so2nuitruc.github.io/noi-bo-nui-truc/dauanh.js" onload="window.DauAnh&&DauAnh.san()"></script><script src="https://so2nuitruc.github.io/noi-bo-nui-truc/lui.js"></script>'),
("if(a==='chup'){ANH.dang=ma;","if(a==='chup'){anhSan();ANH.dang=ma;"),
]
hs=chon('')+[
("  var ma=ANH.dang,v=ANH.viec[ma];if(!f||!v)return;\n  var g=","  ma=ma||ANH.dang;var v=ANH.viec[ma];if(!f||!v)return;\n  var g="),
("function truocMay(k){","function truocMay(k){anhSan();"),
("luc:Date.now()};render()}).catch","luc:luc,co:co};render()}).catch"),
("TRUOC.dang='';f=e.target.files[0];if(!f)return;","TRUOC.dang='';f=e.target.files[0];if(!f)return;var luc=Date.now(),co=anhCo();"),
("anhChon(g.a.f);","anhChon(g.a.f,id,g.a.luc,g.a.co);"),
("function anhTruocLuu(bm,ma){","function anhDoiO(o,f){return o&&[o[0],o[1]*f,o[2],o[3]*f,o[4]*f]}\nfunction anhTruocLuu(bm,ma){"),
("tem:t.tem,o:t.o}]","tem:t.tem,o:t.o,ca:t.ca}]"),
(".then(function(bm){gui(anhTruocLuu(bm,v[1]))})",""".then(function(bm){
    var m=/1([0-9]{3})$/.exec(u),f=m?m[1]/1000:1,c=bm,t;
    if(m){c=document.createElement('canvas');c.width=bm.width;c.height=Math.max(1,Math.floor(bm.height*f));c.getContext('2d').drawImage(bm,0,0)}
    t=anhTruocLuu(c,v[1]);if(m){t.o=anhDoiO(t.o,c.height/bm.height);t.ca=anhThu(c,1280,.85)}gui(t)})"""),
]
cl=chon(',ma')+[
("r.onload=function(){var m=","r.onload=function(){f.luc=f.lastModified&&Date.now()-f.lastModified>12e4?f.lastModified:0;var m="),
(".sort();ok(m.length?",".sort();if(m.length)f.luc=Date.parse(m[0].slice(0,10).replace(/:/g,'-')+'T'+m[0].slice(11)+'+07:00')||0;ok(m.length?"),
("return anhChon(f,ma)}","return anhChon(f,ma,f.luc||0,false)}"),
]
hgs=[
("  let chu = null;\n  try {\n    const b64 = String(r.tem || '');","""  // Ảnh đã in giờ (mã ảnh không kết thúc bằng 0000) thì chỉ đọc bản sạch máy gửi kèm, không đọc nhầm giờ in thành chữ trên tem
  const laAnh = x => x.length < 2e6 && /^\\/9j\\/[A-Za-z0-9+\\/]+=*$/.test(x), ca = String(r.ca || '');
  const caTam = () => { if (laAnh(ca)) return Utilities.newBlob(Utilities.base64Decode(ca), 'image/jpeg', 'tem'); if (!/0000$/.test(u)) throw new Error('Thiếu ảnh sạch để đọc tem'); return DriveApp.getFileById(dong[8]).getBlob(); };
  let chu = null;
  try {
    const b64 = String(r.tem || '');"""),
("const blob = b64.length < 2e6 && /^\\/9j\\/[A-Za-z0-9+\\/]+=*$/.test(b64) ? Utilities.newBlob(Utilities.base64Decode(b64), 'image/jpeg', 'tem') : DriveApp.getFileById(dong[8]).getBlob();","const blob = laAnh(b64) ? Utilities.newBlob(Utilities.base64Decode(b64), 'image/jpeg', 'tem') : caTam();"),
("temSo_(temDoc_(DriveApp.getFileById(dong[8]).getBlob()), that","temSo_(temDoc_(caTam()), that"),
]
def ap(s,ps):
    for a,b in ps:
        assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
    return s
open('/root/w/hsd-moi.html','w').write(ap(H0,hs));open('/root/w/cl-moi.html','w').write(ap(C0,cl))
import os
S='/mnt/project-files/anh-doi-chieu/AnhViecHSD.gs';g=open(S).read()
if 'caTam' not in g: open('AnhViecHSD.gs','w').write(ap(g,hgs))
json.dump({'hsd':hs,'hgs':hgs,'cl':cl},open('nang13.json','w'),ensure_ascii=False,indent=1)
