// Thông báo khi có ý kiến hoặc bình luận mới trong app Ném đá giấu tay. Tách khỏi sw.js để không ảnh hưởng chuông NVL
self.addEventListener('install',()=>self.skipWaiting());
const cuaSo=()=>clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l.filter(c=>c.url.startsWith(new URL('./',location.href).href)));
self.addEventListener('push',e=>{
  let t={};try{t=e.data.json()}catch(_){}
  e.waitUntil(Promise.all([
    self.registration.showNotification(t.title||'Có ý kiến mới',{body:t.body||'Mở Ném đá giấu tay để xem.',tag:'ykien',icon:'icon-192.png',renotify:true}),
    cuaSo().then(l=>l.forEach(c=>c.postMessage('ykmoi')))
  ]));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(cuaSo().then(l=>{
    if(!l.length)return clients.openWindow('./#ykien');
    l[0].postMessage('ykien');return l[0].focus();
  }));
});
