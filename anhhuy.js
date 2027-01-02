// Ảnh hàng chụp nhanh, chờ nhập vào phiếu Hủy, Xuất hoặc Nhập điều chuyển: nằm trong máy này tới khi phiếu được chốt, để quên quá 7 ngày thì xoá.
// huy.html cất ảnh vào, index.html đưa cho app Hàng hóa.
window.AnhHuy=(()=>{
  const mo=()=>new Promise((ok,hu)=>{const r=indexedDB.open('nuitruc-huy',1);r.onupgradeneeded=()=>r.result.createObjectStore('anh',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>hu(r.error)});
  const lam=async(kieu,f)=>{const d=await mo();try{return await new Promise((ok,hu)=>{const t=d.transaction('anh',kieu),q=f(t.objectStore('anh'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>hu(t.error)})}finally{d.close()}};
  return{
    luu:a=>lam('readwrite',s=>s.put(a)), // a: {id, luc, anh, loai} (loai: huy, xuat, nhap, rỗng là chưa chọn mục; không có loai là ảnh hủy cũ) với anh là dữ liệu JPEG dạng data:
    xoa:id=>lam('readwrite',s=>s.delete(id)),
    ds:async()=>{const l=(await lam('readonly',s=>s.getAll())).sort((a,b)=>a.luc-b.luc),cu=l.filter(a=>Date.now()-a.luc>6048e5);for(const a of cu)await lam('readwrite',s=>s.delete(a.id));return l.filter(a=>!cu.includes(a))}
  };
})();
