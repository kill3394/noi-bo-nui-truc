/* Đóng dấu giờ, ngày, thứ và địa chỉ quán lên ảnh vừa chụp. Mọi app dùng chung tệp này bằng một dòng <script>.
   DauAnh.ve(ctx, rộng, cao, lúc chụp (mili giây), có ở quán) vẽ góc dưới trái, trả về khung của dấu {x,y,w,h}.
   DauAnh.khung(ctx, rộng, cao, lúc chụp, có ở quán) chỉ tính khung, không vẽ.
   DauAnh.san(xin) hỏi trước xem máy có ở quán không; xin = true thì được phép hiện hộp xin quyền vị trí (gọi khi bấm nút máy ảnh).
   DauAnh.oQuan(đợi) trả Promise true/false, đợi tối đa bấy nhiêu mili giây, không biết chắc thì false.
   App con hỏi app tổng bằng {nt:'oquan',xin}, app tổng trả {nt:'oquan',co}. Chỉ gửi có hoặc không, không gửi tọa độ. */
var DauAnh=(function(){
var DIA_CHI='2 P. Núi Trúc, Khu Ngoại giao đoàn Vạn Phúc, Ngọc Hà, Hà Nội 10000';
var HOST=['https://so2nuitruc.github.io','https://kill3394.github.io'],CHU='"Be Vietnam Pro",Roboto,"Segoe UI",-apple-system,sans-serif',HEP=.8;
function hai(n){return(n<10?'0':'')+n}
function chu(luc){
  var d=new Date(+luc+7*36e5);
  return{gio:hai(d.getUTCHours())+':'+hai(d.getUTCMinutes()),ngay:hai(d.getUTCDate())+' Tháng '+(d.getUTCMonth()+1)+','+d.getUTCFullYear(),
    thu:['Chủ Nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'][d.getUTCDay()]}
}
function xep(c,w,h,luc,co){
  var u=Math.min(w,h)/900,t=chu(luc),dong=[],le=26*u,so=33*u,cao=44*u,toi=Math.min(w-2*le,600*u)/HEP,d='',i;
  c.save();c.font='700 '+118*u+'px '+CHU;var rg=c.measureText(t.gio).width*.66;
  c.font='500 '+so+'px '+CHU;var rn=Math.max(c.measureText(t.ngay).width,c.measureText(t.thu).width)*HEP,rd=0;
  if(co){
    var tu=DIA_CHI.split(' ');
    for(i=0;i<tu.length;i++){var thu=d?d+' '+tu[i]:tu[i];if(d&&c.measureText(thu).width>toi){dong.push(d);d=tu[i]}else d=thu}
    dong.push(d);for(i=0;i<dong.length;i++)rd=Math.max(rd,c.measureText(dong[i]).width*HEP);
  }
  c.restore();
  var H=92*u+(dong.length?14*u+dong.length*cao:0);
  return{u:u,t:t,dong:dong,so:so,cao:cao,rg:rg,x:le,y:h-le-H,w:Math.max(rg+44*u+rn,rd),h:H}
}
function khung(c,w,h,luc,co){var k=xep(c,w,h,luc,co),m=8*k.u;return{x:Math.max(0,k.x-m),y:k.y-m,w:k.w+2*m,h:k.h+2*m}}
function ve(c,w,h,luc,co){
  var k=xep(c,w,h,luc,co),u=k.u,i;
  function viet(s,x,y,hep){c.save();c.translate(x,y);c.scale(hep,1);c.fillText(s,0,0);c.restore()}
  c.save();
  var tren=k.y-60*u,g=c.createLinearGradient(0,tren,0,h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.5)');c.fillStyle=g;c.fillRect(0,tren,w,h-tren);
  c.shadowColor='rgba(0,0,0,.75)';c.shadowBlur=7*u;c.shadowOffsetY=2*u;c.textBaseline='alphabetic';c.textAlign='left';c.fillStyle='#fff';
  c.font='700 '+118*u+'px '+CHU;viet(k.t.gio,k.x,k.y+88*u,.66);
  var x=k.x+k.rg+20*u;c.fillStyle='#ffc629';c.fillRect(x,k.y,5*u,92*u);
  c.fillStyle='#fff';c.font='500 '+k.so+'px '+CHU;viet(k.t.ngay,x+24*u,k.y+27*u,HEP);viet(k.t.thu,x+24*u,k.y+88*u,HEP);
  for(i=0;i<k.dong.length;i++)viet(k.dong[i],k.x,k.y+92*u+14*u+(i+1)*k.cao-11*u,HEP);
  c.restore();
  return khung(c,w,h,luc,co)
}
var kq=null,lucCo=0,doi=[],CON=top!==window;
function nhan(co){kq=!!co;lucCo=Date.now();doi.splice(0).forEach(function(f){f(kq)})}
function san(xin){if(CON)try{top.postMessage({nt:'oquan',xin:!!xin},'*')}catch(e){}else if(DauAnh.hoi)DauAnh.hoi(!!xin).then(function(r){if(r!==null)nhan(r)})}
function oQuan(ms){
  if(kq!==null&&Date.now()-lucCo<18e4)return Promise.resolve(kq);
  if(!CON&&!DauAnh.hoi)return Promise.resolve(false);
  san(true);
  return new Promise(function(ok){var f=function(r){clearTimeout(t);ok(r)},t=setTimeout(function(){var i=doi.indexOf(f);if(i>=0)doi.splice(i,1);ok(false)},ms||4000);doi.push(f)})
}
if(CON)addEventListener('message',function(e){if(e.source===top&&HOST.indexOf(e.origin)>=0&&e.data&&e.data.nt==='oquan'&&'co'in e.data)nhan(e.data.co)});
return{ve:ve,khung:khung,san:san,oQuan:oQuan,hoi:null}
})();
