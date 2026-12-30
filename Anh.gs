// ẢNH ĐỐI CHIẾU: nhận ảnh chụp từ trang, cất vào thư mục Drive riêng của app (mỗi ngày một thư mục con), ghi một dòng ở tab "Ảnh" trong Sheet của app.
// Cài một lần: chọn hàm caiDatAnh rồi bấm Chạy để cấp quyền Drive. Ảnh không tự xoá; muốn dọn thì xoá thư mục ngày cũ trong Drive.
const ANH_SHEET = '__SHEET__', ANH_TEN = '__TEN__', ANH_TZ = 'Asia/Ho_Chi_Minh';
const ANH_COT = ['Ngày', 'Giờ', 'Mã việc', 'Tên', 'Khu vực', 'Người chụp', 'Mã ảnh', 'Xem ảnh', 'Mã file'].concat(typeof anhKiem === 'function' ? ['Check tem', 'Chi tiết'] : []);
const ANH_TOI_DA_VIEC = 20, ANH_TOI_DA_NGAY = 1500; // app ai có link cũng mở được nên chặn gửi dồn dập

function caiDatAnh() {
  anhTab_();
  console.log(anhThuMuc_().getUrl());
}
function anhTab_() {
  const ss = SpreadsheetApp.openById(ANH_SHEET);
  let s = ss.getSheetByName('Ảnh');
  if (!s) {
    s = ss.insertSheet('Ảnh', ss.getNumSheets());
    s.getRange(1, 1, 1, ANH_COT.length).setValues([ANH_COT]).setFontWeight('bold');
    s.setFrozenRows(1);
  } else if (s.getLastColumn() < ANH_COT.length) s.getRange(1, 1, 1, ANH_COT.length).setValues([ANH_COT]).setFontWeight('bold');
  return s;
}
function anhThuMuc_() {
  const p = PropertiesService.getScriptProperties(), id = p.getProperty('ANH_THUMUC');
  if (id) try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) { console.error(e); }
  const f = DriveApp.createFolder('Ảnh đối chiếu - ' + ANH_TEN);
  p.setProperty('ANH_THUMUC', f.getId());
  return f;
}
function anhThuMucNgay_(ngay) {
  const cache = CacheService.getScriptCache(), k = 'anhtm' + ngay, id = cache.get(k);
  if (id) try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) { console.error(e); }
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const goc = anhThuMuc_(), co = goc.getFoldersByName(ngay), f = co.hasNext() ? co.next() : goc.createFolder(ngay);
    cache.put(k, f.getId(), 21600);
    return f;
  } finally { lock.releaseLock(); }
}
const anhChu_ = (x, n) => String(x == null ? '' : x).replace(/[\u0000-\u001f]/g, ' ').replace(/^[\s=+\-@']+/, '').slice(0, n);
// Các dòng gần nhất (hoặc tất cả), mới nhất ở cuối
function anhDong_(gan) {
  const s = anhTab_(), cuoi = s.getLastRow();
  if (cuoi < 2) return [];
  const dau = gan ? Math.max(2, cuoi - gan + 1) : 2;
  return s.getRange(dau, 1, cuoi - dau + 1, ANH_COT.length).getDisplayValues();
}
const anhGon_ = r => Object.assign({ u: r[6], ng: r[0], g: r[1], n: r[5] }, r[9] ? { c: r[9], d: r[10] } : {});

// r: {u: mã ảnh do máy tạo, ma, ten, khu, ngay, nguoi, anh, nho}. Gửi lại cùng mã ảnh thì không lưu hai lần.
function anhLuu(r) {
  const u = String(r.u), ma = String(r.ma), nay = Utilities.formatDate(new Date(), ANH_TZ, 'yyyy-MM-dd'), b64 = String(r.anh);
  if (!/^[a-z0-9]{12,40}$/.test(u) || !ma || ma.length > 200 || /^[=+\-@']/.test(ma)) throw new Error('Ảnh không hợp lệ');
  const ngay = r.ngay ? String(r.ngay) : nay;
  if (!/^\d{4}-\d\d-\d\d$/.test(ngay) || ngay > nay || new Date(nay) - new Date(ngay) > 8 * 864e5) throw new Error('Ngày của ảnh không hợp lệ');
  if (b64.length > 2e6 || !/^\/9j\/[A-Za-z0-9+\/]+=*$/.test(b64)) throw new Error('Ảnh không hợp lệ hoặc quá lớn');
  const gan = anhDong_(2000), cu = gan.find(x => x[6] === u);
  if (cu) return anhGon_(cu);
  if (typeof anhDong2_ === 'function' && anhDong2_(ma)) throw new Error('Tem này đã đóng nên không nhận thêm ảnh');
  const trongNgay = gan.filter(x => x[0] === ngay);
  if (trongNgay.filter(x => x[2] === ma).length >= ANH_TOI_DA_VIEC) throw new Error('Việc này đã đủ ' + ANH_TOI_DA_VIEC + ' ảnh trong ngày');
  if (trongNgay.length >= ANH_TOI_DA_NGAY) throw new Error('Hôm nay đã đủ số ảnh tối đa');
  const gio = Utilities.formatDate(new Date(), ANH_TZ, ngay === nay ? 'HH:mm' : 'HH:mm dd/MM'), ten = anhChu_(r.ten, 120), khu = anhChu_(r.khu, 80);
  const blob = Utilities.newBlob(Utilities.base64Decode(b64), 'image/jpeg', gio.replace(/[:\/]/g, '.') + ' ' + ten.replace(/[\\\/:*?"<>|]/g, ' ') + '.jpg');
  const f = anhThuMucNgay_(ngay).createFile(blob);
  const dong = [ngay, gio, ma, ten, khu, anhChu_(r.nguoi, 60), u, f.getUrl(), f.getId()];
  anhTab_().appendRow(dong.map((x, i) => i < 2 ? "'" + x : x));
  const cache = CacheService.getScriptCache(), nho = String(r.nho || '');
  cache.put('anhf' + u, f.getId(), 21600);
  if (ma.indexOf('/') > 0 && typeof bump_ === 'function') { // ảnh của checklist con: báo cho các máy khác tính lại tiến độ
    const l = LockService.getScriptLock();
    try { l.waitLock(10000); SpreadsheetApp.flush(); bump_(); } catch (e) { console.error(e); } finally { l.releaseLock(); }
  }
  if (nho.length < 9e4 && /^\/9j\/[A-Za-z0-9+\/]+=*$/.test(nho)) cache.put('anhn' + u, nho, 21600);
  return anhGon_(dong);
}
// Ảnh của các tem đang dùng: {mã: [ảnh]}
function anhTom(mas) {
  const can = {}, ra = {};
  (mas || []).slice(0, 500).forEach(m => { can[m] = 1; });
  anhDong_(6000).forEach(r => { if (can[r[2]]) (ra[r[2]] = ra[r[2]] || []).push(anhGon_(r)); });
  return ra;
}
// Báo cáo một ngày: mọi ảnh của ngày, kèm danh sách việc của ngày nếu app có hàm anhViec_ (app HSD)
function anhNgay(ngay) {
  ngay = String(ngay);
  if (!/^\d{4}-\d\d-\d\d$/.test(ngay)) throw new Error('Ngày không hợp lệ');
  const anh = anhDong_().filter(r => r[0] === ngay).map(r => Object.assign(anhGon_(r), { m: r[2], t: r[3], k: r[4] }));
  return typeof anhViec_ === 'function' ? anhViec_(ngay, anh) : { ngay: ngay, anh: anh, viec: null };
}
// Trả ảnh theo mã ảnh đã ghi trong tab "Ảnh"; không nhận mã file để không ai xem được file khác trong Drive. nho: chấp nhận bản thu nhỏ còn trong bộ nhớ đệm
function anhXem(us, nho) {
  us = (us || []).slice(0, 6).map(String).filter(u => /^[a-z0-9]{12,40}$/.test(u));
  const cache = CacheService.getScriptCache(), ra = {};
  const co = cache.getAll(us.map(u => 'anhn' + u).concat(us.map(u => 'anhf' + u)));
  let bang = null;
  us.forEach(u => {
    if (nho && co['anhn' + u]) { ra[u] = co['anhn' + u]; return; }
    let id = co['anhf' + u];
    if (!id) {
      if (!bang) { bang = {}; anhDong_().forEach(r => { bang[r[6]] = r[8]; }); }
      id = bang[u];
      if (id) cache.put('anhf' + u, id, 21600);
    }
    if (id) try { ra[u] = Utilities.base64Encode(DriveApp.getFileById(id).getBlob().getBytes()); } catch (e) { console.error(e); }
  });
  return ra;
}
