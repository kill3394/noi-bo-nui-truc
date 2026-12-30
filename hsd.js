function anhHSD(t,it){return anhNut(t.id,it.name,it.area)}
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
  if(!x.c)return h+nut+'</div>';
  var d=temCt(x);h+=temNhan(x,v.ex)+(d.ai&&/^(Đúng|Sai)$/.test(x.c)?'<small>'+anhE(d.ai)+' chốt</small>':'');
  h+='<ul>'+(d.x||[]).map(function(r){var c=r[1]==='ok'||r[1]==='xem'?r[1]:'mat';return '<li class="'+c+'"><i aria-hidden="true">'+TEMI[c]+'</i><b>'+anhE(r[0])+'</b><span>'+anhE(r[2])+'</span></li>'}).join('')+'</ul><p class="ghi">? là dòng máy không đọc chắc, bạn so bằng mắt.</p>';
  return h+'<div class="kqb"><button type="button" class="dg" data-chot="1" data-u="'+u+'" aria-pressed="'+(x.c==='Đúng')+'">✓ Tem đúng</button><button type="button" class="sa" data-chot="0" data-u="'+u+'" aria-pressed="'+(x.c==='Sai')+'">✕ Tem sai</button>'+nut+'</div></div>';
}
ANH.khu='';
function anhBCHSD(){
  var nay=anhNay(),ng=ANH.ngay=ANH.ngay||nay,b=ANH.bc[ng]||{};
  setTimeout(function(){anhTaiNgay(ng)},0);
  var h='<section class="anhb hsdb">'+anhNgayBar(ng,nay);
  if(b.loi)h+='<p class="anhp loi">'+anhE(b.loi)+' <button type="button" data-anh="tai">Tải lại</button></p>';
  if(!b.anh)return h+(b.loi?'':'<p class="anhp" role="status">Đang tải ảnh…</p>')+'</section>';
  var tt=(b.viec||[]).map(function(v){return Object.assign({},v,{a:b.anh.filter(function(x){return x.m===v.m})})});
  // tem đã chuyển khu hoặc đã đóng ở máy này thì theo dữ liệu mới nhất
  tt.forEach(function(v){var t=D.tags.filter(function(x){return x.id===v.m})[0];if(t){v.key=t.key;v.k=t.key.split('|')[0];v.st=t.start;v.ex=t.exp}});
  function can(v){return v.a.some(function(x){return x.c&&(TEMK[x.c]!=='ok'||temCu(x,v.ex))})}
  function qua(v){var l=ANH.loc;return l==='co'?v.a.length:l==='ko'?!v.a.length:l==='xem'?can(v):true}
  var khu=[];D.items.forEach(function(i){if(khu.indexOf(i.area)<0)khu.push(i.area)});
  tt.forEach(function(v){if(khu.indexOf(v.k)<0)khu.push(v.k)});
  khu=khu.filter(function(k){return tt.some(function(v){return v.k===k})});
  if(khu.indexOf(ANH.khu)<0)ANH.khu='';
  function chip(k,l){var c=l.filter(function(v){return v.a.length}).length;return '<button type="button" data-khu="'+anhE(k)+'" class="'+(ANH.khu===k?'on':'')+'" aria-pressed="'+(ANH.khu===k)+'">'+anhE(k||'Tất cả khu vực')+'<small>'+c+'/'+l.length+' có ảnh</small></button>'}
  if(!tt.length)return h+'<p class="anhp">Ngày này không có tem nào đang dùng.</p></section>';
  h+='<div class="khuc">'+chip('',tt)+khu.map(function(k){return chip(k,tt.filter(function(v){return v.k===k}))}).join('')+'</div>';
  var o=tt.filter(function(v){return !ANH.khu||v.k===ANH.khu});
  h+=anhLocBar([['all','Tất cả',o.length],['co','Có ảnh',o.filter(function(v){return v.a.length}).length],['ko','Chưa có ảnh',o.filter(function(v){return !v.a.length}).length],['xem','Tem cần xem',o.filter(can).length]]);
  var chua=0;o.forEach(function(v){v.a.forEach(function(x){if(!x.c&&!ANH.kiem[x.u])chua++})});
  if(chua)h+='<p><button type="button" class="kht" data-kiemhet="1">Check '+chua+' ảnh chưa check</button></p>';
  h+=khu.filter(function(k){return !ANH.khu||k===ANH.khu}).map(function(k){
    var l=o.filter(function(v){return v.k===k&&qua(v)}).sort(function(x,y){return !x.a.length-!y.a.length||x.l-y.l});if(!l.length)return '';
    return '<h3>📍 '+anhE(k)+' ('+l.length+' tem)</h3><div class="temg">'+l.map(function(v){
      var it=D.items.filter(function(i){return i.key===v.key})[0]||D.items.filter(function(i){return i.name===v.t})[0]||{hsd:'',note:''};
      it=Object.assign({},it,{name:v.t,area:v.k,key:v.key});ANH.viec[v.m]={ten:v.t,khu:v.k,ngay:''};
      var n=v.a.length;
      return '<article>'+tem({id:v.m,start:v.st,exp:v.ex,store:v.bq},it)+'<small class="td">Dán lúc '+fmt(v.l)+(v.s&&v.s!=='Đang dùng'?' · '+anhE(v.s):'')+'</small>'+
        (n?v.a.map(function(x,i){return '<div class="anhc">'+anhO(v.m,v.t,x,i,n,temCt(x).o)+'<small>Chụp '+anhE(x.g)+(x.n?', '+anhE(x.n):'')+' · bấm để xem cả ảnh</small>'+temKq(x,v)+'</div>'}).join(''):'<p class="chuaa">Chưa có ảnh</p>')+'</article>';
    }).join('')+'</div>'}).join('')||'<p class="anhp">Không có tem nào trong nhóm này.</p>';
  anhHen();
  return h+'</section>';
}
// Tem vừa đóng: bỏ ảnh khỏi máy này ngay, server xoá ảnh cùng lúc đóng tem
function anhBo(ma){
  delete ANH.ds[ma];delete ANH.gui[ma];
  for(var n in ANH.bc){var b=ANH.bc[n];if(b.anh)b.anh=b.anh.filter(function(x){return x.m!==ma});if(b.viec)b.viec=b.viec.filter(function(v){return v.m!==ma})}
}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-khu],[data-kiem],[data-kiemhet],[data-chot]');if(!b||b.disabled)return;
  var s=b.dataset;
  if(s.khu!==undefined){ANH.khu=s.khu;return anhVe()}
  if(s.kiem){ANH.kiem[s.kiem]=0;return anhXepKiem(s.kiem,s.ma)}
  if(s.kiemhet){var bc=ANH.bc[ANH.ngay]||{},vk={};(bc.viec||[]).forEach(function(v){vk[v.m]=v.k});D.tags.forEach(function(t){vk[t.id]=t.key.split('|')[0]});return (bc.anh||[]).forEach(function(x){if(!x.c&&!ANH.kiem[x.u]&&(!ANH.khu||vk[x.m]===ANH.khu))anhXepKiem(x.u,x.m)})}
  if(s.chot){
    var u=s.u;b.disabled=true;
    anhGoi('anhChot',[u,s.chot==='1',ANH.nguoi],function(r){anhGhiKq(r);anhVe()},function(x){b.disabled=false;anhBao('Chưa lưu được: '+x.message)});
  }
});
