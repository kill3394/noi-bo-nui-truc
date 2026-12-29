/** @OnlyCurrentDoc */
// CHƯNG CẦU DÂN Ý: ý kiến luôn ẩn danh; người bình luận tự chọn ẩn danh hoặc hiện tên.
// Không ghi tên, email hay mã máy của người viết ý kiến. Muốn xoá một ý kiến hoặc bình luận: xoá dòng đó trong Sheet.
const DAI_TOI_DA = 2000, HIEN_TOI_DA = 200, MOI_PHUT = 20;
const TAB = {
  yk: ['Ý kiến', ['Mã', 'Lúc', 'Nội dung']],
  bl: ['Bình luận', ['Mã', 'Mã ý kiến', 'Lúc', 'Tên', 'Nội dung']],
  may: ['Thông báo', ['endpoint', 'p256dh', 'auth']]
};

// Chạy một lần trong trình soạn thảo để cấp quyền và tạo các tab
function caiDat() {
  Object.keys(TAB).forEach(tab_);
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
const yk_ = () => dong_('yk').map(r => ({ ma: String(r[0]), luc: new Date(r[1]).getTime(), chu: String(r[2]) }));
const bl_ = () => dong_('bl').map(r => ({ ma: String(r[0]), yk: String(r[1]), luc: new Date(r[2]).getTime(), ten: String(r[3]), chu: String(r[4]) }));

// Danh sách cho giao diện, mới nhất trước
function ds() {
  const theo = {};
  bl_().forEach(b => (theo[b.yk] = theo[b.yk] || []).push({ ma: b.ma, luc: b.luc, ten: b.ten, chu: b.chu }));
  return yk_().sort((a, b) => b.luc - a.luc).slice(0, HIEN_TOI_DA).map(y => Object.assign(y, { bl: theo[y.ma] || [] }));
}

// t: { ma, chu } là ý kiến; { ma, chu, yk, ten } là bình luận (ten trống là ẩn danh)
function gui(t) {
  const ma = String(t.ma), chu = String(t.chu || '').trim();
  if (!/^[a-z0-9-]{8,40}$/.test(ma) || !chu) throw new Error('Bạn chưa viết nội dung.');
  if (chu.length > DAI_TOI_DA) throw new Error('Nội dung dài quá ' + DAI_TOI_DA + ' ký tự.');
  khoa_(() => {
    const k = t.yk ? 'bl' : 'yk';
    if (dong_(k).some(r => r[0] === ma)) return; // gửi lại do mạng chậm
    if (t.yk && !dong_('yk').some(r => r[0] === String(t.yk))) throw new Error('Ý kiến này đã bị xoá.');
    const c = CacheService.getScriptCache(), p = 'p' + Math.floor(Date.now() / 6e4), n = Number(c.get(p)) || 0;
    if (n >= MOI_PHUT) throw new Error('Đang có nhiều người gửi. Đợi một phút rồi gửi lại.');
    c.put(p, String(n + 1), 120);
    // Dấu ' để Sheet luôn hiểu là chữ, không phải công thức
    if (t.yk) tab_(k).appendRow([ma, String(t.yk), new Date(), "'" + String(t.ten || '').trim().slice(0, 40), "'" + chu]);
    else tab_(k).appendRow([ma, new Date(), "'" + chu]);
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
