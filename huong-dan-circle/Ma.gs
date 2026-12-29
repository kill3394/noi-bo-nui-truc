/** @OnlyCurrentDoc */
// TÀI LIỆU HƯỚNG DẪN: tài liệu nội bộ tóm tắt theo từng bước, kèm hình.
// Dữ liệu nằm trong Sheet này: tab "Tài liệu" (mỗi dòng một tài liệu) và tab "Hình" (hình, video đã mã hoá chữ).
// Muốn ẩn một tài liệu: gõ x vào cột "Ẩn". Tài liệu mới được nạp bằng khoá nạp riêng; ở đây chỉ giữ mã băm của khoá.
const KHOA_NAP = '299333f43790c08cad1bb18f3b7b9df75ae93421bb38c6d4a30326905d1a38b3';
const MAU = 45000; // một ô Sheet chứa tối đa 50.000 ký tự
const TAB = {
  tl: ['Tài liệu', ['Mã', 'Tên tài liệu', 'Nhóm', 'Nạp lúc', 'Ẩn (gõ x)', 'Nội dung']],
  hinh: ['Hình', ['Mã', 'Tài liệu', 'Loại', 'Dữ liệu']],
  xem: ['Mã xem', ['Mã xem các bài có công thức (từ 6 ký tự). Gõ mã vào ô B1, đổi mã là mọi máy phải nhập lại', '']]
};

// Chạy một lần trong trình soạn thảo để cấp quyền và tạo các tab
function caiDat() { Object.keys(TAB).forEach(tab_); }

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index').setTitle('Tài liệu hướng dẫn')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function tab_(k) {
  const ss = SpreadsheetApp.getActive(), [ten, cot] = TAB[k];
  let s = ss.getSheetByName(ten);
  if (!s) { s = ss.insertSheet(ten); s.appendRow(cot); s.setFrozenRows(1); if (k === 'xem') s.getRange('B1').setNumberFormat('@'); }
  return s;
}

// Mã xem: bài có "kin" chỉ mở khi máy có thẻ đúng. Thẻ ký bằng khoá riêng của script nên không đoán được từ mã
function theDung_() {
  const ma = String(tab_('xem').getRange('B1').getDisplayValue()).trim(), P = PropertiesService.getScriptProperties();
  if (ma.length < 6) return '';
  let k = P.getProperty('kyXem');
  if (!k) { k = Utilities.getUuid() + Utilities.getUuid(); P.setProperty('kyXem', k); }
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature('xem|' + ma, k, Utilities.Charset.UTF_8));
}
const coThe_ = the => { const d = theDung_(); return !!d && String(the || '') === d; };

// Trả { the } khi đúng mã, { loi: 'sai' | 'chua' | 'nhieu' } khi không. Sai 30 lần thì khoá 15 phút
function moKhoa(nhap) {
  const l = LockService.getScriptLock(), C = CacheService.getScriptCache();
  l.waitLock(15000);
  try {
    const the = theDung_();
    if (!the) return { loi: 'chua' };
    const sai = Number(C.get('saiXem') || 0);
    if (sai >= 30) return { loi: 'nhieu' };
    if (String(nhap || '').trim() === String(tab_('xem').getRange('B1').getDisplayValue()).trim()) return { the };
    C.put('saiXem', String(sai + 1), 900);
    return { loi: 'sai' };
  } finally { l.releaseLock(); }
}

// Danh sách tài liệu, mới nạp trước. Chưa có thẻ thì bài kín chỉ còn tên và trang gốc. Hình lấy riêng qua hinh()
function ds(the) {
  const mo = coThe_(the);
  let khoa = false;
  const ds = tab_('tl').getDataRange().getValues().slice(1).filter(r => r[0] && !String(r[4]).trim())
    .map(r => {
      let t = JSON.parse(r[5]);
      if (t.kin && !mo) { khoa = true; t = { khoa: 1, buoc: [], tu: t.tu, trang: t.trang, link: t.link, trangs: t.trangs, canh: t.canh }; }
      return Object.assign(t, { ma: String(r[0]), ten: String(r[1]), nhom: String(r[2]), luc: new Date(r[3]).getTime() });
    })
    .sort((a, b) => b.luc - a.luc);
  return { ds, khoa };
}

// Trả { mã: { loai, dl } } cho tối đa 12 hình. Mã bắt đầu bằng "kin/" là hình của bài kín, phải có thẻ
function hinh(ds, the) {
  const s = tab_('hinh'), n = s.getLastRow() - 1, kq = {};
  if (n < 1) return kq;
  if (ds.some(m => /^kin\//.test(m)) && !coThe_(the)) ds = ds.filter(m => !/^kin\//.test(m));
  const ma = s.getRange(2, 1, n, 1).getValues().map(r => String(r[0]));
  ds.slice(0, 12).forEach(m => {
    const i = ma.indexOf(String(m));
    if (i < 0) return;
    const r = s.getRange(i + 2, 3, 1, s.getLastColumn() - 2).getValues()[0];
    kq[m] = { loai: r[0], dl: r.slice(1).join('') };
  });
  return kq;
}

// Nạp tài liệu: { type:'naphinh', khoa, ma, tl, loai, dl } cho từng hình, rồi { type:'nap', khoa, tl:{...} }
function doPost(e) {
  let out = { ok: false };
  try {
    const r = JSON.parse(e.postData.contents), l = LockService.getScriptLock();
    const bam = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(r.khoa)).map(b => (b + 256).toString(16).slice(-2)).join('');
    if (bam === KHOA_NAP) {
      l.waitLock(20000);
      try {
        if (r.type === 'naphinh') out = napHinh_(r);
        else if (r.type === 'nap') out = nap_(r.tl);
      } finally { l.releaseLock(); }
    }
  } catch (err) { console.error(err); out = { ok: false, loi: String(err) }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
// Ghi đè dòng có cùng mã, chưa có thì thêm dòng. Mọi ô là chữ thuần để Sheet không hiểu nhầm thành công thức
function ghi_(s, ma, o) {
  const n = s.getLastRow();
  let i = s.getRange(1, 1, n, 1).getValues().findIndex((r, j) => j && String(r[0]) === ma) + 1;
  if (!i) i = n + 1;
  if (i > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), 20);
  if (o.length > s.getMaxColumns()) s.insertColumnsAfter(s.getMaxColumns(), o.length - s.getMaxColumns());
  s.getRange(i, 1, 1, s.getMaxColumns()).clearContent().setNumberFormat('@').setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
  s.getRange(i, 1, 1, o.length).setValues([o]);
}
function napHinh_(r) {
  if (!r.ma || !r.tl || !/^(image|video)\/[a-z0-9]+$/.test(r.loai) || !r.dl) throw new Error('Thiếu dữ liệu hình');
  ghi_(tab_('hinh'), String(r.ma), [String(r.ma), String(r.tl), r.loai].concat(r.dl.match(new RegExp('.{1,' + MAU + '}', 'g'))));
  return { ok: true };
}
function nap_(t) {
  const { ma, ten, nhom, ...con } = t, chu = JSON.stringify(con);
  if (!ma || !ten || !con.buoc) throw new Error('Thiếu nội dung tài liệu');
  if (chu.length > 49000) throw new Error('Tài liệu quá dài, hãy tách làm hai');
  const s = tab_('tl'), cu = s.getDataRange().getValues().find((r, j) => j && String(r[0]) === ma);
  ghi_(s, ma, [ma, ten, nhom, new Date().toISOString(), cu ? String(cu[4]) : '', chu]);
  // Bỏ hình cũ mà bản mới không còn dùng
  const h = tab_('hinh'), rows = h.getRange(1, 1, h.getLastRow(), 2).getValues();
  for (let i = rows.length - 1; i > 0; i--) if (String(rows[i][1]) === ma && chu.indexOf('"' + rows[i][0] + '"') < 0) h.deleteRow(i + 1);
  return { ok: true };
}
