/* ---------- checklist con: mỗi việc có thể có nhiều ý, ý nào cũng phải có ảnh thì việc mới được tính hoàn thành ----------
   Lưu ở plan/notes: { "khu|việc": [{ id, t: nội dung, tu: ngày bắt đầu bắt buộc }] }. Lưu ý kiểu cũ là một chuỗi, tính là một ý, bắt buộc từ CON_CU.
   Ảnh của một ý nằm ở tab "Ảnh" với mã việc "<mã việc>/<id của ý>". */
const CON_CU = '2026-12-31';
const con_ = v => typeof v === 'string' ? (v ? [{ id: 'cu', t: v, tu: CON_CU }] : []) : Array.isArray(v) ? v : [];
const conHs_ = x => { let h = 5381; for (const c of x) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0; return h.toString(36); }; // giống hs() ở trang
const conNay_ = () => Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd');

/** Chủ trang thêm, sửa hoặc xoá một ý. y: { id, t } hoặc { id, x: 1 }. Trả về danh sách ý của việc đó. */
function apiCon(key, y, pin) {
  if (!pin_(pin)) throw new Error('Chỉ Bù nhìn mới sửa được checklist con');
  key = String(key); const id = String(y.id), t = String(y.t || '').replace(/\s+/g, ' ').trim().slice(0, 200);
  if (!key || key.length > 400 || !/^[a-z0-9]{1,16}$/.test(id) || (!y.x && !t)) throw new Error('Nội dung không hợp lệ');
  const lock = LockService.getScriptLock(); lock.waitLock(15000);
  try {
    const m = get_('plan', 'notes') || {}, ds = con_(m[key]).slice(), i = ds.findIndex(c => c.id === id);
    if (y.x) { if (i >= 0) ds.splice(i, 1); }
    else if (i >= 0) ds[i] = Object.assign({}, ds[i], { t: t });
    else { if (ds.length >= 15) throw new Error('Mỗi việc tối đa 15 ý'); ds.push({ id: id, t: t, tu: conNay_() }); }
    if (ds.length) m[key] = ds; else delete m[key];
    put_('plan', 'notes', '', m); bump_();
    return ds;
  } finally { lock.releaseLock(); }
}
/** Các ý đã có ảnh: { "<mã việc>/<id>": 1 } */
function conAnh_() {
  const s = SpreadsheetApp.openById(ANH_SHEET).getSheetByName('Ảnh'), l = s ? s.getLastRow() : 0, ra = {};
  if (l > 1) s.getRange(2, 3, l - 1, 1).getDisplayValues().forEach(r => { if (r[0].indexOf('/') > 0) ra[r[0]] = 1; });
  return ra;
}
/** Không nhận "hoàn thành" khi còn ý chưa có ảnh. lc: bộ nhớ dùng chung trong một lần lưu nhiều việc. */
function conKiem_(id, lc) {
  const m = id.match(/^(\d{4})-(\d\d)-(\d\d)_v3_(\d)_/), notes = lc._n || (lc._n = get_('plan', 'notes') || {});
  const ng = m ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3] + +m[4])).toISOString().slice(0, 10) : conNay_();
  Object.keys(notes).forEach(key => {
    if (id.indexOf('_' + conHs_(key) + '_') < 0) return;
    if (/^\s*(tích|check|kiểm tra)\s*(date|hsd)/i.test(key.split('|').pop().normalize('NFC'))) return; // tích date làm bên app HSD, không cần ảnh
    const can = con_(notes[key]).filter(c => c.tu <= ng);
    if (!can.length) return;
    const anh = lc._a || (lc._a = conAnh_());
    if (can.some(c => !anh[id + '/' + c.id])) throw new Error('Còn ý checklist con chưa có ảnh');
  });
}
