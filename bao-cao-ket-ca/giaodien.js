// ===== GIAO DIỆN =====
const HOST=['https://so2nuitruc.github.io','https://kill3394.github.io'],$=i=>document.getElementById(i);
const goi=(ham,...a)=>new Promise((ok,hong)=>google.script.run.withSuccessHandler(ok).withFailureHandler(hong)[ham](...a));
const h=(t,o,...con)=>{const[the,...lop]=t.split('.'),e=document.createElement(the);if(lop.length)e.className=lop.join(' ');for(const k in o||{}){const v=o[k];if(v==null||v===false)continue;if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?'':v)}e.append(...con.flat().filter(x=>x!=null&&x!==false));return e};
const so=n=>n==null?'':String(Math.abs(n)).replace(/\B(?=(\d{3})+$)/g,'.'),dau=n=>(n<0?'-':'')+so(n);
const maMoi=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(b=>(b%36).toString(36)).join('');
// Bảng đang làm được nhớ trên máy, lỡ thoát app không mất. ca.d[tên]={p:POS,t:điện thoại,b:số bill,anh:lấy từ ảnh,ngo:{p,b}: đọc chưa chắc}; ca.ca: giờ chốt ca. POS và số bill chỉ lấy từ ảnh, không sửa tay
const caMoi=()=>({ma:maMoi(),d:{},luc:0});
const CA=[['Ca 12h',12],['Ca 15h',15],['Ca 18h',18],['Ca 23h',23]];
let ca=caMoi(),ten='',bn='',trongTong=false;
try{const c=JSON.parse(localStorage.getItem('ketca'));if(c&&c.ma&&c.d){ca=c;if(!CA.some(x=>x[0]===ca.ca))delete ca.ca;for(const[cu,moi]of[['XANHNGON','Xanh Ngon'],['SHOPEE','Shopee Pay'],['GRAB','GRAB_ONLINE']])if(ca.d[cu]){ca.d[moi]=ca.d[cu];delete ca.d[cu]}for(const x of Object.values(ca.d)){delete x.h;if(!x.anh){delete x.p;delete x.b;delete x.ngo}}}}catch(e){}
const nho=()=>{try{localStorage.setItem('ketca',JSON.stringify(ca))}catch(e){}};
const laDong=t=>DONG.some(x=>x.ma===t),o=t=>ca.d[t]=ca.d[t]||{};
// Cho tên dài xuống dòng ở chỗ hợp lý
const ngat=t=>t.split(/(?<=_)|(?=\()/).flatMap((x,i)=>i?[h('wbr'),x]:[x]);
const hang=()=>[...DONG.map(x=>x.ma),...Object.keys(ca.d).filter(t=>!laDong(t))];
const thieu=t=>{const x=ca.d[t]||{};return x.p>0&&x.t==null},conNgo=t=>{const g=(ca.d[t]||{}).ngo;return!!g&&(g.p||g.b)};
const tin=(t,lop='')=>{$('tin').hidden=!t;$('tin').textContent=t;$('tin').className='tin '+lop};

function oDt(t){
  const x=ca.d[t]||{},e=h('input',{inputmode:'none',autocomplete:'off','aria-label':'Điện thoại '+t});e.value=so(x.t);const co=()=>e.classList.toggle('dai',e.value.length>9);co();
  e.addEventListener('input',()=>{const c=e.value.replace(/\D/g,'').slice(0,10),sau=e.value.slice(e.selectionStart).replace(/\D/g,'').length;
    e.value=c?so(+c):'';co();let i=e.value.length;for(let n=sau;n>0&&i>0;)if(/\d/.test(e.value[--i]))n--;e.setSelectionRange(i,i);
    o(t).t=c?+c:null;ca.luc=0;nho();tinh()});
  e.addEventListener('keydown',v=>{if(v.key==='Enter')tiep(e)});
  e.addEventListener('focus',()=>moBp(t,e));e.addEventListener('blur',()=>setTimeout(()=>{if(!document.activeElement||!document.activeElement.closest('td.dt'))dongBp()}));
  return e;
}
function ve(){
  const than=[$('b0'),$('b1'),$('b2')];than.forEach(b=>b.replaceChildren());
  for(const t of hang()){
    const m=DONG.find(x=>x.ma===t),x=ca.d[t]||{},b=than[m?(m.giao?1:0):2];
    const chon=!m&&h('select',{'aria-label':'Xếp '+t+' vào dòng',onchange(e){gop(t,e.target.value)}},h('option',{value:''},'Dòng riêng'),DONG.map(q=>h('option',{value:q.ma},q.ma)));
    b.append(h('tr',{'data-t':t},h('th.ten',{scope:'row'},ngat(t),chon),h('td.p'+(so(x.p).length>9?'.dai':''),{},x.anh&&x.p==null?'?':so(x.p||0)),h('td.dt',{},oDt(t)),h('td.cl'),h('td.b',{},x.anh&&x.b==null?'?':so(x.b||0))));
  }
  tinh();
}
function tinh(){
  let P=0,T=0,C=0,B=0;const chua=[],ngo=[],hong=[];
  for(const t of hang()){
    const x=ca.d[t]||{},r=document.querySelector(`tr[data-t="${CSS.escape(t)}"]`),c=(x.t||0)-(x.p||0),tr=thieu(t);
    if(tr)chua.push(t);if(conNgo(t))ngo.push(t);if(x.anh&&x.p==null)hong.push(t);
    P+=x.p||0;T+=x.t||0;B+=x.b||0;if(!tr)C+=c;
    const q=r.querySelector('.cl');q.textContent=tr?'':dau(c);q.className='cl'+(tr||!c?'':c>0?' du':' am');
    r.querySelector('.dt').classList.toggle('can',tr);
  }
  $('tp').textContent=so(P);$('td').textContent=so(T);$('tc').textContent=dau(C);$('tb').textContent=B;
  const co=P||T,nhap=hang().some(t=>(ca.d[t]||{}).t!=null);$('kqn').textContent=!nhap?'Tiền dư trong ca':C>0?'Ca đang dư':C<0?'Ca đang thiếu':'Ca khớp';
  led(nhap?dau(C):'0');$('lcd').classList.toggle('am',C<0);$('kqc').textContent=ca.ca||'Chưa chọn ca';
  $('nhac').textContent=ca.luc?'Đã lưu lúc '+gio(ca.luc)+'. Sửa số rồi lưu lại sẽ thay bản cũ.':!co?!ca.ca?'Chọn giờ chốt ca trước, rồi chụp màn hình POS.':'Chụp màn hình POS để lấy cột POS và số bill.':chua.length?`Chưa tính ${chua.length} dòng chưa nhập Điện thoại. Không có tiền thì nhập 0.`:'';
  for(const b of document.querySelectorAll('[data-ca]'))b.setAttribute('aria-pressed',b.dataset.ca===ca.ca);for(const i of['chup','anh'])$(i).classList.toggle('khoa',!ca.ca);if(ca.ca&&nhacCa){nhacCa=false;tin('')}canh();hienBp();baoTong();if(ca.ca)document.querySelector('.ca').classList.remove('can');
  $('luu').textContent=ca.luc?'Bắt đầu ca mới':'Lưu kết ca';$('luu').disabled=!co;
  return{chua,ngo,hong,co};
}
const gio=n=>new Date(n).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'});
// Chuyển một dòng lạ vào dòng có sẵn trong bảng, cộng dồn nếu dòng đó đã có số
function gop(t,vao){
  if(!vao)return;const a=ca.d[t],b=o(vao);for(const k of['p','t','b'])if(a[k]!=null)b[k]=(b[k]||0)+a[k];
  b.anh=b.anh||a.anh;const g=a.ngo||{},q=b.ngo||{};b.ngo={p:g.p||q.p,b:g.b||q.b};delete ca.d[t];ca.luc=0;nho();ve();
}

// Đưa kết quả đọc ảnh vào bảng
function dien(ds){
  const ten1=r=>r.ma||(r.ten||'').replace(/\s+/g,' ').trim().slice(0,40)||'Chưa rõ tên';
  // Chụp lại đúng màn hình cũ thì thay hết số cũ; ảnh chụp phần còn lại của danh sách thì thêm vào
  const cu=JSON.parse(JSON.stringify(ca.d));
  if(ds.some(r=>(ca.d[ten1(r)]||{}).anh))for(const t of Object.keys(ca.d)){const x=ca.d[t];if(!x.anh)continue;if(laDong(t))ca.d[t]={t:x.t};else delete ca.d[t]}
  const lan={};
  for(const r of ds){
    let t=ten1(r);if(!r.ma)for(let i=2;lan[t];i++)t=ten1(r)+' '+i;
    const x=o(t),trung=lan[t];
    x.p=trung?(x.p||0)+(r.tien||0):r.tien;x.b=trung?(x.b||0)+(r.bill||0):r.bill;x.anh=1;
    const g=trung&&x.ngo||{};x.ngo={p:!!(g.p||trung||!r.tienChac||!r.ma),b:!!(g.b||trung||!r.billChac)};lan[t]=1;
  }
  for(const t in lan){const x=ca.d[t],c=cu[t];if(c&&c.anh){if(x.p!=null&&c.p===x.p)x.ngo.p=false;if(x.b!=null&&c.b===x.b)x.ngo.b=false}if(!conNgo(t))x.ngo=null}
  ca.luc=0;nho();ve();document.querySelectorAll('tbody tr').forEach((r,i)=>{r.classList.add('in');r.style.setProperty('--tre',i*45+'ms')});am('in');
  const n=Object.keys(lan).filter(conNgo).length,la=Object.keys(lan).filter(t=>!laDong(t));
  tin(`Đã điền ${ds.length} phương thức từ ảnh, nhớ đếm lại cho đủ như trên POS.`+(ds.sot?' Có thể sót một dòng ở giữa.':'')+(n?` App đọc chưa chắc: ${Object.keys(lan).filter(conNgo).join(', ')}. So với POS, sai thì chụp lại gần và thẳng hơn.`:'')+(la.length?` Không có sẵn trong bảng: ${la.join(', ')}. Dòng này nằm cuối bảng và vẫn được cộng.`:''),n||la.length||ds.sot?'':'tot');
}

// Bộ đọc chữ: tải một lần từ trang app Núi Trúc rồi trình duyệt cất lại
let may;
const moMay=()=>may=may||(async()=>{
  let goc;for(const u of HOST)try{const r=await fetch(u+'/noi-bo-nui-truc/docso/worker.min.js');if(r.ok){goc=u+'/noi-bo-nui-truc/docso';break}}catch(e){}
  if(!goc)throw Error('mang');
  await new Promise((ok,hong)=>document.head.append(h('script',{src:goc+'/tesseract.min.js',onload:ok,onerror:()=>hong(Error('mang'))})));
  const tao=l=>Tesseract.createWorker(l,1,{workerPath:goc+'/worker.min.js',corePath:goc,langPath:goc}),[chu,so]=await Promise.all([tao('vie'),tao('eng')]),m={chu,so},kieu={};
  return async(c,psm,b='chu')=>{if(kieu[b]!==psm){await m[b].setParameters({tessedit_pageseg_mode:psm});kieu[b]=psm}return(await m[b].recognize(c,{},{blocks:true,text:true})).data};
})().catch(e=>{may=null;throw e});
const tienDo=(t,p)=>{$('tien').hidden=t==null;if(t!=null){$('tien').firstChild.textContent=t;$('tien').querySelector('i').style.width=p*100+'%'}};
let ban=false;
// Phải chọn ca rồi mới được chụp hoặc chọn ảnh
let nhacCa=false;
const daChon=()=>{if(ca.ca)return true;const c=document.querySelector('.ca');c.classList.remove('can');void c.offsetWidth;c.classList.add('can');am('loi');nhacCa=true;tin('Chọn giờ chốt ca trước rồi mới chụp: 12h, 15h, 18h hoặc 23h.','loi');c.scrollIntoView({block:'center'});return false};
async function nhanAnh(f){
  if(!f||ban||!daChon())return;ban=true;baoTong();$('chup').disabled=$('anh').disabled=true;tin('');tienDo('Đang mở bộ đọc số, lần đầu hơi lâu…',.03);
  try{
    let bm;try{bm=await createImageBitmap(f,{imageOrientation:'from-image'})}catch(e){throw Error('anh')}
    const k=Math.min(1,3200/Math.max(bm.width,bm.height));if(k<1){const c=h('canvas',{width:Math.round(bm.width*k),height:Math.round(bm.height*k)}),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(bm,0,0,c.width,c.height);bm.close();bm=c}
    const doc=await moMay();tienDo('Đang đọc ảnh…',.08);
    const ds=await docPOS(bm,doc,p=>tienDo('Đang đọc ảnh… '+Math.round(p*100)+'%',p));
    if(!ds||!ds.length)throw Error('bang');dien(ds);
  }catch(e){console.error(e);
    tin(e.message==='mang'?'Không tải được bộ đọc số. Kiểm tra mạng rồi chụp lại, nếu vẫn lỗi thì báo Bù nhìn.':e.message==='anh'?'Không mở được ảnh này. Hãy chọn ảnh khác.':'Không thấy bảng Phương thức thanh toán trong ảnh. Chụp thẳng, gần hơn, thấy đủ tên và số tiền rồi thử lại.','loi');
  }finally{ban=false;baoTong();$('chup').disabled=$('anh').disabled=false;tienDo(null)}
}
for(const[n,f]of[['chup','f1'],['anh','f2']]){$(n).onclick=()=>{if(!daChon())return;moMay().catch(()=>{});$(f).click()};$(f).onchange=()=>{const x=$(f).files[0];nhanAnh(x);$(f).value=''}}

// Trên máy tính: kéo thả ảnh vào trang cũng được
addEventListener('dragover',e=>e.preventDefault());
addEventListener('drop',e=>{e.preventDefault();nhanAnh([...e.dataTransfer.files].find(f=>f.type.startsWith('image/')))});

$('luu').onclick=async()=>{
  if(ca.luc){ca=caMoi();nho();tin('');ve();scrollTo(0,0);return}
  const{chua,ngo,hong}=tinh(),loi=(t,e)=>{am('loi');tin('Chưa lưu. '+t,'loi');(e||$('tin')).scrollIntoView({block:'center'})};
  if(!ten&&!bn)return loi('Mở app từ trang chủ Núi Trúc và chọn Bạn là ai trước.');
  if(!ca.ca){document.querySelector('.ca').classList.add('can');return loi('Chọn giờ chốt ca trước: 12h, 15h, 18h hoặc 23h.',document.querySelector('.ca'))}
  if(hong.length)return loi('Không đọc được số POS của: '+hong.join(', ')+'. Chụp lại màn hình POS gần và thẳng hơn.');
  if(chua.length){const e=document.querySelector('td.can input');loi('Nhập cột Điện thoại cho: '+chua.join(', ')+'.',e);e.focus({preventScroll:true});return}
  $('luu').disabled=true;$('luu').textContent='Đang lưu…';document.querySelector('table').inert=true;
  try{const r=await goi('luu',{ma:ca.ma,ca:ca.ca,nguoi:bn?'Bù nhìn':ten,dong:hang().map(t=>{const x=ca.d[t]||{};return{ten:t,pos:x.p||0,dt:x.t||0,bill:x.b||0,ngo:conNgo(t)}})});
    ca.luc=r.luc;nho();tin('Đã lưu '+ca.ca+' vào Google Sheet.','tot');tongKet(ngo)}
  catch(e){console.error(e);tin('Chưa lưu được. Kiểm tra mạng rồi bấm Lưu lại, số vẫn còn trên máy.','loi')}
  document.querySelector('table').inert=false;tinh();
};
// Tổng kết sau khi lưu: lệch ở dòng nào, bao nhiêu, hay đủ
function tongKet(ngo){
  const l=hang().map(t=>{const x=ca.d[t]||{};return[t,(x.t||0)-(x.p||0)]}).filter(x=>x[1]),C=l.reduce((s,x)=>s+x[1],0);
  $('ktt').textContent=!l.length?'Đủ tiền, không lệch':C>0?'Ca dư '+so(C)+' đ':C<0?'Ca thiếu '+so(C)+' đ':'Tổng khớp nhưng có dòng lệch';
  $('ktt').className=!l.length||C>0?'du':C<0?'am':'';
  $('ktp').textContent=ca.ca+', người kết ca: '+(bn?'Bù nhìn':ten)+'.'+(l.length?` Lệch ở ${l.length} dòng:`:' Mọi phương thức đều khớp với POS.');
  $('ktl').replaceChildren(...l.map(([t,c])=>h('li',{},h('span',{},t),h('b'+(c>0?'.du':'.am'),{},(c>0?'Dư ':'Thiếu ')+so(c)+' đ'))));
  $('ktn').textContent=ngo.length?'Số POS đọc từ ảnh chưa chắc, nên so lại với máy POS: '+ngo.join(', ')+'.':'';
  am('tien');$('kt').showModal();if(C>=0)no();
}
$('ktx').onclick=()=>$('kt').close();
// Rời trang khi ca chưa lưu: app tổng hỏi trước ({nt:'thoat'}), app con trả lời có được rời hay không
let roiTrang=false,daBao=null;
const chuaLuu=()=>ban||!ca.luc&&Object.values(ca.d).some(x=>x.anh||x.t!=null);
const baoTong=()=>{const c=chuaLuu();if(c!==daBao){daBao=c;try{top.postMessage({nt:'chualuu',co:c},'*')}catch(e){}}};
const traLoi=di=>{roiTrang=false;try{top.postMessage({nt:'thoat',di},'*')}catch(e){}};
const boCa=()=>{ca=caMoi();nho();tin('');ve();baoTong()};
function hoiThoat(){
  try{top.postMessage({nt:'dahoi'},'*')}catch(e){}
  if(!chuaLuu())return traLoi(true);
  if($('ht').open)return;if($('kt').open)$('kt').close();
  if(document.activeElement)document.activeElement.blur();
  $('htp').textContent=ban?'App đang đọc ảnh. Rời trang bây giờ thì ảnh vừa chụp sẽ mất.':'Rời trang bây giờ thì ảnh đã chụp và số đã nhập sẽ mất. Bạn có muốn lưu không?';
  $('htl').hidden=ban||$('luu').disabled;am('loi');$('ht').returnValue='';$('ht').showModal();
}
for(const[i,v]of[['htl','luu'],['htk','khong'],['hto','o']])$(i).onclick=()=>$('ht').close(v);
$('ht').onclose=async()=>{
  const v=$('ht').returnValue;
  if(v==='khong'){boCa();return traLoi(true)}
  if(v!=='luu')return traLoi(false);
  roiTrang=true;$('ktx').textContent='Xong, rời trang';await $('luu').onclick();
  if(!ca.luc){$('ktx').textContent='Đóng';traLoi(false)} // thiếu số hoặc lỗi mạng: ở lại, đã có lời nhắc
};
$('kt').onclose=()=>{$('ktx').textContent='Đóng';if(roiTrang)traLoi(true)};
// Mở riêng ngoài app tổng thì trình duyệt tự hỏi khi đóng trang
addEventListener('beforeunload',e=>{if(!trongTong&&chuaLuu())e.preventDefault()});
// Báo cáo theo ngày, chia theo giờ ca: chỉ Bù nhìn xem được, máy chủ kiểm tra lại
const chuCl=c=>(c>0?'Dư ':c<0?'Thiếu ':'Khớp')+(c?so(c)+' đ':''),lopCl=c=>c>0?'.du':c<0?'.am':'';
const tenNgay=n=>new Date(n+'T12:00:00+07:00').toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',weekday:'long',day:'2-digit',month:'2-digit',year:'numeric'});
const tenCu={SHOPEE:'Shopee Pay',GRAB:'GRAB_ONLINE',XANHNGON:'Xanh Ngon'},tenMoi=t=>tenCu[t]||t;
function bangCa(c){ // bảng đầy đủ của một ca
  const d=c.dong.filter(x=>x.pos||x.dt||x.bill),t=k=>d.reduce((s,x)=>s+x[k],0);
  return h('table',{},document.querySelector('colgroup').cloneNode(true),document.querySelector('thead').cloneNode(true),
    h('tbody',{},d.map(x=>h('tr',{},h('th.ten',{scope:'row'},ngat(tenMoi(x.ten))),h('td',{},so(x.pos)),h('td',{},so(x.dt)),h('td'+lopCl(x.dt-x.pos),{},dau(x.dt-x.pos)),h('td.b',{},x.bill)))),
    h('tfoot',{},h('tr',{},h('td',{},'Tổng'),h('td',{},so(t('pos'))),h('td',{},so(t('dt'))),h('td'+lopCl(c.chenh),{},dau(c.chenh)),h('td',{},t('bill')))));
}
const gioNgan=(n,ngay)=>new Date(n).toLocaleDateString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'})===ngay?new Date(n).toLocaleTimeString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit'}):gio(n);
function veNgay(r){
  const moi={},cu=[];for(const c of r.ds){const k=CA.some(x=>x[0]===c.ca)?c.ca:'';if(!k)cu.push(c);else{if(moi[k])cu.push(moi[k]);moi[k]=c}}
  const i=r.ngays.indexOf(r.ngay),nut=(chu,nhan,n)=>h('button.phim',{'aria-label':nhan,disabled:!n,onclick(){xemNgay(n)}},chu);
  const mot=(c,ghi)=>h('details',{},h('summary',{},h('span',{},h('strong',{},c.ca||'Chưa rõ ca'),h('small',{},[ghi,c.nguoi,'lưu '+gioNgan(c.luc,r.ngay)].filter(Boolean).join(', '))),h('b'+lopCl(c.chenh),{},chuCl(c.chenh))),bangCa(c));
  // So sánh chênh lệch từng phương thức giữa bốn ca. Không cộng bốn ca vì POS đang xem theo ngày, số ca sau có thể đã gồm ca trước
  const ten=[...new Set([...DONG.map(x=>x.ma),...CA.flatMap(([k])=>moi[k]?moi[k].dong.map(x=>tenMoi(x.ten)):[])])],lech=(c,t)=>{const a=c?c.dong.filter(x=>tenMoi(x.ten)===t&&(x.pos||x.dt||x.bill)):[];return a.length?a.reduce((s,x)=>s+x.dt-x.pos,0):null};
  const o=(c,v)=>h('td'+(v?lopCl(v):'')+(v&&dau(v).length>8?'.dai':''),{},v==null?'–':dau(v));
  $('lsds').replaceChildren(
    h('div.ngay',{},nut('‹','Ngày trước',r.ngays[i-1]),h('label',{},h('select',{'aria-label':'Chọn ngày',onchange(e){xemNgay(e.target.value)}},[...r.ngays].reverse().map(n=>h('option',{value:n,selected:n===r.ngay},tenNgay(n))))),nut('›','Ngày sau',r.ngays[i+1])),
    h('section.sosanh',{},h('h2',{},'Chênh lệch theo ca'),h('table',{},h('thead',{},h('tr',{},h('th',{scope:'col'}),CA.map(([k,g])=>h('th',{scope:'col'},g+'h')))),
      h('tbody',{},ten.filter(t=>CA.some(([k])=>lech(moi[k],t)!=null)).map(t=>h('tr',{},h('th.ten',{scope:'row'},ngat(t)),CA.map(([k])=>o(moi[k],lech(moi[k],t)))))),
      h('tfoot',{},h('tr',{},h('td',{},'Cả ca'),CA.map(([k])=>o(moi[k],moi[k]?moi[k].chenh:null)))))),
    ...CA.map(([k])=>moi[k]?mot(moi[k]):h('p.trong',{},h('b',{},k),'Chưa có báo cáo')),
    ...(cu.length?[h('h2.cu',{},'Bản lưu khác trong ngày'),...cu.reverse().map(c=>mot(c,CA.some(x=>x[0]===c.ca)?'bản trước':''))]:[]));
}
let luotNgay=0;
async function xemNgay(n){
  const l=++luotNgay,b=$('lsds');b.inert=true;b.classList.add('tai');$('ls').textContent='Đang tải…';$('ls').disabled=true;
  try{const r=await goi('theoNgay',bn,n||'');if(l!==luotNgay)return;
    if(!r.ok)b.replaceChildren(h('p.tin.loi',{},'Mật khẩu Bù nhìn đã đổi. Hãy chọn lại Bù nhìn ở trang chủ.'));else if(!r.ds.length)b.replaceChildren(h('p.tin',{},'Chưa có ca nào được lưu.'));else veNgay(r);
  }catch(e){console.error(e);if(l===luotNgay)b.replaceChildren(h('p.tin.loi',{},'Không tải được. Kiểm tra mạng rồi thử lại.'))}
  if(l===luotNgay){b.inert=false;b.classList.remove('tai');$('ls').textContent='Xem báo cáo theo ngày';$('ls').disabled=false;if(!n)b.scrollIntoView({block:'start',behavior:'smooth'})}
}
$('ls').onclick=()=>xemNgay('');
// Tên người kết ca lấy từ app tổng
const hienAi=()=>{$('ai').textContent=bn||ten?'Người kết ca: '+(bn?'Bù nhìn':ten):'Chưa có người kết ca. Mở app từ trang chủ Núi Trúc và chọn Bạn là ai.';$('bn').hidden=!bn};
addEventListener('message',e=>{if(HOST.includes(e.origin)&&e.data&&e.data.nt==='thoat')hoiThoat();else if(HOST.includes(e.origin)&&e.data&&e.data.nt==='ai'){trongTong=true;ten=String(e.data.ten||'');bn=String(e.data.bn||'');hienAi()}});
try{top.postMessage({nt:'ai'},'*')}catch(e){}

// ===== MÁY TÍNH TIỀN: màn LED, phím, tiếng, nền =====
// Số kiểu 7 vạch; vạch tắt vẫn thấy mờ như màn thật
function led(t){
  if($('kq').dataset.t===t)return;$('kq').dataset.t=t;
  const q=(...p)=>x=>'M'+p.map(([i,j])=>i+x+' '+j).join('L')+'Z',V={a:q([3,0],[19,0],[15,4],[7,4]),b:q([20,1],[20,19],[16,16],[16,5]),c:q([20,21],[20,39],[16,35],[16,24]),d:q([3,40],[19,40],[15,36],[7,36]),e:q([2,21],[2,39],[6,35],[6,24]),f:q([2,1],[2,19],[6,16],[6,5]),g:q([3,20],[7,18],[15,18],[19,20],[15,22],[7,22])},B={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg','-':'g'};
  let x=0,m='',s='';for(const k of t){if(k==='.'){s+=`M${x-1} 36h4v4h-4z`;x+=5;continue}
    for(const v in V){const p=V[v](x);if(B[k].includes(v))s+=p;else m+=p}x+=26}
  $('kq').setAttribute('aria-label',t+' đồng');$('kq').innerHTML=`<svg viewBox="0 0 ${x} 40" height="46" aria-hidden="true"><path class="m" d="${m}"/><path class="s" d="${s}"/></svg>`;
}

let tieng=true;try{tieng=localStorage.getItem('ketca_tieng')!=='0'}catch(e){}
let ac;
// Tiếng tự tạo, không tải tệp: tạch khi chạm phím, reng khi mở ngăn tiền
function am(k){
  if(!tieng)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
    const n=(f,t,d,v,l='sine')=>{const o=ac.createOscillator(),g=ac.createGain(),a=ac.currentTime+t;o.type=l;o.frequency.value=f;g.gain.setValueAtTime(v,a);g.gain.exponentialRampToValueAtTime(1e-4,a+d);o.connect(g).connect(ac.destination);o.start(a);o.stop(a+d)};
    if(k==='so')n(1500,0,.045,.07,'square');else if(k==='xoa')n(520,0,.07,.08,'square');else if(k==='ok'){n(1100,0,.06,.07,'square');n(1650,.06,.08,.07,'square')}
    else if(k==='ca'){n(880,0,.1,.12);n(1320,.08,.2,.12)}else if(k==='loi'){n(220,0,.14,.1,'square');n(180,.16,.2,.1,'square')}
    else if(k==='in')for(let i=0;i<9;i++)n(260+i%2*60,i*.05,.035,.05,'sawtooth');
    else if(k==='tien'){n(320,0,.05,.12,'square');n(1568,.1,.7,.16);n(2093,.16,.9,.16);n(3136,.16,.5,.05)}
  }catch(e){}
}
const hienTieng=()=>$('tieng').setAttribute('aria-pressed',tieng);
$('tieng').onclick=()=>{tieng=!tieng;try{localStorage.setItem('ketca_tieng',tieng?'1':'0')}catch(e){}hienTieng();am('ca')};hienTieng();
// Mọi phím: sóng loang từ chỗ chạm, rung nhẹ, tiếng theo loại phím
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest('.phim');if(!b||b.disabled)return;
  const r=b.getBoundingClientRect(),g=h('span.gon',{});g.style.left=e.clientX-r.left+'px';g.style.top=e.clientY-r.top+'px';b.append(g);setTimeout(()=>g.remove(),520);
  am(b.dataset.am||'ok');try{if(navigator.vibrate)navigator.vibrate(b.dataset.am==='so'?12:22)}catch(x){}
});

// Phím chọn ca, mỗi phím có hình theo giờ
const HINH={12:'M12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300 19 19M5 19l1.700-1.700M17.300 6.700 19 5',15:'M9 7.500a4 4 0 0 1 7.500 2M12.500 2v2M6 5l1.300 1.300M19 5l-1.300 1.300M7 19h10a3.500 3.500 0 0 0 .3-7A5 5 0 0 0 8 11.500 3.800 3.800 0 0 0 7 19Z',18:'M7 16a5 5 0 0 1 10 0M12 5v3M4.500 9l2 1.800M19.500 9l-2 1.800M2.500 16h19M6 20h12',23:'M20 14.500A8.500 8.500 0 1 1 9.500 4 7 7 0 0 0 20 14.500Z'};
document.querySelector('.ca').append(...CA.map(([t,g])=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS(s.namespaceURI,'path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class','i');s.setAttribute('aria-hidden','true');p.setAttribute('d',HINH[g]);s.append(p);
  return h('button.phim',{'data-ca':t,'data-am':'ca','aria-label':t,'aria-pressed':'false',onclick(){if(ca.ca!==t){ca.ca=t;ca.luc=0;nho()}tinh()}},s,g+'h')}));
// Cảnh nền và đồng hồ theo ca đã chọn; chưa chọn thì theo giờ hiện tại
function canh(){
  const c=CA.find(x=>x[0]===ca.ca),n=new Date(),gi=n.getHours(),g=c?c[1]:gi<6||gi>=20?23:gi<14?12:gi<17?15:18;
  if($('nen').dataset.g!==String(g)||!canh.co){canh.co=1;$('nen').dataset.g=g;$('nen').querySelector('.tinhtu').style.setProperty('--goc',{12:'27deg',15:'40deg',18:'58deg',23:'211deg'}[g])}
  const H=c?c[1]:gi+n.getMinutes()/60;document.querySelector('.kg').style.transform=`rotate(${H*30}deg)`;document.querySelector('.kp').style.transform=`rotate(${(c?Math.round(H):H)*360%360}deg)`;
  $('ngay').textContent=n.toLocaleDateString('vi-VN',{weekday:'long',day:'2-digit',month:'2-digit',year:'numeric'})+(ca.ca?', '+ca.ca.toLowerCase():'');
}
setInterval(()=>{if(!ca.ca)canh()},6e4);
// Tiền: đồng xu và tờ tiền vẽ cách điệu
const XU='<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#d99a1f"/><circle cx="20" cy="20" r="15.500" fill="#ffd45e" stroke="#fff0b0" stroke-width="1.500"/><text x="20" y="28" text-anchor="middle" font-size="22" font-weight="700" fill="#a86a08" font-family="sans-serif">đ</text></svg>',
  TO=m=>`<svg viewBox="0 0 72 36"><rect x="1" y="1" width="70" height="34" rx="4" fill="${m}" stroke="#fff" stroke-opacity=".6"/><rect x="6" y="6" width="60" height="24" rx="3" fill="none" stroke="#fff" stroke-opacity=".7"/><circle cx="36" cy="18" r="9" fill="#fff" fill-opacity=".75"/><text x="36" y="23" text-anchor="middle" font-size="14" font-weight="700" fill="${m}" font-family="sans-serif">đ</text></svg>`,MAU=['#3f9c73','#c9617d','#3f7fc0','#c98a2b'];
for(let i=0;i<13;i++){const e=h('span.roi',{}),to=i%3===1;e.innerHTML=to?TO(MAU[i%4]):XU;e.style.cssText=`--x:${innerWidth<760?[74,-3,90,82,95][i%5]:(i*37+4)%100}%;--w:${to?64:22+i%4*6}px;--t:${11+i*5%9}s;--tre:-${i*2.3}s;--d:${innerWidth<760?(i%5===1?12:-10):(i%2?1:-1)*(20+i*4)}px`;$('nen').append(e)}
function no(){for(let i=0;i<22;i++){const e=h('span.bay',{}),g=Math.PI*(1+i/21);e.innerHTML=i%4===1?TO(MAU[i%4]):XU;e.style.cssText=`--x:${Math.cos(g)*(120+i*17%140)}px;--y:${Math.sin(g)*(180+i*29%220)-40}px;--r:${i*97%720-360}deg;--tre:${i*18}ms`;($('kt').open?$('kt'):document.body).append(e);setTimeout(()=>e.remove(),2200)}}

// Bàn phím số của máy, thay bàn phím điện thoại
let oBp=null,tBp='';
const sua=v=>{if(!oBp)return;oBp.value=v;oBp.setSelectionRange(v.length,v.length);oBp.dispatchEvent(new Event('input'))};
function tiep(e){const a=[...document.querySelectorAll('td.dt input')],i=a.indexOf(e),n=[...a.slice(i+1),...a.slice(0,i)].find(x=>x.closest('.can'));n?n.focus({preventScroll:true}):e.blur()}
function moBp(t,e){oBp=e;tBp=t;$('luu').hidden=true;$('bp').hidden=false;document.body.classList.add('go');hienBp();
  const r=e.getBoundingClientRect(),d=$('bp').getBoundingClientRect().height+40,l=innerHeight-d;if(r.bottom>l-20||r.top<20)scrollBy({top:r.top-l/2,behavior:'smooth'})}
function dongBp(){oBp=null;$('luu').hidden=false;$('bp').hidden=true;document.body.classList.remove('go')}
function hienBp(){if(!oBp)return;const x=ca.d[tBp]||{};$('bpt').textContent=tBp;$('bpp').textContent='POS '+so(x.p||0)+($('kq').dataset.t==='0'?'':', '+$('kqn').textContent.toLowerCase()+' '+$('kq').dataset.t.replace('-',''));$('bps').textContent=(oBp.value||'0')+' đ';
  const con=[...document.querySelectorAll('td.can input')].some(e=>e!==oBp);$('kTiep').textContent=con?'Tiếp':'Xong'}
for(const[k,l,nh]of[['7'],['8'],['9'],['xoa','nau','Xoá số cuối'],['4'],['5'],['6'],['C','do','Xoá hết'],['1'],['2'],['3'],['tiep','xanh'],['0'],['000'],['an','nau','Ẩn bàn phím']]){
  const b=h('button.phim'+(l?'.'+l:'')+(k==='tiep'?'.cao':'')+(k.length>1&&k!=='xoa'&&k!=='an'?'.c':''),{type:'button',tabindex:'-1','aria-label':nh,'data-am':/\d/.test(k)?'so':k==='tiep'||k==='an'?'ok':'xoa'},k==='xoa'?'⌫':k==='an'?'▾':k==='tiep'?'Tiếp':k);
  if(k==='tiep')b.id='kTiep';
  b.addEventListener('pointerdown',e=>e.preventDefault());b.addEventListener('mousedown',e=>e.preventDefault());
  b.onclick=()=>{if(!oBp)return;const v=oBp.value.replace(/\D/g,'');if(k==='tiep')tiep(oBp);else if(k==='an')oBp.blur();else sua(k==='C'?'':k==='xoa'?v.slice(0,-1):v+k)};
  document.querySelector('.luoi').append(b);
}
hienAi();ve();
