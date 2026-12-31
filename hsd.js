function anhHSD(t,it){return TRUOC.gui[t.id]?'<div class="anhd"><span role="status">Đang lưu ảnh…</span></div>':anhNut(t.id,it.name,it.area)}
// ẢNH TRƯỚC KHI DÁN: ảnh giữ trong máy tới khi bấm dán, tem lưu xong mới gửi ảnh theo mã tem đó
var TRUOC={anh:{},gui:{},dang:''};
function truocCo(k){var a=TRUOC.anh[k];if(a&&Date.now()-a.luc>18e5){truocBo(k);a=null}return a}
function truocBo(k){var a=TRUOC.anh[k];if(a){URL.revokeObjectURL(a.url);delete TRUOC.anh[k]}}
function truocMay(k){TRUOC.dang=k;var f=document.getElementById('anhf');f.value='';f.click()}
function truocNut(it,n){
  var a=truocCo(it.key);
  return '<div class="anhd truoc">'+(a?'<img src="'+a.url+'" alt="Ảnh vừa chụp"><span role="status">Đã có ảnh, bấm 🏷️ để dán</span>':'<span>Chụp ảnh tem trước rồi mới dán được</span>')+'<button type="button" data-truoc="'+n+'" aria-label="Chụp ảnh trước khi dán '+anhE(it.name)+'">'+ANHI+(a?'Chụp lại':'Chụp ảnh')+'</button></div>';
}
function truocXong(){
  for(var id in TRUOC.gui){
    var g=TRUOC.gui[id],t=D.tags.filter(function(x){return x.id===id})[0],it=D.items.filter(function(x){return x.key===g.key})[0];delete TRUOC.gui[id];
    if(t){ANH.viec[id]={ten:it?it.name:t.key.split('|')[1],khu:t.key.split('|')[0],ngay:''};ANH.dang=id;anhChon(g.a.f);URL.revokeObjectURL(g.a.url)}
    else if(!TRUOC.anh[g.key]){TRUOC.anh[g.key]=g.a;if(D.tags.some(function(x){return x.key===g.key}))more[g.key]=1}
  }
}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-truoc],[data-anh=chup]');if(!b)return;
  if(b.dataset.truoc)truocMay(D.items[b.dataset.truoc].key);else TRUOC.dang='';
},true);
document.addEventListener('change',function(e){
  var k=TRUOC.dang,f;if(e.target.id!=='anhf'||!k)return;
  e.stopImmediatePropagation();TRUOC.dang='';f=e.target.files[0];if(!f)return;
  // chép ảnh vào bộ nhớ, vì lần chụp sau có thể ghi đè file của máy ảnh
  f.arrayBuffer().then(function(b){f=new Blob([b],{type:f.type||'image/jpeg'});return anhMo(f)}).then(function(bm){if(bm.close)bm.close();truocBo(k);TRUOC.anh[k]={f:f,url:URL.createObjectURL(f),luc:Date.now()};render()}).catch(function(){anhBao('Không đọc được ảnh vừa chụp, bạn chụp lại nhé.')});
},true);
addEventListener('beforeunload',function(e){for(var k in TRUOC.gui){e.preventDefault();e.returnValue='';return}});
setInterval(function(){anhTaiTem(D.tags.map(function(t){return t.id}))},15000);

// MÀU TEM: tìm mảng màu giống tem trong ảnh. Trả {k: thứ (0..6) hoặc -1, o: [x,y,w,h] theo tỉ lệ ảnh}
var TEMH=[[350,9,.55],[178,212,.22],[88,160,.3],[250,302,.22],[308,349,.42],[10,31,.6],[38,60,.55]];
function temMau(bm,can){
  var W=200,k=W/Math.max(bm.width,bm.height),w=Math.max(1,Math.round(bm.width*k)),h=Math.max(1,Math.round(bm.height*k)),c=document.createElement('canvas');
  c.width=w;c.height=h;var x=c.getContext('2d');x.drawImage(bm,0,0,w,h);
  var d=x.getImageData(0,0,w,h).data,lop=new Int8Array(w*h).fill(-1),i,j;
  for(i=0;i<w*h;i++){
    var r=d[i*4],g=d[i*4+1],b=d[i*4+2],M=Math.max(r,g,b),m=Math.min(r,g,b),s=M?(M-m)/M:0,H;
    if(M<70||s<.22)continue;
    H=M===r?((g-b)/(M-m)*60+360)%360:M===g?(b-r)/(M-m)*60+120:(r-g)/(M-m)*60+240;
    for(j=0;j<7;j++){var t=TEMH[j];if(s>=t[2]&&(t[0]<t[1]?H>=t[0]&&H<=t[1]:H>=t[0]||H<=t[1])){lop[i]=j;break}}
  }
  var da=new Uint8Array(w*h),tot={};
  for(i=0;i<w*h;i++){
    if(lop[i]<0||da[i])continue;
    var l=lop[i],q=[i],n=0,x0=w,x1=0,y0=h,y1=0;da[i]=1;
    while(q.length){
      var p=q.pop(),px=p%w,py=(p-px)/w;n++;
      if(px<x0)x0=px;if(px>x1)x1=px;if(py<y0)y0=py;if(py>y1)y1=py;
      // nhảy qua 2 điểm để nối các ô bị đường kẻ trắng và nét chữ cắt ra
      for(var ax=-2;ax<=2;ax++)for(var ay=-2;ay<=2;ay++){var nx=px+ax,ny=py+ay,np=ny*w+nx;if(nx<0||ny<0||nx>=w||ny>=h||da[np]||lop[np]!==l)continue;da[np]=1;q.push(np)}
    }
    var bw=x1-x0+1,bh=y1-y0+1,day=n/(bw*bh),ti=Math.max(bw,bh)/Math.min(bw,bh);
    if(n<w*h*.012||day<.42||ti>3.2)continue;
    // tem hình chữ nhật nằm gọn trong ảnh; mảng chạm nhiều mép thường là nền
    var mep=(x0<2)+(y0<2)+(x1>w-3)+(y1>h-3),v={k:l,d:n*day*day*(mep>1&&n<w*h*.6?.3:1),o:[x0/w,y0/h,bw/w,bh/h]};
    if(!tot[l]||tot[l].d<v.d)tot[l]=v;
  }
  var ds=Object.keys(tot).map(function(a){return tot[a]}).sort(function(a,b){return b.d-a.d}),dau=ds[0];
  if(!dau)return {k:-1};
  if(tot[can]&&tot[can].d>=dau.d*.35)return tot[can];
  return ds[1]&&ds[1].d>dau.d*.6?{k:-1}:dau;
}
function temThuCua(ma){var t=D.tags.filter(function(x){return x.id===ma})[0];if(!t)anhMoiViec().some(function(v){if(v.m===ma){t={exp:v.ex};return 1}});return t?new Date(t.exp).getDay():-1}
function anhMoiViec(){var l=[];for(var n in ANH.bc)l=l.concat(ANH.bc[n].viec||[]);return l}
// Cắt sát tem rồi mới gửi đọc chữ, chữ to và rõ hơn
function anhTruocLuu(bm,ma){
  var r=temMau(bm,temThuCua(ma)),o=r.k<0?[0,0,1,1]:r.o,W=bm.width,H=bm.height,dx=o[2]*.08,dy=o[3]*.12;
  var x=Math.max(0,o[0]-dx)*bm.width,y=Math.max(0,o[1]-dy)*bm.height,w=Math.min(bm.width-x,(o[2]+2*dx)*bm.width),h=Math.min(bm.height-y,(o[3]+2*dy)*bm.height);
  var k=Math.min(2,1400/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));
  c.getContext('2d').drawImage(bm,x,y,w,h,0,0,c.width,c.height);
  var q=.85,a=c.toDataURL('image/jpeg',q);while(a.length>1.5e6&&q>.3){q-=.2;a=c.toDataURL('image/jpeg',q)}
  return {mau:r.k,tem:a.split(',')[1]||'',o:r.k<0?null:[x/W,y/H,w/W,h/H,W/H]};
}
ANH.kiem={};ANH.xepKiem=[];ANH.lon=1;
function anhSauLuu(u,ma,them){anhXepKiem(u,ma,them)}
function anhXepKiem(u,ma,them){if(ANH.kiem[u]===1)return;ANH.kiem[u]=1;ANH.xepKiem.push([u,ma,them]);anhChayKiem()}
function anhGhiKq(r){
  function dat(x){if(x.u===r.u){x.c=r.c;x.d=r.d}}
  for(var m in ANH.ds)ANH.ds[m].forEach(dat);for(var n in ANH.bc)(ANH.bc[n].anh||[]).forEach(dat);
}
function anhChayKiem(){
  if(ANH.dangKiem||!ANH.xepKiem.length)return;
  var v=ANH.xepKiem.shift(),u=v[0];ANH.dangKiem=1;anhVe();
  function het(e){ANH.dangKiem=0;if(e)ANH.kiem[u]=String(e.message||e).replace(/^(Error|Exception):\s*/,'');else delete ANH.kiem[u];anhVe();anhChayKiem()}
  function gui(t){anhGoi('anhKiem',[{u:u,mau:t.mau,tem:t.tem,o:t.o}],function(r){anhGhiKq(r);het()},het)}
  if(v[2])return gui(v[2]);
  function cat(){fetch(ANH.img[u].to).then(function(r){return r.blob()}).then(anhMo).then(function(bm){gui(anhTruocLuu(bm,v[1]))}).catch(het)}
  if(ANH.img[u]&&ANH.img[u].to)return cat();
  anhGoi('anhXem',[[u],false],function(r){if(!r||!r[u])return het(new Error('Không tải được ảnh'));(ANH.img[u]=ANH.img[u]||{}).to=anhUrl(r[u]);cat()},het);
}
var TEMK={'Khớp':'ok','Đúng':'ok','Cần xem lại':'xem','Sai':'xem','Chưa đọc đủ':'mat'},TEMI={ok:'✓',xem:'!',mat:'?'};
function temNhan(x,exp){
  if(ANH.kiem[x.u]===1)return '<span class="kqn cho" role="status">Đang check tem…</span>';
  if(!x.c)return '';
  if(exp&&temCu(x,exp))return '<span class="kqn mat">? Tem đã đổi hạn, check lại</span>';
  var k=TEMK[x.c]||'mat';return '<span class="kqn '+k+'">'+TEMI[k]+' '+anhE(x.c==='Khớp'?'Tem khớp':x.c==='Đúng'?'Tem đúng':x.c==='Sai'?'Tem ghi sai':x.c)+'</span>';
}
function temCt(x){try{return JSON.parse(x.d||'{}')||{}}catch(e){return {}}}
function temCu(x,exp){var e=temCt(x).e;return !!e&&e!==exp}
// Nhãn kết quả cạnh nút chụp ở các tab ca
function anhThem(ma,l){var x=l[l.length-1],t=D.tags.filter(function(y){return y.id===ma})[0];return x?temNhan(x,t&&t.exp):''}
function temKq(x,v){
  var u=anhE(x.u),k=ANH.kiem[x.u],nut='<button type="button" data-kiem="'+u+'" data-ma="'+anhE(v.m)+'">'+(x.c?'Check lại':'Check tem')+'</button>';
  if(k===1)return '<div class="kq">'+temNhan(x)+'</div>';
  var h='<div class="kq">'+(typeof k==='string'?'<p class="bad">Chưa check được: '+anhE(k)+'</p>':'');
  if(!x.c)return h+'<div class="kqb">'+nut+'</div></div>';
  h+='<ul>'+(temCt(x).x||[]).map(function(r){var c=r[1]==='ok'||r[1]==='xem'?r[1]:'mat';return '<li class="'+c+'"><i aria-hidden="true">'+TEMI[c]+'</i><b>'+anhE(r[0])+'</b><span>'+anhE(r[2])+'</span></li>'}).join('')+'</ul>';
  return h+'<div class="kqb"><button type="button" class="dg" data-chot="1" data-u="'+u+'" aria-pressed="'+(x.c==='Đúng')+'">✓ Tem đúng</button><button type="button" class="sa" data-chot="0" data-u="'+u+'" aria-pressed="'+(x.c==='Sai')+'">✕ Tem sai</button>'+nut+'</div></div>';
}
// Mỗi tem có ảnh là một khung vừa một màn hình: tem trong app sát ảnh thật, phần check ngay dưới
ANH.chon={};
function hsdThe(v,it,so){
  var n=v.a.length,i=ANH.chon[v.m];if(!(i>=0&&i<n))i=n-1;
  var x=v.a[i],o=temCt(x).o,ai=/^(Đúng|Sai)$/.test(x.c)&&temCt(x).ai;
  return '<article class="the"><div class="thed"><span><b>'+so+'</b> · '+anhE(v.k)+' · dán '+fmt(v.l)+(v.s&&v.s!=='Đang dùng'?' · '+anhE(v.s):'')+'</span>'+temNhan(x,v.ex)+'</div>'+
    '<div class="thec">'+tem({id:v.m,start:v.st,exp:v.ex,store:v.bq},it)+'<div class="thea" style="--r:'+(o?(o[2]*o[4]/o[3]).toFixed(3):'1.333')+'">'+anhO(v.m,v.t,x,i,1,o)+'<small>Chụp '+anhE(x.g)+(x.n?', '+anhE(x.n):'')+(ai?' · '+anhE(ai)+' chốt':'')+'</small></div></div>'+
    (n>1?'<div class="then">'+v.a.map(function(y,j){return '<button type="button" data-chon="'+j+'" data-ma="'+anhE(v.m)+'" class="'+(j===i?'on':'')+'" aria-pressed="'+(j===i)+'">Ảnh '+(j+1)+' · '+anhE(y.g)+'</button>'}).join('')+'</div>':'')+temKq(x,v)+'</article>';
}
// Chia chiều cao còn lại của màn hình cho tem và ảnh. Chạy ngay sau khi vẽ, trước khi màn hình hiện
function hsdVua(){
  var l=[].slice.call(document.querySelectorAll('.the'));if(!l.length)return;
  var t=$('top'),dau=getComputedStyle(t).position==='sticky'&&t.offsetWidth>innerWidth*.6?t.offsetHeight:0,H=innerHeight-dau-20;
  document.documentElement.style.setProperty('--dau',dau+'px');
  l.forEach(function(c){c.style.minHeight='0';c.style.setProperty('--ph','100px')});
  var d=l.map(function(c){var doc=getComputedStyle(c.querySelector('.thec')).flexDirection==='column'?2:1;return Math.max(doc>1?96:150,Math.min(doc>1?230:480,(H-c.offsetHeight)/doc+100))});
  l.forEach(function(c,i){c.style.setProperty('--ph',Math.floor(d[i])+'px');c.style.minHeight=H+'px'});
}
addEventListener('resize',hsdVua);
ANH.khu='';ANH.kieu='ngay';ANH.thang='';ANH.th={};ANH.so=40;ANH.mohet={};ANH.hetmo=false;
var THU=['Chủ nhật','Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7'];
function hsdNgay(ng){var d=ng.split('-');return new Date(+d[0],d[1]-1,+d[2])}
// Cả tháng tải một lần rồi chia ra từng ngày, dùng chung kho với cách xem theo ngày
function hsdTaiThang(th,gap){
  var b=ANH.th[th]=ANH.th[th]||{};
  if(b.ban||document.hidden||(!gap&&b.luc&&Date.now()-b.luc<12e4))return;
  b.ban=1;b.luc=Date.now();
  anhGoi('anhThang',[th],function(r){
    b.ban=0;b.loi='';b.co=1;
    for(var d in ANH.bc)if(d.indexOf(th)===0&&!r.ngay[d]){ANH.bc[d].anh=[];ANH.bc[d].viec=[];ANH.bc[d].het=[]}
    for(var n in r.ngay){var c=ANH.bc[n]=ANH.bc[n]||{};c.anh=r.ngay[n].anh;c.viec=r.ngay[n].viec;c.het=r.ngay[n].het;c.luc=Date.now()}
    anhVe();
  },function(e){b.ban=0;b.loi='Chưa tải được ảnh của tháng: '+e.message;anhVe()});
}
function hsdThanh(nay){
  var th=ANH.thang,nt=nay.slice(0,7),t=ANH.kieu==='thang';
  var k='<div class="anhk kieu">'+[['ngay','Theo ngày'],['thang','Cả tháng']].map(function(x){return '<button type="button" data-kieu="'+x[0]+'" class="'+(ANH.kieu===x[0]?'on':'')+'" aria-pressed="'+(ANH.kieu===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>';
  if(!t)return anhNgayBar(ANH.ngay,nay).replace('</h2>','</h2>'+k);
  return '<h2>Ảnh đối chiếu cả tháng</h2>'+k+'<div class="anhl"><button type="button" data-thg="-1" aria-label="Tháng trước">‹</button><input type="month" class="why anh-ngay-thang" value="'+th+'" max="'+nt+'" aria-label="Chọn tháng"><button type="button" data-thg="1" aria-label="Tháng sau"'+(th>=nt?' disabled':'')+'>›</button><button type="button" data-thg="0"'+(th===nt?' disabled':'')+'>Tháng này</button></div>';
}
// Tem đến hạn trong ca. Ca sáng 2h đến 15h, ca tối 15h đến 2h sáng hôm sau, giống cách app tự chọn ca
function hsdHet(ng){
  var g=hsdNgay(ng),dau=new Date(g).setHours(2,0,0,0),giua=new Date(g).setHours(15,0,0,0);g.setDate(g.getDate()+1);var cuoi=g.setHours(2,0,0,0);
  var l=((ANH.bc[ng]||{}).het||[]).map(function(v){
    var t=D.tags.filter(function(x){return x.id===v.m})[0];
    return t?Object.assign({},v,{k:t.key.split('|')[0],ex:t.exp}):v.s==='Đang dùng'?Object.assign({},v,{s:'Đã đóng'}):v;
  }).filter(function(v){return v.ex>=dau&&v.ex<cuoi&&(!ANH.khu||v.k===ANH.khu)}).sort(function(a,b){return a.ex-b.ex});
  return {am:l.filter(function(v){return v.ex<giua}),list:l.filter(function(v){return v.ex>=giua})};
}
// Mặc định thu gọn còn một dòng. Mở rộng thì danh sách nằm trong khung cuộn riêng nên không dài quá màn hình. mo=true: luôn mở (báo cáo cả tháng đã có nút riêng)
function hsdHetVe(ng,mo){
  var h=hsdHet(ng),ca=ANH.ca||shiftView(),l=h[ca],now=Date.now(),ra=mo||ANH.hetmo,q=h.am.concat(h.list).filter(function(v){return v.s==='Đang dùng'&&now>v.ex}).length;
  function gio(t){return anhHai(new Date(t).getHours())+':'+anhHai(new Date(t).getMinutes())}
  var r='<div class="het">'+(mo?'':'<button type="button" class="hetd" data-hetmo="1" aria-expanded="'+!!ra+'"><span><b>⏰ Tem hết hạn trong ca</b><small>Sáng '+h.am.length+' · Tối '+h.list.length+(q?' · <i>'+q+' quá hạn chưa huỷ</i>':'')+'</small></span><span class="hetm">'+(ra?'Thu gọn ▴':'Mở rộng ▾')+'</span></button>');
  if(!ra)return r+'</div>';
  Promise.resolve().then(function(){var u=document.querySelector('.hetl');if(u&&u.dataset.k===ANH.hetk)u.scrollTop=ANH.hety||0});
  return r+'<div class="anhk">'+[['am','Ca sáng'],['list','Ca tối']].map(function(x){return '<button type="button" data-ca="'+x[0]+'" class="'+(ca===x[0]?'on':'')+'" aria-pressed="'+(ca===x[0])+'">'+x[1]+' ('+h[x[0]].length+')</button>'}).join('')+'</div>'+
    (l.length?'<ul class="hetl" data-k="'+ng+ca+anhE(ANH.khu)+'">'+l.map(function(v){
      var qua=now>v.ex,mo=v.s==='Đang dùng',c=C[new Date(v.ex).getDay()],xau=mo?qua:v.s==='Đã dùng hết'&&v.d>v.ex;
      var tt=mo?(qua?'Quá hạn, chưa huỷ':left(v.ex)):v.s+(v.d?' lúc '+gio(v.d):'')+(xau?', sau hạn':'');
      return '<li style="--c:'+c[1]+'"><b>'+anhE(v.t)+'</b><span>'+anhE(v.k)+' · hạn '+gio(v.ex)+'</span><em class="'+(xau?'xem':mo?'mat':'ok')+'">'+anhE(tt)+'</em></li>'}).join('')+'</ul>':'<p class="anhp">Không có tem nào hết hạn trong ca này.</p>')+'</div>';
}
// app vẽ lại 30 giây một lần, giữ nguyên chỗ đang cuộn trong danh sách
document.addEventListener('scroll',function(e){var u=e.target;if(u.classList&&u.classList.contains('hetl')&&u.isConnected){ANH.hetk=u.dataset.k;ANH.hety=u.scrollTop}},true);
function anhBCHSD(){
  var nay=anhNay(),thang=ANH.kieu==='thang',ng=ANH.ngay=ANH.ngay||nay,th=ANH.thang=ANH.thang||nay.slice(0,7),goc=thang?ANH.th[th]||{}:ANH.bc[ng]||{};
  setTimeout(function(){if(thang)hsdTaiThang(th);else anhTaiNgay(ng)},0);
  var h='<section class="anhb hsdb">'+hsdThanh(nay);
  if(goc.loi)h+='<p class="anhp loi">'+anhE(goc.loi)+' <button type="button" '+(thang?'data-taithang="1"':'data-anh="tai"')+'>Tải lại</button></p>';
  if(!(thang?goc.co:goc.anh))return h+(goc.loi?'':'<p class="anhp" role="status">Đang tải ảnh…</p>')+'</section>';
  var ngs=thang?Object.keys(ANH.bc).filter(function(d){return d.indexOf(th)===0&&d<=nay&&ANH.bc[d].anh}).sort().reverse():[ng],tt=[];
  ngs.forEach(function(d){var b=ANH.bc[d];(b.viec||[]).forEach(function(v){tt.push(Object.assign({},v,{ng:d,a:b.anh.filter(function(x){return x.m===v.m})}))})});
  // tem đã chuyển khu hoặc đã đóng ở máy này thì theo dữ liệu mới nhất
  tt.forEach(function(v){var t=D.tags.filter(function(x){return x.id===v.m})[0];if(t){v.key=t.key;v.k=t.key.split('|')[0];v.st=t.start;v.ex=t.exp}});
  function can(v){return v.a.some(function(x){return x.c&&(TEMK[x.c]!=='ok'||temCu(x,v.ex))})}
  function qua(v){var l=ANH.loc;return l==='co'?v.a.length:l==='ko'?!v.a.length:l==='xem'?can(v):true}
  var khu=[],coHet={};D.items.forEach(function(i){if(khu.indexOf(i.area)<0)khu.push(i.area)});
  tt.forEach(function(v){if(khu.indexOf(v.k)<0)khu.push(v.k)});
  ngs.forEach(function(d){(ANH.bc[d].het||[]).forEach(function(v){coHet[v.k]=1;if(khu.indexOf(v.k)<0)khu.push(v.k)})});
  khu=khu.filter(function(k){return coHet[k]||tt.some(function(v){return v.k===k})});
  if(khu.indexOf(ANH.khu)<0)ANH.khu='';
  function chip(k,l){var c=l.filter(function(v){return v.a.length}).length;return '<button type="button" data-khu="'+anhE(k)+'" class="'+(ANH.khu===k?'on':'')+'" aria-pressed="'+(ANH.khu===k)+'">'+anhE(k||'Tất cả khu vực')+'<small>'+c+'/'+l.length+' có ảnh</small></button>'}
  if(khu.length)h+='<div class="khuc">'+chip('',tt)+khu.map(function(k){return chip(k,tt.filter(function(v){return v.k===k}))}).join('')+'</div>';
  if(!thang)h+=hsdHetVe(ng)+'<h3>Tem đã dán và ảnh</h3>';
  if(!tt.length&&!thang)return h+'<p class="anhp">Ngày này không có tem nào đang dùng.</p></section>';
  var o=tt.filter(function(v){return !ANH.khu||v.k===ANH.khu});
  h+=anhLocBar([['all','Tất cả',o.length],['co','Có ảnh',o.filter(function(v){return v.a.length}).length],['ko','Chưa có ảnh',o.filter(function(v){return !v.a.length}).length],['xem','Tem cần xem',o.filter(can).length]]);
  var chua=0;o.forEach(function(v){v.a.forEach(function(x){if(!x.c&&!ANH.kiem[x.u])chua++})});
  if(chua)h+='<p><button type="button" class="kht" data-kiemhet="1">Check '+chua+' ảnh chưa check</button></p>';
  var tong=o.filter(function(v){return v.a.length&&qua(v)}).length,thu=0;Promise.resolve().then(hsdVua);
  function nhom(l0,H){return khu.map(function(k){
    var l=l0.filter(function(v){return v.k===k}).sort(function(x,y){return !x.a.length-!y.a.length||x.l-y.l});if(!l.length)return '';
    return '<'+H+'>📍 '+anhE(k)+' ('+l.length+' tem)</'+H+'>'+l.map(function(v,i){
      var it=D.items.filter(function(i){return i.key===v.key})[0]||D.items.filter(function(i){return i.name===v.t})[0]||{hsd:'',note:''};
      it=Object.assign({},it,{name:v.t,area:v.k,key:v.key});ANH.viec[v.m]={ten:v.t,khu:v.k,ngay:''};
      if(v.a.length)return hsdThe(v,it,++thu+'/'+tong);
      return (!i||l[i-1].a.length?'<div class="temg">':'')+'<article>'+tem({id:v.m,start:v.st,exp:v.ex,store:v.bq},it)+'<small class="td">Dán lúc '+fmt(v.l)+(v.s&&v.s!=='Đang dùng'?' · '+anhE(v.s):'')+'</small><p class="chuaa">Chưa có ảnh</p></article>'+(i===l.length-1?'</div>':'');
    }).join('')}).join('')}
  var hien=o.filter(qua);
  if(!thang)h+=nhom(hien,'h3')||'<p class="anhp">Không có tem nào trong nhóm này.</p>';
  else{
    // hiện dần từng ngày để điện thoại không bị nặng
    var dem=0,con=0,co=0;
    ngs.forEach(function(d){
      var l=hien.filter(function(v){return v.ng===d}),e=hsdHet(d),ne=e.am.length+e.list.length;if(!l.length&&!ne)return;
      if(co&&dem+l.length>ANH.so){con++;dem=1e9;return}
      dem+=l.length;co=1;
      h+='<div class="ngayt" data-ng="'+d+'"><h3 class="ngh">'+THU[hsdNgay(d).getDay()]+', '+d.slice(8)+'/'+d.slice(5,7)+(l.length?' · '+l.length+' tem':'')+'</h3>'+
        (ne?'<button type="button" data-mohet="'+d+'" aria-expanded="'+!!ANH.mohet[d]+'">⏰ Hết hạn trong ca: sáng '+e.am.length+', tối '+e.list.length+' '+(ANH.mohet[d]?'▴':'▾')+'</button>'+(ANH.mohet[d]?hsdHetVe(d,true):''):'')+nhom(l,'h4')+'</div>';
    });
    if(con)h+='<p><button type="button" data-them="1">Xem tiếp '+con+' ngày trước đó</button></p>';
    if(!co)h+='<p class="anhp">Tháng này không có tem nào trong nhóm này.</p>';
  }
  anhHen();
  return h+'</section>';
}
function hsdDoiThang(t){if(/^\d{4}-\d\d$/.test(t)&&t<=anhNay().slice(0,7)){ANH.thang=t;ANH.so=40}anhVe()}
// Ở cách xem cả tháng, bấm vào ngày nào thì các nút bên trong làm việc với ngày đó
document.addEventListener('click',function(e){var n=e.target.closest&&e.target.closest('[data-ng]');if(n)ANH.ngay=n.dataset.ng},true);
document.addEventListener('change',function(e){if(e.target.classList&&e.target.classList.contains('anh-ngay-thang')){var v=e.target.value;e.target.blur();hsdDoiThang(v)}});
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-kieu],[data-thg],[data-ca],[data-hetmo],[data-mohet],[data-them],[data-taithang],[data-chon]');if(!b||b.disabled)return;
  var s=b.dataset;
  if(s.kieu){if(s.kieu===ANH.kieu)return;ANH.kieu=s.kieu;ANH.loc=s.kieu==='thang'?'co':'all';ANH.so=40;if(s.kieu==='thang')ANH.thang=(ANH.ngay||anhNay()).slice(0,7)}
  else if(s.thg){var d=ANH.thang.split('-');return hsdDoiThang(s.thg==='0'?anhNay().slice(0,7):anhIso(new Date(+d[0],d[1]-1+ +s.thg,1)).slice(0,7))}
  else if(s.chon)ANH.chon[s.ma]=+s.chon;
  else if(s.ca)ANH.ca=s.ca;
  else if(s.hetmo)ANH.hetmo=!ANH.hetmo;
  else if(s.mohet)ANH.mohet[s.mohet]=!ANH.mohet[s.mohet];
  else if(s.them)ANH.so+=40;
  else return hsdTaiThang(ANH.thang,true);
  anhVe();
});
// Tìm kiếm ra tem đã dán: sửa giờ bắt đầu rồi lưu
function suaNgay(t,it){return '<label class="sua">Ngày giờ bắt đầu'+(wait(it,t)?' (giờ làm)':'')+'<input class="gio" type="datetime-local" data-id="'+t.id+'" value="'+local(new Date(edits[t.id]||t.start))+'"></label><div class="row acts"><button data-a="save" data-id="'+t.id+'">💾 Lưu ngày</button></div>'}
function nutReset(){return '<button class="rsopen" data-a="rsopen" title="Reset tem" aria-label="Reset tem"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg></button>'}
// Tem vừa đóng: bỏ ảnh khỏi máy này ngay, server xoá ảnh cùng lúc đóng tem
function anhBo(ma){
  delete TRUOC.gui[ma];
  delete ANH.ds[ma];delete ANH.gui[ma];
  for(var n in ANH.bc){var b=ANH.bc[n];if(b.anh)b.anh=b.anh.filter(function(x){return x.m!==ma});if(b.viec)b.viec=b.viec.filter(function(v){return v.m!==ma});b.luc=0}
}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-khu],[data-kiem],[data-kiemhet],[data-chot]');if(!b||b.disabled)return;
  var s=b.dataset;
  if(s.khu!==undefined){ANH.khu=s.khu;return anhVe()}
  if(s.kiem){ANH.kiem[s.kiem]=0;return anhXepKiem(s.kiem,s.ma)}
  if(s.kiemhet){var bc=ANH.kieu==='thang'?{anh:[],viec:[]}:ANH.bc[ANH.ngay]||{},vk={};if(ANH.kieu==='thang')for(var n in ANH.bc)if(n.indexOf(ANH.thang)===0){bc.anh=bc.anh.concat(ANH.bc[n].anh||[]);bc.viec=bc.viec.concat(ANH.bc[n].viec||[])}(bc.viec||[]).forEach(function(v){vk[v.m]=v.k});D.tags.forEach(function(t){vk[t.id]=t.key.split('|')[0]});return (bc.anh||[]).forEach(function(x){if(!x.c&&!ANH.kiem[x.u]&&(!ANH.khu||vk[x.m]===ANH.khu))anhXepKiem(x.u,x.m)})}
  if(s.chot){
    var u=s.u;b.disabled=true;
    anhGoi('anhChot',[u,s.chot==='1',ANH.nguoi],function(r){anhGhiKq(r);anhVe()},function(x){b.disabled=false;anhBao('Chưa lưu được: '+x.message)});
  }
});
