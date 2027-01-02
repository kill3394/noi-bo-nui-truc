# HSD báo cáo ảnh: tách hai mục Chưa check xong và Tem đúng. Ra hsd-moi.html, nang16.json
import json
H0=open('/tmp/hs.html').read()
hs=[
("loc:'co',nguoi","loc:'xem',nguoi"),
("ANH.loc='co';","ANH.loc='xem';ANH.giu={};"),
("else if(a==='loc'){ANH.loc=b.dataset.v;anhVe()}","else if(a==='loc'){ANH.loc=b.dataset.v;ANH.giu={};anhVe()}"),
(".hetd .hetm{flex:none",".anhk.muc{margin-bottom:10px}.anhb .anhk.muc button[data-v=xem],.anhb .anhk.muc button[data-v=dung]{flex:1 1 47%;min-height:48px;font-weight:700;font-size:15px}.anhb .anhk.muc button.on[data-v=dung]{background:#1f8a4c;color:#fff}.hetd .hetm{flex:none"),
("  function can(v){return v.a.some(function(x){var c=temC(x);return c&&(TEMK[c]!=='ok'||temCu(x,v.ex))})}\n  if(ANH.loc!=='xem')ANH.giu={};\n",
"""  function xong(v){var x=v.a[v.a.length-1];return !!x&&(temDat(x,v.ex)||temC(x)!=='Sai'&&!ANH.mo[x.u]&&v.a.some(function(y){return temC(y)==='Đúng'&&temDat(y,v.ex)}))}
"""),
("return l==='co'?v.a.length:l==='ko'?!v.a.length:l==='xem'?can(v)||ANH.giu[v.m]:true}","return l==='ko'?!v.a.length:l==='all'?true:!!v.a.length&&(!!ANH.giu[v.m]||xong(v)===(l==='dung'))}"),
("h+=anhLocBar([['all','Tất cả',o.length],['co','Có ảnh',o.filter(function(v){return v.a.length}).length],['ko','Chưa có ảnh',o.filter(function(v){return !v.a.length}).length],['xem','Tem cần xem',o.filter(can).length]]);",
"var nx=o.filter(xong).length,na=o.filter(function(v){return v.a.length}).length;\n  h+=anhLocBar([['xem','Chưa check xong',na-nx],['dung','✓ Tem đúng',nx],['ko','Chưa có ảnh',o.length-na],['all','Tất cả',o.length]]).replace('\"anhk\"','\"anhk muc\"');"),
("""h+=nhom(hien,'h3')||'<p class="anhp">Không có tem nào trong nhóm này.</p>';""","""h+=nhom(hien,'h3')||'<p class="anhp">'+(ANH.loc==='xem'&&nx?'Đã check xong hết, xem lại ở mục ✓ Tem đúng.':'Không có tem nào trong nhóm này.')+'</p>';"""),
("if(TEMK[r.c]==='ok')ANH.vua[u]=Date.now();het()}","if(TEMK[r.c]==='ok'){ANH.vua[u]=Date.now();ANH.giu[v[1]]=1;anhRoi(v[1])}het()}"),
("delete ANH.luu[u];anhGhiKq(r);anhVe()}","delete ANH.luu[u];anhGhiKq(r);anhVe();if(k)anhRoi(k.dataset.ma)}"),
("function anhChayKiem(){","""/* tem vừa check xong: để dấu ĐẠT hiện một chút rồi chuyển sang mục kia, giữ nguyên chỗ đang nhìn */
function anhRoi(ma){
  setTimeout(function(){
    if(ANH.giu[ma]!==1)return;
    function ds(){return [].slice.call(document.querySelectorAll('.hsdb .the')).map(function(e){var m=e.querySelector('[data-ma]');return{e:e,m:m?m.dataset.ma:''}})}
    var l=ds(),i=0;while(i<l.length&&l[i].e.getBoundingClientRect().bottom<innerHeight*.35)i++;
    var y=l[i]&&l[i].e.getBoundingClientRect().top,neo=l[i]&&(l[i].m===ma&&l[i+1]?l[i+1].m:l[i].m);
    delete ANH.giu[ma];anhVe();
    Promise.resolve().then(function(){var t=ds().filter(function(x){return x.m===neo})[0];if(t&&neo)window.scrollBy(0,t.e.getBoundingClientRect().top-y)});
  },1500);
}
function anhChayKiem(){"""),
("if(s.molai){ANH.mo[s.molai]=1;","if(s.molai){var tm=b.closest('.the');tm=tm&&tm.querySelector('[data-ma]');if(tm)ANH.giu[tm.dataset.ma]=2;ANH.mo[s.molai]=1;"),
("rồi bấm Tem đúng hoặc Tem sai.","rồi bấm Tem đúng hoặc Tem sai. Tem đã đúng tự chuyển sang mục ✓ Tem đúng, mục Chưa check xong chỉ còn tem cần làm."),
]
def ap(s,ps):
    for a,b in ps:
        assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
    return s
open('/root/w/hsd-moi.html','w').write(ap(H0,hs))
json.dump({'hsd':hs},open('nang16.json','w'),ensure_ascii=False,indent=1)
