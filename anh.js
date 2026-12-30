var ANH={ds:{},viec:{},gui:{},img:{},bc:{},ngay:'',loc:'all',nguoi:'',dang:'',xem:null,cho:[],bay:0,hen:0};
var ANHI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3.500l1.500-2.500h6L16.500 8H20a1 1 0 0 1 1 1v9.500a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.300" r="3.600"/></svg>';
function anhE(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function anhHai(n){return ('0'+n).slice(-2)}
function anhIso(d){return d.getFullYear()+'-'+anhHai(d.getMonth()+1)+'-'+anhHai(d.getDate())}
function anhNay(){return anhIso(new Date())}
function anhGoi(ten,args,ok,bad){
  if(!(window.google&&google.script&&google.script.run))return bad(new Error('Bản xem thử không lưu ảnh'));
  var r=google.script.run.withSuccessHandler(ok).withFailureHandler(function(e){bad(e&&e.message?e:new Error(String(e)))});
  r[ten].apply(r,args);
}
function anhVe(){if(typeof render==='function')render()}
addEventListener('message',function(e){
  if(e.source!==top||['https://so2nuitruc.github.io','https://kill3394.github.io'].indexOf(e.origin)<0||!e.data||e.data.nt!=='ai')return;
  ANH.nguoi=String(e.data.ten||(e.data.bn?'Bù nhìn':''));
});

function anhNut(ma,ten,khu,ngay,khoa){
  ANH.viec[ma]={ten:ten,khu:khu,ngay:ngay||''};
  var l=ANH.ds[ma]||[],g=ANH.gui[ma],m=anhE(ma),h='';
  if(l.length)h+='<button type="button" class="co" data-anh="xem" data-ma="'+m+'">'+ANHI+'Xem ảnh'+(l.length>1?' ('+l.length+')':'')+' · '+anhE(l[l.length-1].g)+'</button>';
  if(g&&g.tt==='dang')h+='<span role="status">Đang lưu ảnh…</span>';
  else if(g)h+='<button type="button" class="loi" data-anh="lai" data-ma="'+m+'">'+ANHI+'Chưa lưu được, gửi lại</button>';
  else if(!khoa)h+='<button type="button" data-anh="chup" data-ma="'+m+'" aria-label="Chụp ảnh '+anhE(ten)+'">'+ANHI+(l.length?'Chụp thêm':'Chụp ảnh')+'</button>';
  return h?'<div class="anhd">'+h+'</div>':'';
}

function anhMo(f){
  if(window.createImageBitmap)return createImageBitmap(f,{imageOrientation:'from-image'}).catch(function(){return anhMo2(f)});
  return anhMo2(f);
}
function anhMo2(f){return new Promise(function(ok,bad){var i=new Image(),u=URL.createObjectURL(f);i.onload=function(){URL.revokeObjectURL(u);ok(i)};i.onerror=function(){URL.revokeObjectURL(u);bad(new Error('Không đọc được ảnh'))};i.src=u})}
function anhThu(bm,canh,q){
  var k=Math.min(1,canh/Math.max(bm.width,bm.height)),c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(bm.width*k));c.height=Math.max(1,Math.round(bm.height*k));
  var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(bm,0,0,c.width,c.height);
  return c.toDataURL('image/jpeg',q).split(',')[1]||'';
}
function anhUrl(b64){
  var s=atob(b64),a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);
  return URL.createObjectURL(new Blob([a],{type:'image/jpeg'}));
}
function anhBao(t){var m=document.getElementById('msg');if(m){m.textContent=t;setTimeout(function(){if(m.textContent===t)m.textContent=''},7000)}}
function anhChon(f){
  var ma=ANH.dang,v=ANH.viec[ma];if(!f||!v)return;
  if(ANH.gui[ma]&&ANH.gui[ma].tt==='dang')return;
  ANH.gui[ma]={tt:'dang'};anhVe();
  anhMo(f).then(function(bm){
    var a=anhThu(bm,1280,.62);if(a.length>6e5)a=anhThu(bm,1024,.5);
    var u='a'+Date.now().toString(36)+Math.random().toString(36).slice(2,10)+'0000';
    ANH.gui[ma]={tt:'loi',r:{u:u,ma:ma,ten:v.ten,khu:v.khu,ngay:v.ngay,nguoi:ANH.nguoi,anh:a,nho:anhThu(bm,400,.55)}};
    if(bm.close)bm.close();
    anhGui(ma);
  }).catch(function(){delete ANH.gui[ma];anhBao('Không đọc được ảnh vừa chụp, bạn chụp lại nhé.');anhVe()});
}
function anhGui(ma){
  var g=ANH.gui[ma];if(!g||!g.r||g.tt==='dang')return;
  g.tt='dang';anhVe();
  anhGoi('anhLuu',[g.r],function(p){
    p.moi=1;ANH.img[p.u]={nho:anhUrl(g.r.nho),to:anhUrl(g.r.anh)};
    var l=ANH.ds[ma]=ANH.ds[ma]||[];if(!l.some(function(x){return x.u===p.u}))l.push(p);
    var b=ANH.bc[p.ng];if(b&&b.anh&&!b.anh.some(function(x){return x.u===p.u}))b.anh.push({u:p.u,ng:p.ng,g:p.g,n:p.n,m:ma,t:g.r.ten,k:g.r.khu});
    delete ANH.gui[ma];var bm=document.getElementById('msg');if(bm&&/^Chưa lưu được ảnh/.test(bm.textContent))bm.textContent='';anhVe();
  },function(e){
    g.tt='loi';
    if(/đã đủ|không hợp lệ/.test(e.message))delete ANH.gui[ma];
    anhBao('Chưa lưu được ảnh: '+e.message.replace(/^(Error|Exception):\s*/,''));anhVe();
  });
}
addEventListener('beforeunload',function(e){for(var k in ANH.gui){e.preventDefault();e.returnValue='';return}});

function anhGop(ds,mas){
  mas.forEach(function(m){
    var l=(ds[m]||[]).slice();
    (ANH.ds[m]||[]).forEach(function(x){if(x.moi&&!l.some(function(y){return y.u===x.u}))l.push(x)});
    if(l.length)ANH.ds[m]=l;else delete ANH.ds[m];
  });
}
var ANHT={};
function anhTaiTem(mas,gap){
  var k=mas.slice().sort().join();
  if(ANHT.ban||document.hidden||!mas.length||(!gap&&k===ANHT.k&&Date.now()-ANHT.luc<9e4))return;
  ANHT.ban=1;ANHT.k=k;ANHT.luc=Date.now();
  anhGoi('anhTom',[mas],function(r){ANHT.ban=0;anhGop(r||{},mas);anhVe()},function(){ANHT.ban=0});
}
function anhTaiNgay(ngay,gap){
  var b=ANH.bc[ngay]=ANH.bc[ngay]||{};
  if(b.ban||document.hidden||(!gap&&b.luc&&Date.now()-b.luc<6e4))return;
  b.ban=1;b.luc=Date.now();
  anhGoi('anhNgay',[ngay],function(r){
    b.ban=0;b.loi='';b.anh=r.anh;b.viec=r.viec;
    var t={};r.anh.forEach(function(x){(t[x.m]=t[x.m]||[]).push(x)});
    for(var m in t)if(!ANH.ds[m]||ANH.ds[m].length<=t[m].length)ANH.ds[m]=t[m];
    anhVe();
  },function(e){b.ban=0;b.loi='Chưa tải được ảnh: '+e.message;anhVe()});
}

function anhBaoCao(viecCuaNgay,loai){
  var nay=anhNay(),ng=ANH.ngay=ANH.ngay||nay,b=ANH.bc[ng]||{};
  setTimeout(function(){anhTaiNgay(ng)},0);
  var ds={},tt=[];
  function them(v){if(!ds[v.m]){ds[v.m]={m:v.m,t:v.t,k:v.k,p:v.p||'',s:v.s||'',a:[]};tt.push(ds[v.m])}return ds[v.m]}
  var viec=viecCuaNgay?viecCuaNgay(ng):b.viec;(viec||[]).forEach(them);
  (b.anh||[]).forEach(function(x){them(x).a.push(x)});
  var co=tt.filter(function(v){return v.a.length}).length,ko=tt.length-co;
  var h='<section class="anhb"><h2>Ảnh đối chiếu từng ngày</h2><div class="anhl"><button type="button" data-anh="lui" aria-label="Ngày trước">‹</button><input type="date" class="why anh-ngay" value="'+ng+'" max="'+nay+'" aria-label="Chọn ngày"><button type="button" data-anh="toi" aria-label="Ngày sau"'+(ng>=nay?' disabled':'')+'>›</button><button type="button" data-anh="nay"'+(ng===nay?' disabled':'')+'>Hôm nay</button></div>';
  if(b.loi)h+='<p class="anhp loi">'+anhE(b.loi)+' <button type="button" data-anh="tai">Tải lại</button></p>';
  else if(!b.anh)return h+'<p class="anhp" role="status">Đang tải ảnh…</p></section>';
  h+='<div class="anhk">'+[['all','Tất cả',tt.length],['co','Có ảnh',co],['ko','Chưa có ảnh',ko]].map(function(x){return '<button type="button" data-anh="loc" data-v="'+x[0]+'" class="'+(ANH.loc===x[0]?'on':'')+'" aria-pressed="'+(ANH.loc===x[0])+'">'+x[1]+' ('+x[2]+')</button>'}).join('')+'</div>';
  if(!viec&&!b.loi)h+='<p class="anhp">Ngày này không thuộc tuần đang mở nên chỉ hiện '+loai+' đã có ảnh.</p>';
  var khu=[],theo={};
  tt.forEach(function(v){if(ANH.loc!=='all'&&(ANH.loc==='co')!==!!v.a.length)return;if(!theo[v.k]){theo[v.k]=[];khu.push(v.k)}theo[v.k].push(v)});
  h+=khu.map(function(k){return '<h3>'+anhE(k)+'</h3><div class="anhg">'+theo[k].filter(function(v){return v.a.length}).concat(theo[k].filter(function(v){return !v.a.length})).map(function(v){
    var c=v.a[v.a.length-1],ph=[v.p,v.s].filter(Boolean).map(anhE).join('<br>');
    if(!c)return '<figure class="ko"><div class="anho">Chưa có ảnh</div><figcaption><b>'+anhE(v.t)+'</b>'+ph+'</figcaption></figure>';
    ANH.viec[v.m]=ANH.viec[v.m]||{ten:v.t,khu:v.k,ngay:ng};
    var i=ANH.img[c.u],src=i&&(i.nho||i.to);
    return '<figure><button type="button" class="anho" data-anh="xembc" data-ma="'+anhE(v.m)+'" aria-label="Xem ảnh '+anhE(v.t)+'">'+(src?'<img src="'+src+'" alt="">':'<span data-anhu="'+anhE(c.u)+'">'+(i&&i.loi?'Không tải được ảnh':'Đang tải…')+'</span>')+(v.a.length>1?'<b>'+v.a.length+' ảnh</b>':'')+'</button><figcaption><b>'+anhE(v.t)+'</b>Chụp '+anhE(c.g)+(c.n?', '+anhE(c.n):'')+(ph?'<br>'+ph:'')+'</figcaption></figure>';
  }).join('')+'</div>'}).join('')||'<p class="anhp">'+(tt.length?'Không có '+loai+' nào trong nhóm này.':'Ngày này chưa có ảnh nào.')+'</p>';
  clearTimeout(ANH.hen);ANH.hen=setTimeout(anhNhin,50);
  return h+'</section>';
}
function anhNhin(){
  if(!window.IntersectionObserver)return document.querySelectorAll('[data-anhu]').forEach(function(x){anhXep(x.dataset.anhu)});
  if(ANH.mat)ANH.mat.disconnect();
  ANH.mat=new IntersectionObserver(function(l){l.forEach(function(x){if(x.isIntersecting)anhXep(x.target.dataset.anhu)});anhLay()},{rootMargin:'300px'});
  document.querySelectorAll('[data-anhu]').forEach(function(x){ANH.mat.observe(x)});
}
function anhXep(u){if(!ANH.img[u]&&ANH.cho.indexOf(u)<0)ANH.cho.push(u);if(!window.IntersectionObserver)anhLay()}
function anhLay(){
  while(ANH.cho.length&&ANH.bay<3)(function(us){
    ANH.bay++;us.forEach(function(u){ANH.img[u]={}});
    function xong(r){
      ANH.bay--;
      us.forEach(function(u){
        if(r[u])ANH.img[u].nho=anhUrl(r[u]);else ANH.img[u].loi=1;
        document.querySelectorAll('[data-anhu="'+u+'"]').forEach(function(s){
          if(!ANH.img[u].nho){s.textContent='Không tải được ảnh';return}
          var i=new Image();i.alt='';i.src=ANH.img[u].nho;s.replaceWith(i);
        });
      });
      anhLay();
    }
    anhGoi('anhXem',[us,true],function(r){xong(r||{})},function(){xong({})});
  })(ANH.cho.splice(0,4));
}

function anhMoXem(ma,l){
  l=l||ANH.ds[ma]||[];if(!l.length)return;
  ANH.xem={ma:ma,l:l,i:l.length-1};anhVeXem();
}
function anhVeXem(){
  var o=document.getElementById('anhxem');if(!o){o=document.createElement('div');o.id='anhxem';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Xem ảnh');document.body.appendChild(o)}
  var x=ANH.xem;o.hidden=!x;if(!x){o.innerHTML='';return}
  var p=x.l[x.i],v=ANH.viec[x.ma]||{},i=ANH.img[p.u]=ANH.img[p.u]||{},src=i.to||i.nho;
  o.innerHTML='<button type="button" class="dong" data-anh="dong" aria-label="Đóng">✕</button><div class="khung">'+(src?'<img src="'+src+'" alt="Ảnh '+anhE(v.ten)+'">':'<span>'+(i.hong?'Không tải được ảnh, đóng rồi mở lại để thử.':'Đang tải ảnh…')+'</span>')+'</div><div class="day"><button type="button" data-anh="truoc" aria-label="Ảnh trước"'+(x.i?'':' disabled')+'>‹</button><div><b>'+anhE(v.ten)+'</b>'+anhE(v.khu)+'<br>Chụp '+anhE(p.g)+(/\//.test(p.g)?'':' '+p.ng.slice(8)+'/'+p.ng.slice(5,7))+(p.n?', '+anhE(p.n):'')+(x.l.length>1?' · ảnh '+(x.i+1)+'/'+x.l.length:'')+'</div><button type="button" data-anh="sau" aria-label="Ảnh sau"'+(x.i<x.l.length-1?'':' disabled')+'>›</button></div>';
  if(!i.to&&!i.dang){
    i.dang=1;i.hong=0;
    var het=function(r){i.dang=0;if(r&&r[p.u])i.to=anhUrl(r[p.u]);else i.hong=1;if(ANH.xem&&ANH.xem.l[ANH.xem.i]===p&&(i.to||!src)){if(i.to)anhVeXem();else o.querySelector('.khung').innerHTML='<span>Không tải được ảnh, đóng rồi mở lại để thử.</span>'}};
    anhGoi('anhXem',[[p.u],false],het,function(){het(null)});
  }
}

document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-anh]');if(!b||b.disabled)return;
  var a=b.dataset.anh,ma=b.dataset.ma;
  if(a==='chup'){ANH.dang=ma;var f=document.getElementById('anhf');f.value='';f.click()}
  else if(a==='lai')anhGui(ma);
  else if(a==='xem')anhMoXem(ma);
  else if(a==='xembc')anhMoXem(ma,((ANH.bc[ANH.ngay]||{}).anh||[]).filter(function(x){return x.m===ma}));
  else if(a==='dong'){ANH.xem=null;anhVeXem()}
  else if(a==='truoc'||a==='sau'){ANH.xem.i+=a==='sau'?1:-1;anhVeXem()}
  else if(a==='lui'||a==='toi'){var d=ANH.ngay.split('-');anhDoi(anhIso(new Date(+d[0],d[1]-1,+d[2]+(a==='toi'?1:-1))))}
  else if(a==='nay')anhDoi(anhNay());
  else if(a==='tai'){anhTaiNgay(ANH.ngay,true)}
  else if(a==='loc'){ANH.loc=b.dataset.v;anhVe()}
});
function anhDoi(n){if(n&&n<=anhNay())ANH.ngay=n;anhVe()}
document.addEventListener('change',function(e){
  if(e.target.id==='anhf')return anhChon(e.target.files[0]);
  if(e.target.classList&&e.target.classList.contains('anh-ngay')){var v=e.target.value;e.target.blur();anhDoi(v)}
});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&ANH.xem){ANH.xem=null;anhVeXem()}});
