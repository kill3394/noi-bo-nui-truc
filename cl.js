function anhNgCL(x){return iso(addD(S.start,x.d))}
function anhKhoaCL(x){return !!lk(x.d)||new Date(anhNay())-new Date(anhNgCL(x))>8*864e5}
function anhCL(x){
  if(!x.has)return '';
  var ng=anhNgCL(x),co=conCua(x).length;
  // việc có checklist con thì chụp ở từng ý; ảnh chung đã chụp trước đó vẫn xem được
  return ng>anhNay()||(co&&!(ANH.ds[x.k]||[]).length)?'':anhNut(x.k,x.it,x.a,ng,!!co||anhKhoaCL(x),true);
}

// CHECKLIST CON: chủ trang thêm các ý cho từng việc, ý nào cũng phải có ảnh thì việc mới được tính hoàn thành
var CONCU='2026-12-31',CON={nd:{},st:{},xoa:''};
function conDs(key){var v=(S.notes||{})[key];return typeof v==='string'?(v?[{id:'cu',t:v,tu:CONCU}]:[]):v||[]}
function conCua(x){
  var ng=anhNgCL(x);
  return conDs(x.a+'|'+x.it).filter(function(c){return c.tu<=ng||c.id==='cu'||S.own}).map(function(c){
    var ma=x.k+'/'+c.id;return {id:c.id,t:c.t,tu:c.tu,ma:ma,bb:c.tu<=ng,co:!!((S.con||{})[ma]||(ANH.ds[ma]||[]).length)}});
}
// Gọi cho mọi việc trong ngày: còn ý chưa có ảnh thì chưa tính là xong
function conTinh(x){x.thieu=!x.has||lk(x.d)?0:conCua(x).filter(function(c){return c.bb&&!c.co}).length;if(x.thieu)x.ok=false}
function conBao(x){CON.nh=x.k;msg('Việc "'+x.it+'" còn '+x.thieu+' ý checklist con chưa có ảnh nên chưa hoàn thành được.');render()}
function conH(x){
  var ds=conCua(x),key=x.a+'|'+x.it,ng=anhNgCL(x),bb=ds.filter(function(c){return c.bb}),co=bb.filter(function(c){return c.co}).length,h='';
  if(!ds.length&&!S.own)return '';
  if(ds.length)h+='<div class="conh"><b>Checklist con</b><span class="'+(co===bb.length?'du':'')+'">'+(bb.length?co+'/'+bb.length+' ý có ảnh':'Bắt buộc có ảnh từ '+ds[0].tu.slice(8)+'/'+ds[0].tu.slice(5,7))+'</span></div>';
  h+=ds.map(function(c,i){
    var kk=key+'#'+c.id,st=CON.st[kk],v=kk in CON.nd?CON.nd[kk]:c.t,sua=v.trim()!==c.t;
    return '<div class="coni'+(c.co?' co':'')+'"><i aria-hidden="true">'+(c.co?'✓':i+1)+'</i><div>'+
      (S.own?'<div class="nrow"><input class="why" data-con="'+anhE(key)+'" data-id="'+c.id+'" value="'+anhE(v)+'" maxlength="200" aria-label="Ý '+(i+1)+' của '+anhE(x.it)+'"><button data-conluu="'+c.id+'"'+(sua?'':' hidden')+'>Lưu</button><button data-conxoa="'+c.id+'" aria-label="Xoá ý '+(i+1)+'">'+(CON.xoa===kk?'Xoá thật?':'✕')+'</button></div>'+(st?'<small role="status">'+anhE(st)+'</small>':'')
        :'<span>'+anhE(c.t)+'</span>')+
      (x.has&&ng<=anhNay()?anhNut(c.ma,x.it+': '+c.t,x.a,ng,anhKhoaCL(x),true):'')+'</div></div>'}).join('');
  if(S.own){var k0=key+'#',s0=CON.st[k0];h+='<div class="nrow conm"><input class="why" data-con="'+anhE(key)+'" data-id="" value="'+anhE(CON.nd[k0]||'')+'" maxlength="200" placeholder="＋ Thêm ý checklist con…" aria-label="Thêm ý checklist con cho '+anhE(x.it)+'"><button data-conluu="">Thêm</button></div>'+(s0?'<small role="status">'+anhE(s0)+'</small>':'')}
  return '<div class="con'+(CON.nh===x.k&&x.thieu?' nhac':'')+'" data-key="'+anhE(key)+'">'+h+'</div>';
}
function conGui(key,id,xoa){
  var kk=key+'#'+id,t=String(kk in CON.nd?CON.nd[kk]:'').replace(/\s+/g,' ').trim(),cu=conDs(key).filter(function(c){return c.id===id})[0];
  if(CON.st[kk]==='Đang lưu…')return;
  if(!xoa&&(!t||(cu&&cu.t===t))){delete CON.nd[kk];return renderSoon()}
  CON.st[kk]='Đang lưu…';pend++;renderSoon();
  rpc('apiCon',key,xoa?{id:id,x:1}:{id:id||Date.now().toString(36)+Math.random().toString(36).slice(2,5),t:t},PIN).then(function(ds){
    S.notes=S.notes||{};if(ds.length)S.notes[key]=ds;else delete S.notes[key];
    delete CON.st[kk];if(CON.nd[kk]===undefined||CON.nd[kk].replace(/\s+/g,' ').trim()===t)delete CON.nd[kk];
  },function(e){CON.st[kk]='Chưa lưu được, bấm lại để thử: '+(e.message||e)}).then(function(){pend--;poll(true);renderSoon()});
}
// Trả true nếu nút vừa bấm thuộc phần checklist con
function conBam(b){
  var D=b.dataset,o=b.closest('.con'),key=o&&o.dataset.key;
  if(D.conluu!==undefined){var i=b.parentNode.querySelector('input');CON.nd[key+'#'+D.conluu]=i.value;conGui(key,D.conluu);return true}
  if(D.conxoa!==undefined){var kk=key+'#'+D.conxoa;if(CON.xoa===kk){CON.xoa='';conGui(key,D.conxoa,true)}else{CON.xoa=kk;render();setTimeout(function(){if(CON.xoa===kk){CON.xoa='';renderSoon()}},4000)}return true}
  return false;
}
document.addEventListener('input',function(e){var d=e.target.dataset;if(!d||d.con===undefined)return;CON.nd[d.con+'#'+d.id]=e.target.value;var n=e.target.parentNode.querySelector('[data-conluu]');if(d.id)n.hidden=false});
document.addEventListener('change',function(e){var d=e.target.dataset;if(d&&d.con!==undefined)conGui(d.con,d.id)});
document.addEventListener('keydown',function(e){var d=e.target.dataset;if(e.key==='Enter'&&d&&d.con!==undefined&&!e.isComposing){e.preventDefault();var k=d.con,id=d.id;e.target.blur();conGui(k,id)}});

function anhViecCL(ng){
  var d=Math.round((new Date(ng+'T00:00')-S.start)/864e5);if(d<0||d>6)return null;
  var l=[];
  dayItems(d).filter(function(x){return x.has}).forEach(function(x){
    var p=fmt(x.s.w)+' · '+x.s.pick.map(function(p){return shortN(p.name)}).join(', '),s=x.ok?'✓ Hoàn thành':'Chưa hoàn thành'+(x.why?': '+x.why:''),con=conCua(x).filter(function(c){return c.bb});
    if(!con.length)l.push({m:x.k,t:x.it,k:x.a,p:p,s:s});
    con.forEach(function(c){l.push({m:c.ma,t:x.it+': '+c.t,k:x.a,p:p,s:s})});
  });
  return l;
}
function anhTaiCL(){if(typeof S.tab==='number'){var ng=iso(addD(S.start,S.tab));if(ng<=anhNay())anhTaiNgay(ng)}}
setInterval(anhTaiCL,15000);
function anhBCCL(){
  var k=S.w+S.tab;
  if(S.ui==='m'&&typeof S.tab==='number'&&ANH.tab!==k){ANH.tab=k;var ng=iso(addD(S.start,S.tab));if(ng<=anhNay())ANH.ngay=ng}
  return anhBaoCao(anhViecCL,'việc');
}
