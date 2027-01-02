# HSD: báo cáo ảnh theo ngày chụp, giữ ảnh của tem đã dùng hết hoặc huỷ. Ra hsd-moi.html, nang15.json
import json,re,sys
H0=open('/tmp/hs.html').read()
hs=[
("loc:'all',nguoi","loc:'co',nguoi"),
("ANH.loc=s.kieu==='thang'?'co':'all';","ANH.loc='co';"),
("if(b.anh)b.anh=b.anh.filter(function(x){return x.m!==ma});if(b.viec)b.viec=b.viec.filter(function(v){return v.m!==ma});b.luc=0}","if(b.viec)b.viec=b.viec.filter(function(v){return v.m!==ma||(b.anh||[]).some(function(x){return x.m===ma})});b.luc=0}"),
("'<h3>Tem đã dán và ảnh</h3>'","'<h3>Tem chụp ngày '+ng.slice(8)+'/'+ng.slice(5,7)+'</h3>'"),
("Ngày này không có tem nào đang dùng.","Ngày này không có tem nào được chụp."),
("thì tem cũ được đóng và xoá ảnh đi kèm.","thì tem cũ được đóng, ảnh vẫn xem được trong báo cáo theo ngày chụp."),
]
hgs=[
("function anhXoaTem_(ma) {\n  anhGhiDong_(ma);\n","function anhXoaTem_(ma) {\n  anhGhiDong_(ma);\n  if (ANH_GIU) return 0;\n"),
("const anhDongRoi_ = st","const ANH_GIU = true; // giữ ảnh của tem đã dùng hết hoặc huỷ để báo cáo ngày nào đủ tem chụp ngày đó; false: đóng tem là xoá ảnh\nconst anhDongRoi_ = st"),
("if (anhDongRoi_(s)) { dong[id] = 1; return; }","if (anhDongRoi_(s) && !(ANH_GIU && chup[id])) { dong[id] = 1; return; }"),
("if (n.indexOf(dau) === 0) ngay[n] = 1;","if (n.indexOf(dau) === 0 && !anhDongRoi_(s)) ngay[n] = 1;"),
]
hs+=[("Ảnh đi kèm cũng bị xoá.","Ảnh vẫn xem được trong báo cáo ảnh."),
("Tem dùng hết hoặc huỷ bỏ thì ảnh đi kèm bị xoá.","Báo cáo xếp theo ngày chụp, tem dùng hết hoặc huỷ bỏ rồi thì ảnh vẫn nằm ở ngày đó."),
]
def ap(s,ps):
    for a,b in ps:
        assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
    return s
open('/root/w/hsd-moi.html','w').write(ap(H0,hs))
S='/mnt/project-files/anh-doi-chieu/AnhViecHSD.gs';g=open(S).read()
if 'ANH_GIU' not in g: open('AnhViecHSD.gs','w').write(ap(g,hgs))
json.dump({'hsd':hs,'hgs':hgs},open('nang15.json','w'),ensure_ascii=False,indent=1)
