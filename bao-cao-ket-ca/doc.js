// ===== ĐỌC ẢNH POS (chạy ngay trên máy, ảnh không gửi đi đâu) =====
const DONG=[ // thứ tự theo bảng mẫu, tên đúng như trên máy POS; nhan: các tên có thể gặp trên POS
  {ma:'ATM',nhan:['ATM']},{ma:'Tiền mặt',nhan:['TIENMAT']},{ma:'Momo và Chuyển khoản',nhan:['MOMOVACHUYENKHOAN']},
  {ma:'MOMO_OD_ONLINE',nhan:['MOMOODONLINE']},{ma:'MOMO SCAN V2',nhan:['MOMOSCANV2','MOMOSCAN']},{ma:'ZaloPay QR',nhan:['ZALOPAYQR','ZALOPAY']},
  {ma:'Chuyển khoản(vnpay)',nhan:['CHUYENKHOANVNPAY','VNPAY']},
  {ma:'AHA',nhan:['AHA','AHAONLINE','AHAMOVE'],giao:1},{ma:'Shopee Pay',nhan:['SHOPEEPAY','SHOPEE','SHOPEEONLINE','SHOPEEFOOD'],giao:1},{ma:'GRAB_ONLINE',nhan:['GRABONLINE','GRAB','GRABFOOD','GRABPAY'],giao:1},
  {ma:'BEE FOOD',nhan:['BEEFOOD','BEFOOD','BEEONLINE','BEONLINE','BEE'],giao:1},{ma:'Xanh Ngon',nhan:['XANHNGON','XANHNGONONLINE','XANHSMNGON'],giao:1}];
const khongDau=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toUpperCase().replace(/[^A-Z0-9]/g,'');
function lech(a,b){let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]}
function timDong(ten){ // trả {ma, d}: d là độ lệch 0..1
  const k=khongDau(ten);let tot={ma:null,d:1};if(k.length<2)return tot;
  for(const x of DONG)for(const n of x.nhan){const d=lech(k,n)/Math.max(k.length,n.length);if(d<tot.d)tot={ma:x.ma,d}}
  return tot.d<=(k.length<6?.2:.36)?tot:{ma:null,d:tot.d};
}
const giua=a=>{const b=[...a].sort((x,y)=>x-y);return b.length?b[b.length>>1]:0};

// Xám, rồi chia cho độ sáng xung quanh để bớt lóa và nền xanh đậm nhạt
function lamPhang(bm,rong,xoay=0){
  const tl=rong/bm.width,W=Math.round(rong),H=Math.round(bm.height*tl),c=document.createElement('canvas');c.width=W;c.height=H;
  const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.fillStyle='#fff';g.fillRect(0,0,W,H);
  if(xoay){g.translate(W/2,H/2);g.rotate(xoay);g.translate(-W/2,-H/2)}
  g.drawImage(bm,0,0,W,H);
  const im=g.getImageData(0,0,W,H),d=im.data,n=W*H,x=new Uint8Array(n),S=new Uint32Array((W+1)*(H+1));
  for(let i=0;i<n;i++)x[i]=(d[i*4]*3+d[i*4+1]*6+d[i*4+2])/10;
  for(let y=0;y<H;y++){let t=0;for(let i=0;i<W;i++){t+=x[y*W+i];S[(y+1)*(W+1)+i+1]=S[y*(W+1)+i+1]+t}}
  const R=Math.max(12,Math.round(W/70));
  for(let y=0;y<H;y++){const a=Math.max(0,y-R),b=Math.min(H,y+R+1);for(let i=0;i<W;i++){const l=Math.max(0,i-R),r=Math.min(W,i+R+1);
    const tb=(S[b*(W+1)+r]-S[a*(W+1)+r]-S[b*(W+1)+l]+S[a*(W+1)+l])/((b-a)*(r-l)),v=Math.max(0,Math.min(255,(x[y*W+i]/(tb+1)-.45)*400)),p=(y*W+i)*4;
    d[p]=d[p+1]=d[p+2]=v}}
  g.setTransform(1,0,0,1,0,0);g.putImageData(im,0,0);return c;
}


const tuCua=d=>(d.blocks||[]).flatMap(b=>b.paragraphs.flatMap(p=>p.lines.flatMap(l=>l.words.map(w=>({t:w.text,c:w.confidence,x0:w.bbox.x0,x1:w.bbox.x1,y0:w.bbox.y0,y1:w.bbox.y1})))));
const dongCua=d=>(d.blocks||[]).flatMap(b=>b.paragraphs.flatMap(p=>p.lines));
const soTien=t=>{const m=t.replace(/\s/g,'').match(/^[^\d]*(\d{1,3}(?:[.,]\d{3})+|0)(?:[^\d.,].*)?[.,]?$/);return m?+m[1].replace(/\D/g,''):null};
const soBill=t=>{const m=t.replace(/\s/g,'').replace(/[Ss](?=\d*[)\]}]?\W*$)/g,'5').match(/[(\[{](\d{1,4})[)\]}]?\W*$/);return m?+m[1]:null};

function nghieng(d){ // độ nghiêng của chữ (radian), lấy trung vị theo các dòng dài
  const a=dongCua(d).filter(l=>l.confidence>55&&l.baseline&&l.bbox.x1-l.bbox.x0>5*(l.bbox.y1-l.bbox.y0)*.8&&/[^\W_]{3}/.test(l.text))
    .map(l=>[(l.baseline.y1-l.baseline.y0)/(l.baseline.x1-l.baseline.x0),l.bbox.x1-l.bbox.x0]).filter(x=>Math.abs(x[0])<.3).sort((x,y)=>x[0]-y[0]);
  let n=a.reduce((s,x)=>s+x[1],0)/2;for(const x of a)if((n-=x[1])<=0)return Math.atan(x[0]);return 0;
}
// Tìm bảng "Phương thức thanh toán": mỗi hàng có tên (số bill) bên trái và số tiền bên phải
function timBang(tu){
  tu=tu.filter(w=>/[\p{L}\d]/u.test(w.t)&&w.c>5);
  const cao=giua(tu.filter(w=>w.c>70&&/[\p{L}\d]{3}/u.test(w.t)).map(w=>w.y1-w.y0))||22;
  tu=tu.filter(w=>w.y1-w.y0<cao*2.6&&w.y1-w.y0>cao*.3);
  const hang=[];
  for(const w of [...tu].sort((a,b)=>a.x0-b.x0)){const y=(w.y0+w.y1)/2;
    const s=hang.filter(s=>Math.abs(s.y-y)<cao*.6&&w.x0-s.x1<cao*1.5&&w.x0-s.x1>-cao).sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y))[0];
    if(s){s.t+=' '+w.t;s.x1=Math.max(s.x1,w.x1);s.y=(s.y*s.n+y)/++s.n;s.c=Math.min(s.c,w.c)}else hang.push({t:w.t,x0:w.x0,x1:w.x1,y,n:1,c:w.c})}
  hang.sort((a,b)=>a.y-b.y);
  const dau=hang.find(s=>{const k=khongDau(s.t);return lech(k,'PHUONGTHUCTHANHTOAN')<=6});
  let trai=hang.map(s=>{const m=s.t.match(/^(.*\S)\s*[(\[{][^()\[\]{}]*[)\]}]?\W*$/),ten=(m?m[1]:s.t).replace(/^[\W_]+/,'');return{...s,ten,ngoac:!!m,...timDong(ten),so:soBill(s.t)}}).filter(s=>soTien(s.t)===null&&(s.ma||s.ngoac));
  let X;if(dau)X=dau.x0;else{let nh=0;for(const s of trai.filter(s=>s.ma)){const k=new Set(trai.filter(q=>q.ma&&Math.abs(q.x0-s.x0)<cao*1.6).map(q=>q.ma)).size;if(k>nh){nh=k;X=s.x0}}if(nh<2)return null}
  trai=trai.filter(s=>Math.abs(s.x0-X)<cao*1.8&&(!dau||s.y>dau.y+cao*.6));
  const tien=hang.filter(s=>s.x0>X+cao*6&&/\d[\d.,\s]{3,}|^\W*0\s*\D?$/.test(s.t)&&(!dau||s.y>dau.y));
  if(!trai.length)return null;
  // Cột tiền: mép phải của số tiền gần nhất bên phải mỗi tên
  const gan=trai.map(t=>tien.filter(s=>Math.abs(s.y-t.y)<cao*1.1&&s.x0>t.x1).sort((a,b)=>a.x0-b.x0)[0]).filter(Boolean);
  const X1=giua(gan.map(s=>s.x1)),X2=Math.min(...gan.filter(s=>Math.abs(s.x1-X1)<cao*3).map(s=>s.x0));
  const cot=tien.filter(s=>Math.abs(s.x1-X1)<cao*3);
  const du=giua(gan.filter(s=>cot.includes(s)).map(s=>s.y-trai.filter(t=>Math.abs(t.y-s.y)<cao*1.1).sort((a,b)=>Math.abs(a.y-s.y)-Math.abs(b.y-s.y))[0].y));
  const dung=new Set,ds=trai.map(t=>{const s=cot.filter(s=>!dung.has(s)&&Math.abs(s.y-t.y-du)<cao*.9).sort((a,b)=>Math.abs(a.y-t.y-du)-Math.abs(b.y-t.y-du))[0];if(s)dung.add(s);return{t,s}});
  const y0=dau?dau.y:Math.min(...trai.map(t=>t.y));
  for(const s of cot)if(!dung.has(s)&&s.y-du>y0-cao*.5)ds.push({t:null,s});
  ds.sort((a,b)=>(a.t?a.t.y:a.s.y-du)-(b.t?b.t.y:b.s.y-du));
  const ys=ds.map(d=>d.t?d.t.y:d.s.y-du),buoc=giua(ys.slice(1).map((y,i)=>y-ys[i]));
  let cuoi=ds.length;for(let i=1;i<ys.length;i++)if(ys[i]-ys[i-1]>buoc*2.4){cuoi=i;break}
  return{cao,X,X1,X2,du,ds:ds.slice(0,cuoi).map((d,i)=>({y:ys[i],t:d.t,s:d.s})),dau:!!dau};
}
// Màn hình POS kiểu mới: mỗi hàng có tên, ngay dưới là "Số giao dịch: N", số tiền ở bên phải
const soGd=t=>{const m=t.trim().match(/(\d{1,4})[^\dA-Za-z]*$/);return m?+m[1]:null};
function timBangMoi(tu){
  tu=tu.filter(w=>/[\p{L}\d]/u.test(w.t)&&w.c>5);
  const cao=giua(tu.filter(w=>w.c>70&&/[\p{L}\d]{3}/u.test(w.t)).map(w=>w.y1-w.y0))||22;
  tu=tu.filter(w=>w.y1-w.y0<cao*2.6&&w.y1-w.y0>cao*.3);
  const hang=[];
  for(const w of [...tu].sort((a,b)=>a.x0-b.x0)){const y=(w.y0+w.y1)/2;
    const s=hang.filter(s=>Math.abs(s.y-y)<cao*.5&&w.x0-s.x1<cao*1.5&&w.x0-s.x1>-cao).sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y))[0];
    if(s){s.t+=' '+w.t;s.x1=Math.max(s.x1,w.x1);s.y=(s.y*s.n+y)/++s.n}else hang.push({t:w.t,x0:w.x0,x1:w.x1,y,n:1})}
  const laGd=s=>{const k=khongDau(s.t).replace(/\d+$/,'');return k.length>6&&lech(k.slice(-10),'SOGIAODICH')<=3};
  let gd=hang.filter(laGd);if(gd.length<2)return null;
  const X=gd.map(s=>s.x0).sort((a,b)=>gd.filter(s=>Math.abs(s.x0-b)<cao*1.5).length-gd.filter(s=>Math.abs(s.x0-a)<cao*1.5).length)[0];
  gd=gd.filter(s=>Math.abs(s.x0-X)<cao*2);if(gd.length<2)return null;
  const ten=hang.filter(s=>!gd.includes(s)&&Math.abs(s.x0-X)<cao*3&&/\p{L}{2}/u.test(s.t)).map(s=>({...s,ten:s.t.replace(/^[\W_]+/,'')})).map(s=>({...s,...timDong(s.ten)}));
  const lui=giua(gd.map(g=>ten.filter(t=>g.y-t.y>cao*.5&&g.y-t.y<cao*2.2).sort((a,b)=>b.y-a.y)[0]).map((t,i)=>t?gd[i].y-t.y:0).filter(Boolean))||cao*1.1;
  const tren=Math.min(...gd.map(g=>g.y))-lui-cao,tien=hang.filter(s=>s.x0>X+cao*6&&/\d[\d.,\s]{3,}|^\W*0\s*\D?$/.test(s.t));
  const gan=gd.map(g=>tien.filter(s=>Math.abs(s.y-g.y+lui/2)<cao*1.3).sort((a,b)=>a.x0-b.x0)[0]).filter(Boolean);if(!gan.length)return null;
  const X1=giua(gan.map(s=>s.x1)),cot=tien.filter(s=>Math.abs(s.x1-X1)<cao*2),X2=Math.min(...cot.map(s=>s.x0));
  const du=giua(cot.map(s=>gd.filter(g=>Math.abs(s.y-g.y+lui/2)<cao*1.3).map(g=>s.y-g.y+lui)[0]).filter(x=>x!==undefined));
  // Gộp theo hàng: thấy số giao dịch, tên hoặc số tiền là có hàng, thứ còn thiếu sẽ đọc lại ở bước sau
  const ds=[],them=(y,k,v)=>{const q=ds.find(q=>Math.abs(q.y-y)<cao*1.1);if(q){if(!q[k])q[k]=v}else ds.push({y,[k]:v})};
  for(const g of gd)them(g.y-lui,'gd',g);for(const t of ten)if(ds.some(q=>Math.abs(q.y-t.y)<cao*1.1)||t.ma&&t.y>tren)them(t.y,'t',t);for(const s of cot)if(s.y>tren)them(s.y-du,'s',s);
  // Hàng đầu bị đọc sót số giao dịch: lùi lên từng bước, còn số tiền thẳng cột thì vẫn là một hàng của bảng
  ds.sort((a,b)=>a.y-b.y);const buoc=giua(ds.slice(1).map((q,i)=>q.y-ds[i].y));
  for(let s;buoc&&(s=cot.find(s=>Math.abs(ds[0].y-buoc-(s.y-du))<cao*.9));){const y=s.y-du,t=ten.filter(t=>Math.abs(t.y-y)<cao*.8)[0];ds.unshift({y,s,...(t?{t}:{})})}
  const rg=Math.max(...gd.map(g=>g.x1-g.x0));
  for(const q of ds){const g=q.gd;q.gd={x0:X,x1:(g?Math.max(g.x1,X+rg):X+rg)+cao*.6,y:g?g.y:q.y+lui,doc:g?soGd(g.t):null}}
  ds.sort((a,b)=>a.y-b.y);return{cao,X,X1,X2,du,ds,dau:true};
}
const LUOT=[[2,42],[0,30],[2,58],[1,30],[1,42],[0,42],[2,30],[1,58]];
const phieu=()=>({m:new Map,n:0,nhat(k){return this.m.size===1&&this.n>=k},them(v,k=1){if(v===null||v===undefined||isNaN(v))return;this.m.set(v,(this.m.get(v)||0)+k);this.n+=k},
  kq(){let v=null,k=0;for(const[a,b]of this.m)if(b>k){v=a;k=b}return{v,chac:k>=4&&k/this.n>=.75}}});

// bm: ImageBitmap; doc(canvas, kiểu trang, 'chu'|'so') trả dữ liệu tesseract; bao(0..1) tiến độ
async function docPOS(bm,doc,bao=()=>{}){
  let tot=null,buoc=0;
  for(const rong of [1600,2200,1200]){
    let g=0,c=lamPhang(bm,rong),d=await doc(c,'11');bao(.12+.12*buoc);
    g=nghieng(d);if(Math.abs(g)>.004){c=lamPhang(bm,rong,-g);d=await doc(c,'11')}bao(.2+.12*buoc++);
    const tu=tuCua(d),b=timBangMoi(tu)||timBang(tu);if(!b)continue;
    b.diem=b.ds.filter(r=>r.t&&r.s).length-b.ds.filter(r=>!r.t||!r.s).length*.5;
    if(!tot||b.diem>tot.diem)tot={...b,g,rong};
    if(b.dau&&b.ds.length>=4&&b.ds.every(r=>r.t&&r.s&&soTien(r.s.t)!==null))break;
  }
  if(!tot||!tot.ds.some(r=>r.s))return null;
  const {cao,g,rong,du}=tot,ra=[];
  // Đọc lại từng ô ở nhiều cỡ rồi bỏ phiếu
  const nen=[1,1.45,1.9].map(k=>lamPhang(bm,Math.round(Math.min(rong*k,Math.sqrt(9e6*bm.width/bm.height))),-g));
  const cat=(c,x0,x1,y,h,tang)=>{const k=c.width/rong,l=Math.max(0,x0*k),w=Math.min(c.width,x1*k)-l,H=h*k,o=document.createElement('canvas'),v=tang/(cao*k);o.width=Math.round(w*v+24);o.height=Math.round(H*v+24);
    const q=o.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,o.width,o.height);q.imageSmoothingQuality='high';q.drawImage(c,l,y*k-H/2,w,H,12,12,w*v,H*v);return o};
  let i=0;
  for(const r of tot.ds){
    const P=phieu(),B=phieu(),yt=r.s?r.s.y:r.y+du;let ten=r.t?r.t.ten:'',ma=r.t?r.t.ma:null,lechTen=r.t&&ma?r.t.d:1;
    if(r.s)P.them(soTien(r.s.t));
    // Ô số đọc bằng bộ chữ số riêng ('so'); dừng sớm khi 4 lượt đầu đều giống nhau
    for(const [k,tang] of LUOT){if(P.nhat(4))break;P.them(soTien((await doc(cat(nen[k],tot.X2-cao*2,tot.X1+cao*.7,yt,cao*1.75,tang),'7','so')).text))}
    if(r.gd){B.them(r.gd.doc);for(const [k,tang] of LUOT){if(B.nhat(4))break;B.them(soGd((await doc(cat(nen[k],r.gd.x0-cao*.3,r.gd.x1,r.gd.y,cao*1.5,tang),'7','so')).text))}}
    else if(r.t)for(const [k,tang] of LUOT){if(B.nhat(4))break;B.them(soBill((await doc(cat(nen[k],r.t.x1-cao*3.2,r.t.x1+cao*.5,r.y,cao*1.75,tang),'7','so')).text))}
    if(!r.gd&&r.t&&!B.n)for(const [k,tang] of LUOT){if(B.nhat(4))break;B.them(soBill((await doc(cat(nen[k],r.t.x1-cao*1.2,r.t.x1+cao*4.5,r.y,cao*1.75,tang),'7','so')).text))}
    if(!r.t||!ma)for(const tang of [30,42]){const z=await doc(cat(nen[1],tot.X-cao*.6,tot.X2-cao*2,r.y,cao*1.75,tang),'7');const m=z.text.match(/^(.*\S)\s*[(\[{](\d+)[)\]}]/);
      const n=(m?m[1]:z.text).replace(/^[\W_]+/,'').trim();if(m)B.them(+m[2]);const k=timDong(n);if(k.ma){ma=k.ma;lechTen=k.d;ten=n;break}if(!ten)ten=n}
    const p=P.kq(),b=B.kq();
    ra.push({ma,ten,tenChac:!!ma&&lechTen<=.2,tien:p.v,tienChac:p.chac,bill:b.v,billChac:b.chac,_p:[...P.m],_b:[...B.m],hinh:hinhHang(r,yt)});
    bao(.5+.5*++i/tot.ds.length);
  }
  // Màn hình POS xếp số tiền giảm dần: số nào phá thứ tự thì phải xem lại
  for(let k=1;k<ra.length;k++)if(ra[k].tien!==null&&ra[k-1].tien!==null&&ra[k].tien>ra[k-1].tien)ra[k].tienChac=ra[k-1].tienChac=false;
  const kc=giua(tot.ds.slice(1).map((r,k)=>r.y-tot.ds[k].y));ra.sot=tot.ds.some((r,k)=>k&&r.y-tot.ds[k-1].y>kc*1.6); // khoảng trống lớn: có thể sót một dòng
  return ra;
  function hinhHang(r,yt){ // ảnh thật của tên và số tiền, để đối chiếu
    const k=bm.width/rong,h=cao*2.1*k,o=document.createElement('canvas'),q=o.getContext('2d'),w1=((r.t?r.t.x1+(r.t.ngoac?0:cao*4):tot.X+cao*14)-tot.X+cao)*k,w2=(tot.X1-tot.X2+cao*2)*k,v=44/h;
    o.width=(w1+w2)*v;o.height=44;const H=bm.height;
    const ve=(sx,sy,w,dx)=>{q.save();q.beginPath();q.rect(dx,0,w*v,44);q.clip();q.translate(dx,0);q.scale(v,v);q.translate(-sx,-(sy-h/2));q.translate(bm.width/2,H/2);q.rotate(-g);q.translate(-bm.width/2,-H/2);q.drawImage(bm,0,0);q.restore()};
    ve((tot.X-cao*.5)*k,r.y*k,w1,0);ve((tot.X2-cao)*k,yt*k,w2,w1*v);return o.toDataURL('image/jpeg',.8);
  }
}
