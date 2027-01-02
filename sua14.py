# Checklist: tự khóa từng ngày lúc 3 giờ sáng hôm sau. Ra cl-moi.html, nang14.json
import json
C0=open('/tmp/cs.html').read()
cl=[
("const lk=d=>{const l=S.lock[iso(S.start)+'_'+V+'_'+d];return l&&l.locked?l:null};\nconst stt=(d,k)=>{const l=lk(d);",
"""const TUKHOA='2027-01-02';
let TKM={},tinh=-1; /* TKM: ngày tự khóa đã tính trong lần vẽ này; tinh: ngày đang tính */
/* lúc tự khóa: 3 giờ sáng (giờ Việt Nam) hôm sau; Bù nhìn mở khóa lại thì tới 3 giờ sáng kế tiếp */
const khoaLuc=(d,l)=>{
  const ng=iso(addD(S.start,d));if(ng<TUKHOA)return Infinity;
  const t=Date.parse(ng+'T00:00:00+07:00')+27*36e5;
  return l&&l.ts>=t?t+Math.ceil((l.ts-t+1)/864e5)*864e5:t;
};
function khoaDoc(d){
  const res={},why={},carry=[];
  dayItems(d).filter(x=>x.has).forEach(x=>{
    res[x.k]=x.ok?1:0;if(x.why)why[x.k]=x.why;if(x.ok)return;
    x.s.pick.forEach(p=>{let to=7;for(let e=d+1;e<7;e++)if(p.sh[e]){to=e;break}
      carry.push({n:p.name,to,from:d,k:'c'+d+'_'+x.k+'_'+S.staff.indexOf(p),gi:x.s.gi,w:x.s.w,a:x.a,it:x.it,lv:x.s.t[5]})});
  });
  return{res,why,carry};
}
const lk=d=>{
  const l=S.lock[iso(S.start)+'_'+V+'_'+d];if(l&&l.locked)return l;
  if(d===tinh)return null;
  const t=khoaLuc(d,l);if(Date.now()<t)return null;
  if(!TKM[d]){const cu=tinh;tinh=d;try{TKM[d]={w:iso(S.start),locked:true,tu:1,ts:t,...khoaDoc(d)}}finally{tinh=cu}}
  return TKM[d];
};
const seKhoa=d=>{const t=khoaLuc(d,S.lock[iso(S.start)+'_'+V+'_'+d]);return t-Date.now()<27*36e5&&t>Date.now()?' · Tự khóa 3:00 sáng '+dm(new Date(t+(new Date().getTimezoneOffset()+420)*6e4)):''};
/* ngày vừa tự khóa: gửi máy chủ ghi lại kết quả và việc phải bù, máy nào gửi trước thì tính */
let khoaCu='',khoaBan=false;
async function tuKhoa(){
  if(!S.db||!S.start)return;
  const l=d=>S.lock[iso(S.start)+'_'+V+'_'+d],ds=[0,1,2,3,4,5,6].filter(d=>!(l(d)&&l(d).locked));
  if(Object.keys(S.dr).length&&!SC&&ds.some(d=>{const c=khoaLuc(d,l(d))-Date.now();return c>0&&c<9e4}))saveAll();
  const den=ds.filter(d=>khoaLuc(d,l(d))<=Date.now()),nay=iso(S.start)+den;
  if(nay!==khoaCu){khoaCu=nay;if(den.length){TKM={};renderSoon()}}
  if(!den.length||khoaBan||an()||SC||pend||!S.tkMoi||S.tkErr||typeof rpc!=='function')return;
  khoaBan=true;const d=den[0];
  try{TKM={};if(await rpc('apiTuKhoa',iso(S.start)+'_'+V+'_'+d,JSON.stringify(lk(d).carry),ver))poll(true)}catch(e){}
  khoaBan=false;
}
setInterval(tuKhoa,20000);
const stt=(d,k)=>{if(d===tinh){const r=S.prog[k];return{ok:!!(r&&r.ok),why:(r&&r.why)||''}}const l=lk(d);"""),
("""    const res={},why={},carry=[];
    dayItems(d).filter(x=>x.has).forEach(x=>{
      res[x.k]=x.ok?1:0;if(x.why)why[x.k]=x.why;if(x.ok)return;
      x.s.pick.forEach(p=>{let to=7;for(let e=d+1;e<7;e++)if(p.sh[e]){to=e;break}
        carry.push({n:p.name,to,from:d,k:'c'+d+'_'+x.k+'_'+S.staff.indexOf(p),gi:x.s.gi,w:x.s.w,a:x.a,it:x.it,lv:x.s.t[5]})});
    });
    doc={w:iso(S.start),locked:true,ts:Date.now(),res,why,carry};""","    doc={w:iso(S.start),locked:true,ts:Date.now(),...khoaDoc(d)};"),
("function render(){\n","function render(){\n  TKM={};\n"),
("🔒 Đã khóa lúc ${lt}, không","🔒 ${L.tu?'Tự khóa':'Đã khóa'} lúc ${lt}, không"),
("${pc===100&&tot?' · 🎉 Đã xong tất cả':''}","${pc===100&&tot?' · 🎉 Đã xong tất cả':''}${L?'':seKhoa(d)}"),
("${L?' · 🔒 Đã khóa':''}","${L?' · 🔒 '+(L.tu?'Tự khóa lúc 3:00':'Đã khóa'):seKhoa(d)}"),
("Bảng này chỉ tính các ngày Bù nhìn đã khóa.","Bảng này chỉ tính các ngày đã khóa. Mỗi ngày tự khóa lúc 3 giờ sáng hôm sau."),
("TKL={tasks:r.tasks,alloc:r.alloc,ban:r.ban};napTk(r);","TKL={tasks:r.tasks,alloc:r.alloc,ban:r.ban};napTk(r);S.tkMoi=1;"),
]
cgs=[
("function write_(path, json, pin, lc) {","""/* Tự khóa từng ngày lúc 3 giờ sáng (giờ Việt Nam) hôm sau, áp dụng từ ngày TU_KHOA. Bù nhìn mở khóa lại thì tới 3 giờ sáng kế tiếp lại khóa. */
const TU_KHOA = '2027-01-02';
function khoaLuc_(w, d, L) {
  const ng = Date.parse(w + 'T00:00:00+07:00') + d * 864e5, t = ng + 27 * 36e5;
  if (ng < Date.parse(TU_KHOA + 'T00:00:00+07:00')) return Infinity;
  return L && L.ts >= t ? t + Math.ceil((L.ts - t + 1) / 864e5) * 864e5 : t;
}
function khoa_(w, d, L) { return !!(L && L.locked) || Date.now() >= khoaLuc_(w, d, L); }
/** Việc bù (mã "c<ngày gốc>_...") thuộc ngày nào thì theo khóa của ngày đó. */
function khoaBu_(id, lc) {
  const w = (id.match(/(\\d{4}-\\d{2}-\\d{2})_v3_/) || [])[1]; if (!w) return;
  const lay = d => { const k = w + '_v3_' + d; return k in lc ? lc[k] : (lc[k] = get_('lock', k)); };
  const goc = lay(+id[1]), c = ((goc && goc.carry) || []).find(x => x.k === id);
  if (c && c.to < 7 && khoa_(w, c.to, lay(c.to))) throw new Error('Ngày đã khóa');
}
/** Trang gọi khi một ngày vừa tự khóa: ghi lại kết quả ngày đó từ số đang có, kèm việc phải bù. Trả về true nếu vừa ghi. */
function apiTuKhoa(id, carry, v) {
  const m = String(id).match(/^(\\d{4}-\\d{2}-\\d{2})_v3_([0-6])$/); if (!m) throw new Error('Ngày không hợp lệ');
  const w = m[1], d = +m[2], lock = LockService.getScriptLock(); lock.waitLock(15000);
  try {
    if (v !== (+PropertiesService.getScriptProperties().getProperty('v') || 0)) return false; // số ở máy gửi đã cũ
    const L = get_('lock', id); if ((L && L.locked) || !khoa_(w, d, L)) return false;
    const bu = {}, res = {}, why = {};
    for (let e = 0; e < d; e++) { const x = get_('lock', w + '_v3_' + e); ((x && x.locked && x.carry) || []).forEach(c => { if (c.to === d) bu[c.k] = 1; }); }
    rows_('prog').forEach(r => { const k = String(r[0]); if (k.indexOf(id + '_') && !bu[k]) return; const o = js_(r[2]); if (!o) return; res[k] = o.ok ? 1 : 0; if (o.why) why[k] = o.why; });
    const c = JSON.parse(carry).slice(0, 400).filter(x => x.from === d && x.to > d && x.to <= 7 && String(x.k).indexOf('c' + d + '_') === 0 && !res[x.k.slice(3, x.k.lastIndexOf('_'))])
      .map(x => ({ n: String(x.n).slice(0, 80), to: +x.to, from: d, k: String(x.k).slice(0, 200), gi: +x.gi || 0, w: String(x.w).slice(0, 20), a: String(x.a).slice(0, 200), it: String(x.it).slice(0, 300), lv: +x.lv || 2 }));
    put_('lock', id, w, { w: w, locked: true, tu: 1, ts: khoaLuc_(w, d, L), res: res, why: why, carry: c });
    bump_(); return true;
  } finally { lock.releaseLock(); }
}

function write_(path, json, pin, lc) {"""),
("if (L && L.locked) throw new Error('Ngày đã khóa');","if (khoa_(m[1], +m[2], L)) throw new Error('Ngày đã khóa');"),
("if (obj.ok) conKiem_(id, lc || {});","if (/^c\\d_/.test(id)) khoaBu_(id, lc || {});\n    if (obj.ok) conKiem_(id, lc || {});"),
("else if (kind === 'lock') put_('lock', id, obj.w || '', obj);","else if (kind === 'lock') { obj.ts = Date.now(); put_('lock', id, obj.w || '', obj); }"),
]
def ap(s,ps):
    for a,b in ps:
        assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
    return s
open('/root/w/cl-moi.html','w').write(ap(C0,cl))
json.dump({'cl':cl,'cgs':cgs},open('nang14.json','w'),ensure_ascii=False,indent=1)
