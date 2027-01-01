/* App tổng và trang huy.html: máy có đang ở trong bán kính quanh quán không. Vị trí chỉ so sánh ngay trên máy, không gửi hay lưu lại.
   oQuan(xin) trả Promise true, false, hoặc null khi chưa được phép xem vị trí mà xin = false. */
window.oQuan=(()=>{
  const CH=window.CUA_HANG,MAY=window.NuiTruc;let luc=0,kq=null,dang=null;
  const cach=c=>{const k=Math.PI/180,x=(c.longitude-CH.lng)*k*Math.cos(CH.lat*k),y=(c.latitude-CH.lat)*k;return Math.hypot(x,y)*6371000};
  const trong=c=>c.accuracy<=CH.banKinh&&cach(c)<=CH.banKinh,ngoai=c=>cach(c)-c.accuracy>CH.banKinh;
  const may=async()=>{for(let i=0;i<16;i++){const r=MAY.oQuan();if(r!=='')return r==='1';await new Promise(x=>setTimeout(x,1000))}throw 0}; // app Android tự xem vị trí, hỏi lại mỗi giây
  const web=()=>new Promise((ok,hong)=>{const g=navigator.geolocation;let w,het,loi=0;const xong=r=>{clearTimeout(het);g.clearWatch(w);r===undefined?hong():ok(r)};
    const co=p=>{const c=p.coords;if(trong(c))xong(true);else if(ngoai(c))xong(false)},sai=e=>{if(e.code===1||++loi>1)xong()};
    het=setTimeout(xong,2e4);w=g.watchPosition(co,sai,{enableHighAccuracy:true,timeout:2e4,maximumAge:6e4});g.getCurrentPosition(co,sai,{enableHighAccuracy:false,timeout:15e3,maximumAge:3e5})});
  return async xin=>{
    if(!CH)return false;
    if(Date.now()-luc<6e4)return kq;
    if(MAY&&!MAY.oQuan||!MAY&&!navigator.geolocation)return false;
    if(!MAY&&!xin&&!dang){const p=await navigator.permissions.query({name:'geolocation'}).catch(()=>0);if(!p||p.state!=='granted')return null}
    dang=dang||(MAY?may():web()).then(r=>{luc=Date.now();return kq=r},()=>false).finally(()=>{dang=null});
    return dang};
})();
DauAnh.hoi=oQuan;
