// Thông báo khi có ý kiến hoặc bình luận mới trong app Ném đá giấu tay. Tách khỏi sw.js để không ảnh hưởng chuông NVL
self.addEventListener('install',()=>self.skipWaiting());
const cuaSo=()=>clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l.filter(c=>c.url.startsWith(new URL('./',location.href).href)));
self.addEventListener('push',e=>{
  let t={};try{t=e.data.json()}catch(_){}
  if(t.loai==='tag')return e.waitUntil(Promise.all([ // có người tag, xem phần Tag thành viên trong index.html
    self.registration.showNotification(t.title,{body:t.body,tag:'tag-'+t.ma,icon:'icon-192.png',renotify:true,vibrate:[300,150,300]}),
    cuaSo().then(l=>l.forEach(c=>c.postMessage('tagmoi')))
  ]));
  e.waitUntil(Promise.all([
    self.registration.showNotification(t.title||'Có ý kiến mới',{body:t.body||'Mở Ném đá giấu tay để xem.',tag:'ykien',icon:'icon-192.png',renotify:true}),
    cuaSo().then(l=>l.forEach(c=>c.postMessage('ykmoi')))
  ]));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const den=(e.notification.tag||'').startsWith('tag-')?'tag':'ykien';
  e.waitUntil(cuaSo().then(l=>{
    if(!l.length)return clients.openWindow('./#'+den);
    l[0].postMessage(den);return l[0].focus();
  }));
});
