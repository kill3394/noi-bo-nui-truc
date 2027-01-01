// Vuốt quay lại trong app con: đóng popup đang mở, hoặc về tab, trang vừa xem, thay vì văng ra trang chủ.
// Mọi app con nạp chung tệp này bằng một dòng <script> ở cuối trang. App con báo app tổng đang mở mấy lớp ({nt:'lop',n}),
// app tổng giữ từng ấy bước lùi và mỗi lần người dùng lùi thì gửi {nt:'lui'}; xem phần "Nút lùi" trong index.html.
(function(){
if(top===window)return;
var HOST=['https://so2nuitruc.github.io','https://kill3394.github.io'];
var el=function(i){return document.getElementById(i)};
var hop=function(i,dong){var d=el(i);return{co:!!d&&d.open,dong:dong||function(){d.close()}}}; // popup <dialog>
var oTim=function(i){var o=el(i);return{co:!!o&&!!o.value&&!o.hidden,giu:1,dong:function(){o.value='';o.dispatchEvent(new Event('input',{bubbles:true}));o.blur()}}};
// Mỗi app: lop() là các popup từ dưới lên trên, trang() là tên trang đang xem, ve(tên) mở lại trang đó
var A=null;
if(typeof urgentUI==='function')A={ // Kiểm soát HSD
  lop:function(){return[
    {co:!!rs&&!rs.busy,dong:function(){rs=null;render()}},
    oTim('q'),
    {co:popOpen,dong:function(){popOpen=false;asking=null;moving='';render()}},
    {co:!!(asking||moving),dong:function(){asking=null;moving='';render()}},
    {co:!!ANH.xem,dong:function(){ANH.xem=null;anhVeXem()}}]},
  trang:function(){return JSON.stringify([view,view==='list'||view==='am'?area:'',view==='list'&&noOnly])},
  ve:function(k){k=JSON.parse(k);view=k[0];if(k[1])area=k[1];noOnly=k[2];more={};moving='';asking=null;rs=null;render()}};
else if(typeof mobPage==='function'){A={ // Checklist vệ sinh
  lop:function(){return[oTim('q'),{co:!!ANH.xem,dong:function(){ANH.xem=null;anhVeXem()}}]},
  trang:function(){return JSON.stringify([S.ui,S.tab,S.ui==='m'?S.mt:'',S.who||null])},
  ve:function(k){k=JSON.parse(k);S.ui=k[0];S.tab=k[1];if(k[2])S.mt=k[2];S.who=k[3];S.sw={a:null,b:null,sel:{}};S.anim=1;render()}};
  // Đổi bản điện thoại, máy tính mà không chèn thêm bước lùi vào khung
  el('ui').onclick=function(){S.ui=S.ui==='m'?'d':'m';try{history.replaceState(null,'',S.ui==='m'?'#dien-thoai':'#may-tinh')}catch(e){}S.anim=1;render()}}
else if(typeof taoThe==='function'){var moRong=[];A={ // Ném đá giấu tay: bình luận, bảng emoji, danh sách tag đang mở
  lop:function(){
    var l=[].slice.call(document.querySelectorAll('[aria-expanded="true"]'));
    moRong=moRong.filter(function(b){return l.indexOf(b)>=0});l.forEach(function(b){if(moRong.indexOf(b)<0)moRong.push(b)});
    return moRong.filter(function(b){return b.offsetParent}).map(function(b){return{co:true,dong:function(){b.click()}}}).concat(hop('xemto'))}}}
else if(typeof hoiThoat==='function')A={ // Báo cáo kết ca
  lop:function(){return[].map.call(document.querySelectorAll('#lsds details[open]'),function(d){return{co:true,dong:function(){d.open=false}}}).concat(
    {co:!el('bp').hidden,dong:function(){if(oBp)oBp.blur();dongBp()}},hop('kt'),hop('ht'))}};
else if(typeof trangTL==='function'){ // Tài liệu hướng dẫn: nhớ từng trang đã mở để mở lại đúng chỗ
  var nay='["DS"]',kho={},boc=function(ten,f){return function(t){var a=[].slice.call(arguments);
    if(ten==='DS')a=[];nay=JSON.stringify([ten,t&&t.ma||'',ten==='Buoc'||ten==='Goc'?a[1]||0:0]);if(ten==='DS')nay='["DS"]';
    kho[nay]=function(){f.apply(null,a)};var k=nay,r=f.apply(null,a);nay=k;return r}};
  kho[nay]=trangDS;
  trangDS=boc('DS',trangDS);trangTL=boc('TL',trangTL);trangBuoc=boc('Buoc',trangBuoc);trangGoc=boc('Goc',trangGoc);trangDo=boc('Do',trangDo);trangXong=boc('Xong',trangXong);xongGoc=boc('XongGoc',xongGoc);
  A={lop:function(){var o=document.querySelector('.tim input[type=search]'),n=el('dong');return[
      {co:!!o&&!!o.value,giu:1,dong:function(){o.value='';o.dispatchEvent(new Event('input'));o.blur()}},
      {co:!!n&&!n.parentNode.hidden,dong:function(){n.click()}},hop('to'),hop('tam')]},
    trang:function(){return nay},ve:function(k){nay=k;kho[k]()}}}
else if(typeof veTon==='function')A={ // Hàng hóa
  lop:function(){var t=document.querySelector('.tren.mo .dti');return[
    {co:!!t&&man==='ton',dong:function(){t.click()}},hop('ct'),hop('to'),hop('hoi')]},
  trang:function(){return JSON.stringify([man,man!=='ton'&&xemT])},
  ve:function(k){k=JSON.parse(k);if(man!==k[0])mo(k[0]);if(man===k[0]&&man&&man!=='ton'&&xemT!==k[1]){xemT=k[1];ym='';tinSau='';ve()}}};
if(!A)return;

var vet=[],cu=A.trang?A.trang():'',cuon=0,bam=0,bao=-1,hen=0; // vet: các trang đã qua, mỗi trang nhớ chỗ đang cuộn
['pointerdown','click','keydown'].forEach(function(s){addEventListener(s,function(){bam=Date.now();cuon=scrollY},true)});
function lop(){return A.lop().filter(function(l){return l.co})}
function giu(l){return l.filter(function(x){return x.giu}).length}
var giuCu=0;
function xem(){
  hen=0;var l=lop(),t=A.trang?A.trang():'',i;
  if(t!==cu){
    for(i=0;i<vet.length&&vet[i].k!==t;i++);
    if(i<vet.length)vet.length=i; // quay về trang đã qua thì bỏ các bước sau nó
    else if(Date.now()-bam<1500)vet.push({k:cu,y:cuon,n:giuCu}); // trang tự đổi khi tải dữ liệu thì không tính
    cu=t;
  }
  giuCu=giu(l);
  var n=vet.reduce(function(s,v){return s+1+v.n},l.length);
  if(n!==bao){bao=n;top.postMessage({nt:'lop',n:n},'*')}
}
function lui(){
  var l=lop(),v;
  if(l.length)l[l.length-1].dong();
  else if((v=vet[vet.length-1])){A.ve(v.k);if(A.trang()===v.k){vet.pop();cu=v.k;requestAnimationFrame(function(){scrollTo(0,v.y)})}}
  bao=-1;xem(); // luôn trả lời, kể cả khi app con hỏi lại nên chưa lùi
}
var doi=function(){if(!hen)hen=setTimeout(xem,0)};
new MutationObserver(doi).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden','class','aria-expanded']});
addEventListener('input',doi);
addEventListener('message',function(e){
  if(e.source!==top||HOST.indexOf(e.origin)<0||!e.data)return;
  if(e.data.nt==='lui')lui();
  if(e.data.nt==='ve0')setTimeout(function(){if(!e.data.giu){vet=[];cu=A.trang?A.trang():'';giuCu=giu(lop())}bao=-1;xem()},0); // app tổng vừa mở lại trang cất sẵn
});
xem();
})();
