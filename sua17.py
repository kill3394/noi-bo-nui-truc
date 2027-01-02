# Checklist: cập nhật lịch làm của một ngày, chỉ xếp lại việc chưa làm. Ra cl-moi.html, nang17.json
import json
C=open('/tmp/cs.html').read()
cl=[
("  applyOvr();\n  addBtp();\n","  applyCo();\n  applyOvr();\n  addBtp();\n"),
("    const i=exemptOf(S.staff,d),p=i<0?btpTay(d):S.staff[i];if(!p)return;",
 "    const i=exemptOf(S.staff,d),co=S.co&&S.co[d+'_btp'],p=i<0&&btpTay(d)||co&&S.staff[co[0][0]]||S.staff[i];if(!p)return;"),
("S.seed=p.seed||0;S.raw=","S.seed=p.seed||0;S.co=p.co||null;S.bo=p.bo||{};S.raw="),
("    if(c.to!==d)return;const p=","    if(((S.bo||{})[c.k]||c.to)!==d)return;const p="),
("function applyOvr(){\n",r"""const caD=(p,d)=>p.sh[d]||[1439,1439,'nghỉ theo lịch mới'];
/* S.co: người đã chốt cho từng việc sau khi cập nhật lịch một ngày, [[người],[chia thêm]] theo thứ tự nhân sự; S.goc: kết quả trước khi chỉnh tay */
function applyCo(){
  S.goc={};
  const so=l=>l.map(p=>S.staff.indexOf(p)),ra=l=>(l||[]).map(i=>S.staff[i]).filter(Boolean);
  S.res.forEach((sl,d)=>sl.forEach(s=>{const k=sid(d,s),v=S.co&&S.co[k];if(v){s.pick=ra(v[0]);s.ex=ra(v[1])}S.goc[k]=s.ex.length?[so(s.pick),so(s.ex)]:[so(s.pick)]}));
}
async function lichMoiNhat(d){
  const t=Date.now();
  for(let i=0;!(S.sync&&!SC&&S.sync.t>=t);i++){if(i>24||S.syncErr&&i>3)throw new Error('chưa tải được tiến độ mới nhất, thử lại giúp mình');await poll(2);if(!(S.sync&&S.sync.t>=t))await new Promise(r=>setTimeout(r,500))}
  if(!S.tkMoi||S.tkErr){await loadTasks();if(S.tkErr)throw new Error(S.tkErr)}
  return((await rpc('anhNgay',iso(addD(S.start,d))))||{}).anh||[];
}
/* tính thử: không đổi gì trên trang, trả về phần cần lưu và danh sách thay đổi */
function lichTinh(d,moi,anh){
  const cu={raw:S.raw,co:S.co,bo:S.bo,ovr:S.ovr,staff:S.staff,lab:S.lab,res:S.res,goc:S.goc},w=iso(S.start);
  const dx=x=>{const s=shp(x);return s?s[0]+'-'+s[1]:''},ten=x=>shp(x)?fmt(x):'nghỉ',tim={};
  moi.forEach(p=>{const k=nameKey(p.name);if(!tim[k])tim[k]=p});
  const raw=cu.raw.map(p=>({name:p.name,role:p.role,sh:p.sh.slice()})),co=new Set(raw.map(p=>nameKey(p.name))),ca=[],khac=new Set();
  raw.forEach(p=>{const m=tim[nameKey(p.name)];
    for(let e=0;e<7;e++){const v=m&&shp(m.sh[e])?m.sh[e]:'OFF';if(dx(v)===dx(p.sh[e]))continue;if(e!==d){if(!lk(e))khac.add(e);continue}ca.push({n:p.name,cu:ten(p.sh[d]),moi:ten(v)});p.sh[d]=v}});
  moi.forEach(m=>{const k=nameKey(m.name);if(co.has(k)||!okName(m.name))return;co.add(k);
    for(let e=0;e<7;e++)if(e!==d&&shp(m.sh[e])&&!lk(e))khac.add(e);
    if(!shp(m.sh[d]))return;raw.push({name:m.name,role:m.role,sh:m.sh.map((x,e)=>e===d?x:'OFF')});ca.push({n:m.name,cu:'chưa có trong lịch',moi:ten(m.sh[d])})});
  const coAnh=k=>anh.some(a=>a.m===k||String(a.m).startsWith(k+'/'))||Object.keys(S.con||{}).some(m=>m.startsWith(k+'/'))||[ANH.ds,ANH.gui].some(o=>Object.keys(o).some(m=>(m===k||m.startsWith(k+'/'))&&(o[m]||[]).length));
  const its=dayItems(d).filter(x=>x.has),lam=new Set(its.filter(x=>x.ok||x.why||coAnh(x.k)).map(x=>x.k));
  const tenP=l=>l.map(p=>p.name),truoc={},viec=[],bo={...cu.bo},so=p=>cu.staff.indexOf(p);
  cu.res[d].forEach(s=>truoc[s.gi===999?'btp':sid(d,s)]=s);
  its.forEach(x=>{const p=x.s.pick[0];if(x.s.cf==null||lam.has(x.k)||shp(raw[so(p)].sh[d]))return;
    let to=7;for(let e=d+1;e<7;e++)if(shp(raw[so(p)].sh[e])&&!lk(e)){to=e;break}
    bo[x.k]=to;viec.push({w:x.s.w,it:x.it+' (việc bù)',cu:[p.name],moi:to<7?[p.name+' làm vào '+DS[to]]:[]})});
  const nc={},m=cu.ovr.w===w?{...cu.ovr.m}:{},tay={};
  Object.keys(cu.goc).forEach(k=>{if(+k.split('_')[0]!==d)nc[k]=cu.goc[k]});
  Object.keys(cu.co||{}).forEach(k=>{if(/_btp$/.test(k)&&+k.split('_')[0]!==d)nc[k]=cu.co[k]});
  Object.keys(m).forEach(k=>{if(k.startsWith(d+'_')&&k!==d+'_btp'){tay[k]=1;delete m[k]}});
  const btp=truoc.btp,btpCo=btp&&lam.has(kid(d,btp,0));if(btpCo)nc[d+'_btp']=[[so(btp.pick[0])]];
  let thieu=0;
  try{
    S.raw=raw;S.co=nc;S.bo=bo;S.ovr={w,m,sc:cu.ovr.sc};build();
    const bi=btpCo?so(btp.pick[0]):-1,[ba,bb]=span(BTPW),hrs=S.staff.map(p=>p.sh.reduce((t,s)=>t+(s?(s[1]-s[0])/60:0),0)),wk=hrs.map(()=>0),rep={};
    S.res.forEach((sl,e)=>{if(e!==d)sl.forEach(s=>s.pick.forEach(p=>{const i=S.staff.indexOf(p);wk[i]+=LVW[s.t[5]];rep[i+'|'+s.gi]=(rep[i+'|'+s.gi]||0)+1}))});
    const V0=S.res[d].filter(s=>s.gi!==999).map(s=>{
      const k=sid(d,s),c=truoc[k],old=c?c.pick.map(so):[],[a,b]=span(s.w),el=s.el.map(p=>S.staff.indexOf(p)).filter(i=>i!==bi||b<=ba||a>=bb);
      const giu=!!c&&(lam.has(kid(d,s,0))||tay[k]&&old.length>0&&old.every(i=>el.includes(i)));
      if(giu&&tay[k]&&!lam.has(kid(d,s,0)))m[k]=cu.ovr.m[k];
      return{s,k,old,el,giu,f:capKey(s),pw:LVW[s.t[5]],n:s.t[2],pick:giu?old.slice():old.filter(i=>el.includes(i)).slice(0,s.t[2])}});
    const O={};V0.forEach(v=>v.el.forEach(i=>(O[i]=O[i]||new Set()).add(v.f)));
    const tai=()=>{const L={};V0.forEach(v=>v.pick.forEach(i=>L[i+'|'+v.f]=(L[i+'|'+v.f]||0)+v.pw));return L};
    const gia=()=>{const L=tai(),T={},R={};let c=0;
      V0.forEach(v=>{c+=Math.max(0,v.n-v.pick.length)*1e9;v.pick.forEach(i=>{T[i]=(T[i]||0)+v.pw;const r=i+'|'+v.s.gi;R[r]=(R[r]||0)+1;c+=(v.old.includes(i)?0:60)+20*((rep[r]||0)+R[r]-1)})});
      for(const k in L)c+=Math.max(0,L[k]-QUOTA)*1e5;
      for(const i in O){if(!T[i])c+=3000;O[i].forEach(f=>c+=40*(QUOTA-Math.min(QUOTA,L[i+'|'+f]||0))**2);c+=(wk[i]+(T[i]||0))/(hrs[i]||1)}
      return c};
    const tu=V0.filter(v=>!v.giu).sort((x,y)=>y.pw-x.pw||x.el.length-y.el.length||x.s.a-y.s.a);let g=gia();
    for(let q=0;q<8;q++){let doi=0;
      tu.forEach(v=>{for(let j=0;j<v.n&&j<=v.pick.length;j++){const c=v.pick[j];let tot=c;
        v.el.forEach(i=>{if(v.pick.some((x,y)=>x===i&&y!==j)||i===tot)return;v.pick[j]=i;const t=gia();if(t<g-1e-6){g=t;tot=i;doi=1}else if(tot===undefined)v.pick.length=j;else v.pick[j]=tot});
        if(tot===undefined)v.pick.length=j;else v.pick[j]=tot}});
      if(!doi)break}
    const L=tai();
    V0.forEach(v=>{const ex=v.giu?[]:v.pick.filter(i=>{if(L[i+'|'+v.f]<=QUOTA)return false;L[i+'|'+v.f]-=v.pw;return true});
      nc[v.k]=ex.length?[v.pick,ex]:[v.pick];thieu+=Math.max(0,v.n-v.pick.length);
      if(v.pick.slice().sort().join()!==v.old.slice().sort().join())viec.push({w:v.s.w,it:v.s.t[1][0],cu:v.old.map(i=>S.staff[i].name),moi:v.pick.map(i=>S.staff[i].name)})});
    const bm=S.res[d].find(s=>s.gi===999),b0=btp?tenP(btp.pick):[],b1=bm?tenP(bm.pick):[];
    if(b0.join()!==b1.join())viec.push({w:BTPW,it:BTP,cu:b0,moi:b1});
  }finally{Object.assign(S,cu)}
  viec.sort((a,b)=>span(a.w)[0]-span(b.w)[0]||span(a.w)[1]-span(b.w)[1]);
  return{d,w,ca,viec,giu:its.filter(x=>lam.has(x.k)).length,khac:[...khac].sort(),thieu,cur:{start:w,seed:S.seed,staff:raw,co:nc,bo},over:{w,m,sc:cu.ovr.sc||'window'}};
}
const lichSo=r=>JSON.stringify([r.ca,r.viec,r.giu,r.cur,r.over]);
async function lichLam(d,ghi){
  if(!S.own||lk(d)||S.lich&&S.lich.cho)return;
  const cu=S.lich,w=iso(S.start),con=()=>{if(iso(S.start)!==w||lk(d))throw new Error('ngày này vừa khóa hoặc tuần vừa đổi')};
  S.lich={d,w,cho:ghi?'Đang lưu lịch và việc mới…':'Đang đọc file Lịch làm và tiến độ mới nhất…'};render();
  try{
    if(Object.keys(S.dr).length)await saveAll();
    const anh=await lichMoiNhat(d),p=await rpc('apiReadWeek',w,PIN);con();
    if(!p||p.start!==w||!(p.staff||[]).length)throw new Error('không tìm thấy lịch của tuần này trong file Lịch làm');
    const r=lichTinh(d,p.staff,anh);
    if(!ghi||lichSo(r)!==lichSo(cu)){if(ghi)r.lai=1;S.lich=r;render();return}
    r.cur.ts=r.over.ts=Date.now();
    const bad=await S.db.setMany([{path:'plan/cur',json:JSON.stringify(r.cur)},{path:'plan/over',json:JSON.stringify(r.over)}]);
    if(bad&&bad.length)throw new Error('máy chủ chưa lưu được ('+(bad[0].error||'')+')');
    S.ovr={w,m:r.over.m,sc:r.over.sc};S.lich={d,w,xong:r.viec.length};S.sw={a:null,b:null,sel:{}};applyPlan(r.cur);
  }catch(e){S.lich={d,w,loi:'Chưa cập nhật được: '+(e.message||e)}}
  render();
}
function lichPanel(d){
  if(!S.own||!S.db||lk(d))return'';
  const r=S.lich&&S.lich.d===d&&S.lich.w===iso(S.start)?S.lich:null,ng=DN[d]+' '+dm(addD(S.start,d)),ds=l=>l.length?l.map(n=>E(shortN(n))).join(', '):'chưa có ai';
  const nut=(t,c)=>`<button class="${c}" data-lich="doc">${t}</button>`;let b='';
  if(!r)b=nut('🔄 Cập nhật lịch làm, xếp lại việc','p')+'<p class="mut">Đọc lại file Lịch làm cho riêng ngày này. Việc đã xong hoặc đang làm dở giữ nguyên.</p>';
  else if(r.cho)b=`<p>⏳ ${r.cho}</p>`;
  else if(r.loi)b=`<p class="bad">${E(r.loi)}</p>`+nut('Thử lại','p');
  else if(r.xong!==undefined)b=`<p class="ok"><b>✓ Đã cập nhật lịch ${ng}</b>, ${r.xong} việc đổi người.</p>`+nut('🔄 Cập nhật lần nữa','');
  else if(!r.ca.length)b=`<p class="ok"><b>Lịch ${ng} không có gì thay đổi</b>, không cần xếp lại.</p>`+nut('🔄 Đọc lại lần nữa','');
  else b=(r.lai?'<p class="bad">Vừa có thay đổi mới nên danh sách bên dưới đã tính lại, bạn xem lại rồi bấm áp dụng.</p>':'')
    +`<h4>Ca thay đổi (${r.ca.length})</h4><ul>${r.ca.map(x=>`<li><b>${E(shortN(x.n))}</b>: ${E(x.cu)} → ${E(x.moi)}</li>`).join('')}</ul>`
    +`<h4>Việc đổi người (${r.viec.length})</h4>${r.viec.length?`<ul>${r.viec.map(x=>`<li><time>${fmt(x.w)}</time> <b>${E(x.it)}</b><br>${ds(x.cu)} → ${ds(x.moi)}</li>`).join('')}</ul>`:'<p class="mut">Không việc nào phải đổi người.</p>'}`
    +`<p class="mut">Giữ nguyên ${r.giu} việc đã xong hoặc đang làm dở.</p>${r.thieu?`<p class="bad">Còn thiếu ${r.thieu} vị trí vì không ai có ca phù hợp.</p>`:''}`
    +`<div class="lnut"><button class="p" data-lich="ghi">Áp dụng cho ${ng}</button><button data-lich="bo">Bỏ qua</button></div>`;
  if(r&&r.khac&&r.khac.length)b+=`<p class="mut">Lịch ${r.khac.map(e=>DN[e]).join(', ')} trong file cũng khác bản đang dùng. Chọn ngày đó để cập nhật.</p>`;
  return `<section class="lich" aria-live="polite">${b}</section>`;
}

function applyOvr(){
"""),
("${recap(d,all)}${adjPanel(d)}<div","${recap(d,all)}${lichPanel(d)}${adjPanel(d)}<div"),
("return hero+lb+recap(d,all)+adjPanel(d);","return hero+lb+recap(d,all)+lichPanel(d)+adjPanel(d);"),
("  if(conBam(b))return;\n","  if(conBam(b))return;\n  if(D.lich){if(D.lich==='bo'){S.lich=null;render()}else lichLam(d,D.lich==='ghi');return}\n"),
(".hl{grid-column:1/-1;",".lich{border:1px solid var(--ln);background:var(--sf);border-radius:.875rem;padding:.75rem .875rem;margin:.75rem 0}.lich p{margin:.375rem 0 0}.lich p:first-child{margin-top:0}.lich h4{margin:.625rem 0 .25rem;font-size:.95rem}.lich h4:first-child{margin-top:0}.lich ul{margin:0;padding-left:1.125rem;max-height:40vh;overflow:auto}.lich li{margin:.25rem 0}.lich button{min-height:2.75rem}.lich p+button{margin-top:.5rem}.lnut{display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.625rem}.lnut .p{flex:1}\n.hl{grid-column:1/-1;"),
]
# thẻ nhân sự: người đã nghỉ theo lịch mới vẫn còn việc đã làm
cl+=[("sort((a,b)=>a.p.sh[d][0]-b.p.sh[d][0]||","sort((a,b)=>caD(a.p,d)[0]-caD(b.p,d)[0]||"),("E(fmt(r.p.sh[d][2]))","E(fmt(caD(r.p,d)[2]))")]
out=[]
for a,b in cl:
    n=C.count(a)
    if 'caD(' in b and 'const caD' not in b:
        assert n==2,(a,n); C=C.replace(a,b); out.append([a,b,2])
    else:
        assert n==1,(a[:60],n); C=C.replace(a,b); out.append([a,b])
open('/root/w/cl-moi.html','w').write(C)
json.dump({'cl':out},open('nang17.json','w'),ensure_ascii=False)
