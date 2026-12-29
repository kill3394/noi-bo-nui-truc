// Luôn lấy bản mới từ mạng; chỉ dùng bản lưu khi mất mạng
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{
    if(res.ok){const c=res.clone();caches.open('nt').then(x=>x.put(r,c))}
    return res;
  }).catch(()=>caches.match(r)));
});
// Thông báo điện thoại
self.addEventListener('push',e=>{
  let t={};try{t=e.data.json()}catch(_){}
  e.waitUntil(self.registration.showNotification(t.title||'⏰ Có NVL sắp hết hạn',{body:t.body||'Mở Kiểm soát HSD để xem.',tag:t.tag,icon:'icon-192.png'}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{
    const c=l.find(x=>x.url.startsWith(self.registration.scope));
    if(!c)return clients.openWindow('./#thongbao');
    c.postMessage('thongbao');return c.focus();
  }));
});
