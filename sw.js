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
// Reo lại nhiều lần như báo thức tới khi người dùng gạt thông báo (iPhone chỉ cho reo một lần)
const REO=/Android|Windows|Linux|CrOS/.test(navigator.userAgent)?6:1;
self.addEventListener('push',e=>{
  let t={};try{t=e.data.json()}catch(_){}
  const ten=t.title||'⏰ Có NVL sắp hết hạn',tag=t.tag||'hsd';
  const o={body:t.body||'Mở Kiểm soát HSD để xem.',tag,icon:'icon-192.png',renotify:true,requireInteraction:true,vibrate:[800,300,800,300,800,300,800]};
  e.waitUntil((async()=>{
    await self.registration.showNotification(ten,o);
    for(const c of await clients.matchAll({type:'window',includeUncontrolled:true}))c.postMessage({chuong:Date.now(),ten,body:o.body,tag});
    for(let i=1;i<REO;i++){
      await new Promise(r=>setTimeout(r,5000));
      if(!(await self.registration.getNotifications({tag})).length)return;
      await self.registration.showNotification(ten,o);
    }
  })());
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{
    const c=l.find(x=>x.url.startsWith(self.registration.scope));
    if(!c)return clients.openWindow('./#thongbao');
    c.postMessage('thongbao');return c.focus();
  }));
});
