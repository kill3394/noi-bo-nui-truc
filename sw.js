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
