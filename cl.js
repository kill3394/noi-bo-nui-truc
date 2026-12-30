function anhCL(x){
  if(!x.has)return '';
  var ng=iso(addD(S.start,x.d)),nay=anhNay();
  return ng>nay?'':anhNut(x.k,x.it,x.a,ng,!!lk(x.d)||new Date(nay)-new Date(ng)>8*864e5);
}
function anhViecCL(ng){
  var d=Math.round((new Date(ng+'T00:00')-S.start)/864e5);if(d<0||d>6)return null;
  return dayItems(d).filter(function(x){return x.has}).map(function(x){return {m:x.k,t:x.it,k:x.a,p:fmt(x.s.w)+' · '+x.s.pick.map(function(p){return shortN(p.name)}).join(', '),s:x.ok?'✓ Hoàn thành':'Chưa hoàn thành'+(x.why?': '+x.why:'')}});
}
function anhTaiCL(){if(typeof S.tab==='number'){var ng=iso(addD(S.start,S.tab));if(ng<=anhNay())anhTaiNgay(ng)}}
setInterval(anhTaiCL,15000);
function anhBCCL(){
  var k=S.w+S.tab;
  if(S.ui==='m'&&typeof S.tab==='number'&&ANH.tab!==k){ANH.tab=k;var ng=iso(addD(S.start,S.tab));if(ng<=anhNay())ANH.ngay=ng}
  return anhBaoCao(anhViecCL,'việc');
}
