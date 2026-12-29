/** @OnlyCurrentDoc */
// CHƯNG CẦU DÂN Ý: ý kiến luôn ẩn danh; người bình luận tự chọn ẩn danh hoặc hiện tên.
// Không ghi tên, email hay mã máy của người viết ý kiến. Vote và cảm xúc chỉ lưu mã băm riêng cho từng ý kiến, không dò ra máy nào.
// Chủ trang: đặt mã ở ô B1 của tab "Chủ trang" trong Sheet; đổi mã là mọi máy đang đăng nhập phải nhập lại.
const DAI_TOI_DA = 2000, HIEN_TOI_DA = 200, MOI_PHUT = 20, CHON_MOI_PHUT = 200;
const CAM_XUC = ['👍', '❤️', '😂', '😮', '😢', '👏'];
const MA_NGAN_NHAT = 6, SAI_TOI_DA = 10; // sai 10 lần thì khoá nhập mã 15 phút
const TAB = {
  yk: ['Ý kiến', ['Mã', 'Lúc', 'Nội dung', 'Bình chọn', 'Đóng']],
  bl: ['Bình luận', ['Mã', 'Mã ý kiến', 'Lúc', 'Tên', 'Nội dung']],
  cx: ['Cảm xúc', ['Mã ý kiến', 'Người thả (mã băm)', 'Cảm xúc']],
  bc: ['Phiếu bầu', ['Mã ý kiến', 'Người bầu (mã băm)', 'Lựa chọn số']],
  chu: ['Chủ trang', ['Mã chủ trang (ít nhất ' + MA_NGAN_NHAT + ' ký tự), gõ vào ô bên phải →', '']],
  may: ['Thông báo', ['endpoint', 'p256dh', 'auth']]
};

// Chạy một lần trong trình soạn thảo để cấp quyền và tạo các tab
function caiDat() {
  Object.keys(TAB).filter(k => k !== 'chu').forEach(k => tab_(k).getRange(1, 1, 1, TAB[k][1].length).setValues([TAB[k][1]]));
  tab_('chu').getRange(1, 2).setNumberFormat('@');
  tbKhoa_();
  UrlFetchApp.getRequest('https://fcm.googleapis.com/');
}

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index').setTitle('Chưng cầu dân ý')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// App tổng gọi vào đây: đếm tin mới, lấy khoá công khai, đăng ký máy nhận thông báo
function doPost(e) {
  let out = { ok: false };
  try {
    const r = JSON.parse(e.postData.contents);
    if (r.type === 'moi') out = moi_(Number(r.tu) || 0);
    else if (r.type === 'khoa') out = { ok: true, khoa: b64u_(tbKhoa_().pub) };
    else if (r.type === 'dangky') out = tbDangKy_(r.sub);
  } catch (err) { console.error(err); }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function tab_(k) {
  const ss = SpreadsheetApp.getActive(), [ten, cot] = TAB[k];
  let s = ss.getSheetByName(ten);
  if (!s) { s = ss.insertSheet(ten); s.appendRow(cot); s.setFrozenRows(1); }
  return s;
}
function khoa_(f) {
  const l = LockService.getScriptLock();
  l.waitLock(15000);
  try { return f(); } finally { l.releaseLock(); }
}
const dong_ = k => tab_(k).getDataRange().getValues().slice(1).filter(r => r[0]);
const yk_ = () => dong_('yk').map(r => ({ ma: String(r[0]), luc: new Date(r[1]).getTime(), chu: String(r[2]), bc: r[3] ? String(r[3]).split('\n') : [], dong: !!r[4] }));
const bl_ = () => dong_('bl').map(r => ({ ma: String(r[0]), yk: String(r[1]), luc: new Date(r[2]).getTime(), ten: String(r[3]), chu: String(r[4]) }));

// Danh sách cho giao diện, mới nhất trước
function ds(may) {
  const theo = {}, cx = {}, bc = {}, bi = may ? biMat_() : '';
  dong_('cx').forEach(r => (cx[r[0]] = cx[r[0]] || []).push(r));
  dong_('bc').forEach(r => (bc[r[0]] = bc[r[0]] || []).push(r));
  bl_().forEach(b => (theo[b.yk] = theo[b.yk] || []).push({ ma: b.ma, luc: b.luc, ten: b.ten, chu: b.chu }));
  return yk_().sort((a, b) => b.luc - a.luc).slice(0, HIEN_TOI_DA).map(y => {
    const c = cx[y.ma] || [], b = bc[y.ma] || [], so = {};
    c.forEach(r => { so[r[2]] = (so[r[2]] || 0) + 1; });
    Object.assign(y, { bl: theo[y.ma] || [], cx: so, bc: y.bc.map((chu, i) => ({ chu: chu, so: b.filter(r => Number(r[2]) === i + 1).length })) });
    if (may) { // lựa chọn của chính máy đang xem
      const ai = bam_(may, y.ma, bi), tim = l => (l.find(r => r[1] === ai) || [])[2];
      y.toiCx = tim(c) || ''; y.toiBc = Number(tim(b)) || 0;
    }
    return y;
  });
}

// t: { ma, chu, bc } là ý kiến, bc là các lựa chọn bình chọn nếu có; { ma, chu, yk, ten } là bình luận (ten trống là ẩn danh)
function gui(t) {
  const ma = String(t.ma), chu = String(t.chu || '').trim();
  if (!/^[a-z0-9-]{8,40}$/.test(ma) || !chu) throw new Error('Bạn chưa viết nội dung.');
  if (chu.length > DAI_TOI_DA) throw new Error('Nội dung dài quá ' + DAI_TOI_DA + ' ký tự.');
  const bc = t.yk ? [] : [...new Set((Array.isArray(t.bc) ? t.bc : []).map(x => String(x).replace(/\s+/g, ' ').trim().slice(0, 80)).filter(Boolean))];
  if (bc.length === 1 || bc.length > 6) throw new Error('Bình chọn cần từ 2 đến 6 lựa chọn khác nhau.');
  khoa_(() => {
    const k = t.yk ? 'bl' : 'yk';
    if (dong_(k).some(r => r[0] === ma)) return; // gửi lại do mạng chậm
    if (t.yk) conMo_(t.yk);
    dem_('p', MOI_PHUT);
    // Dấu ' để Sheet luôn hiểu là chữ, không phải công thức
    if (t.yk) tab_(k).appendRow([ma, String(t.yk), new Date(), "'" + String(t.ten || '').trim().slice(0, 40), "'" + chu]);
    else tab_(k).appendRow([ma, new Date(), "'" + chu, bc.length ? "'" + bc.join('\n') : '', '']);
    SpreadsheetApp.flush();
  });
  return ds();
}

// Báo lỗi nếu ý kiến đã bị xoá hoặc chủ đề đã đóng; trả về ý kiến đó
function conMo_(ma) {
  const y = yk_().find(x => x.ma === String(ma));
  if (!y) throw new Error('Ý kiến này đã bị xoá.');
  if (y.dong) throw new Error('Chủ đề này đã đóng.');
  return y;
}
function dem_(ten, toiDa) {
  const c = CacheService.getScriptCache(), p = ten + Math.floor(Date.now() / 6e4), n = Number(c.get(p)) || 0;
  if (n >= toiDa) throw new Error('Đang có nhiều người gửi. Đợi một phút rồi gửi lại.');
  c.put(p, String(n + 1), 120);
}
function biMat_() {
  const p = PropertiesService.getScriptProperties();
  let b = p.getProperty('BI_MAT');
  if (!b) { b = Utilities.getUuid() + Utilities.getUuid(); p.setProperty('BI_MAT', b); }
  return b;
}
const hex_ = a => a.map(b => (b + 256).toString(16).slice(-2)).join('');
const bam_ = (may, ma, bi) => hex_(Utilities.computeHmacSha256Signature(may + '|' + ma, bi)).slice(0, 32);

// loai 'cx': thả cảm xúc, gt là emoji. loai 'bc': bỏ phiếu, gt là số thứ tự lựa chọn. gt trống là bỏ chọn. Mỗi máy một lượt cho mỗi ý kiến
function chon(loai, ma, may, gt) {
  if (!/^[a-f0-9]{24}$/.test(may) || (loai !== 'cx' && loai !== 'bc')) throw new Error('Bạn hãy mở lại app rồi thử lại.');
  khoa_(() => {
    const y = conMo_(ma);
    if (gt && (loai === 'cx' ? CAM_XUC.indexOf(gt) < 0 : !(Number.isInteger(gt) && gt >= 1 && gt <= y.bc.length))) throw new Error('Bạn hãy mở lại app rồi thử lại.');
    dem_('c', CHON_MOI_PHUT);
    const s = tab_(loai), ai = bam_(may, y.ma, biMat_());
    const i = s.getDataRange().getValues().findIndex(r => r[0] === y.ma && r[1] === ai);
    if (i > 0 && gt) s.getRange(i + 1, 3).setValue(gt);
    else if (i > 0) s.deleteRow(i + 1);
    else if (gt) s.appendRow([y.ma, ai, gt]);
    SpreadsheetApp.flush();
  });
  return ds(may);
}

// ---- Chủ trang: mã nằm trong Sheet, chỉ người có quyền mở Sheet thấy. Máy đăng nhập đúng giữ một thẻ, không giữ mã ----
const maChu_ = () => String(tab_('chu').getRange(1, 2).getValue()).trim();
const the_ = ma => hex_(Utilities.computeHmacSha256Signature('chu|' + ma, biMat_()));
function dangNhap(ma) {
  return khoa_(() => {
    const dung = maChu_(), c = CacheService.getScriptCache(), sai = Number(c.get('sai')) || 0;
    if (dung.length < MA_NGAN_NHAT) throw new Error('Mã chủ trang chưa được đặt trong Sheet.');
    if (sai >= SAI_TOI_DA) throw new Error('Mã bị nhập sai quá nhiều lần. Đợi 15 phút rồi thử lại.');
    if (String(ma).trim() !== dung) { c.put('sai', String(sai + 1), 900); throw new Error('Mã không đúng.'); }
    return the_(dung);
  });
}
function laChu_(the) {
  const ma = maChu_();
  if (ma.length < MA_NGAN_NHAT || String(the) !== the_(ma)) throw new Error('Mã chủ trang đã đổi. Bạn hãy đăng nhập lại.');
}
function dong(ma, co, the) {
  khoa_(() => {
    laChu_(the);
    const s = tab_('yk'), i = s.getDataRange().getValues().findIndex(r => r[0] === String(ma));
    if (i < 1) throw new Error('Ý kiến này đã bị xoá.');
    s.getRange(i + 1, 5).setValue(co ? 'Đã đóng' : '');
    SpreadsheetApp.flush();
  });
  return ds();
}
// Xoá ý kiến cùng bình luận, cảm xúc và phiếu của nó. Cần lấy lại thì dùng Nhật ký phiên bản của Sheet
function xoa(ma, the) {
  khoa_(() => {
    laChu_(the);
    [['yk', 0], ['bl', 1], ['cx', 0], ['bc', 0]].forEach(([k, cot]) => {
      const s = tab_(k), rows = s.getDataRange().getValues();
      for (let i = rows.length - 1; i > 0; i--) if (rows[i][cot] === String(ma)) s.deleteRow(i + 1);
    });
    SpreadsheetApp.flush();
  });
  return ds();
}

// Đếm ý kiến và bình luận sau thời điểm tu, kèm câu thông báo soạn sẵn
function moi_(tu) {
  const yk = yk_(), co = {};
  yk.forEach(y => { co[y.ma] = 1; });
  const bl = bl_().filter(b => co[b.yk]);
  const y = yk.filter(x => x.luc > tu), b = bl.filter(x => x.luc > tu);
  const cuoi = y.concat(b).sort((p, q) => q.luc - p.luc)[0];
  const kq = { ok: true, luc: yk.concat(bl).reduce((m, x) => Math.max(m, x.luc), 0), yKien: y.length, binhLuan: b.length };
  if (!cuoi) return kq;
  const nguoi = cuoi.yk ? (cuoi.ten || 'Ẩn danh') + ': ' : '';
  kq.tieuDe = y.length + b.length === 1 ? (b.length ? 'Có bình luận mới' : 'Có ý kiến mới')
    : 'Có ' + [y.length && y.length + ' ý kiến', b.length && b.length + ' bình luận'].filter(Boolean).join(' và ') + ' mới';
  kq.noiDung = nguoi + (cuoi.chu.length > 120 ? cuoi.chu.slice(0, 119) + '…' : cuoi.chu);
  return kq;
}

// Giao diện gọi ngay sau khi gửi xong: báo những gì chưa báo tới các máy đã bật thông báo
function bao() {
  const tin = khoa_(() => {
    const p = PropertiesService.getScriptProperties(), m = moi_(Number(p.getProperty('DA_BAO')) || 0);
    if (m.tieuDe) p.setProperty('DA_BAO', String(m.luc));
    return m;
  });
  if (!tin.tieuDe) return;
  const may = dong_('may');
  if (may.length) tbGui_(may, { title: tin.tieuDe, body: tin.noiDung });
}
