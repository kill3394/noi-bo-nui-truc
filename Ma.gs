/** @OnlyCurrentDoc */
// CHƯNG CẦU DÂN Ý: ý kiến luôn ẩn danh; người bình luận tự chọn ẩn danh hoặc hiện tên.
// Không ghi tên, email hay mã máy của người viết ý kiến. Vote và cảm xúc chỉ lưu mã băm riêng cho từng ý kiến, từng bình luận, không dò ra máy nào.
// Chủ trang là "Bù nhìn" ở app tổng, dùng chung cho mọi app con. Mật khẩu đặt ở ô B1 của tab "Chủ trang" trong Sheet này; đổi mật khẩu là mọi máy phải nhập lại.
const DAI_TOI_DA = 2000, HIEN_TOI_DA = 200, MOI_PHUT = 20, CHON_MOI_PHUT = 300;
const CAM_XUC = ['👍', '❤️', '😂', '🤩', '👏', '🔥', '😮', '🤯', '😢', '😭', '😡', '🙄', '😏', '🙃', '🤡', '💀', '🤨', '🥱', '🫠', '🤥'];
// Kiểu chữ động của bài đăng và bình luận; giao diện vẽ, ở đây chỉ nhận đúng các tên này
const KIEU = ['vui', 'phan', 'yeu', 'chay', 'gian', 'soc', 'buon', 'so', 'mia', 'can'];
const MA_NGAN_NHAT = 6, SAI_TOI_DA = 10; // sai 10 lần thì khoá nhập mã 15 phút
const TAB = {
  yk: ['Ý kiến', ['Mã', 'Lúc', 'Nội dung', 'Bình chọn', 'Đóng', 'Kiểu chữ']],
  bl: ['Bình luận', ['Mã', 'Mã ý kiến', 'Lúc', 'Tên', 'Nội dung', 'Kiểu chữ']],
  cx: ['Cảm xúc', ['Mã ý kiến hoặc bình luận', 'Người thả (mã băm)', 'Cảm xúc']],
  bc: ['Phiếu bầu', ['Mã ý kiến', 'Người bầu (mã băm)', 'Lựa chọn số']],
  chu: ['Chủ trang', ['Mật khẩu Bù nhìn (ít nhất ' + MA_NGAN_NHAT + ' ký tự), gõ vào ô bên phải →', '']],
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
    else if (r.type === 'bunhin') out = buNhin_(r);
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
const yk_ = () => dong_('yk').map(r => ({ ma: String(r[0]), luc: new Date(r[1]).getTime(), chu: String(r[2]), bc: r[3] ? String(r[3]).split('\n') : [], dong: !!r[4], kieu: String(r[5] || '') }));
const bl_ = () => dong_('bl').map(r => ({ ma: String(r[0]), yk: String(r[1]), luc: new Date(r[2]).getTime(), ten: String(r[3]), chu: String(r[4]), kieu: String(r[5] || '') }));

// Danh sách cho giao diện, mới nhất trước
function ds(may) {
  const theo = {}, bi = may ? biMat_() : '', cx = nhom_('cx'), bc = nhom_('bc');
  bl_().forEach(b => (theo[b.yk] = theo[b.yk] || []).push(b));
  // Chỉ băm khi mục đó đã có người chọn, để danh sách dài vẫn nhanh
  const kem = m => { const c = cx[m.ma] || [], p = bc[m.ma] || []; return Object.assign(m, tinh_(m, c, p, may && (c.length || p.length ? bam_(may, m.ma, bi) : '-'))); };
  return yk_().sort((a, b) => b.luc - a.luc).slice(0, HIEN_TOI_DA)
    .map(y => Object.assign(kem(y), { bl: (theo[y.ma] || []).map(kem) }));
}
const nhom_ = k => dong_(k).reduce((o, r) => { (o[r[0]] = o[r[0]] || []).push(r); return o; }, {});
// Số cảm xúc, số phiếu của một ý kiến hoặc bình luận (bình luận không có phiếu); có ai thì kèm lựa chọn của chính máy đó
function tinh_(y, cx, bc, ai) {
  const so = {};
  cx.forEach(r => { so[r[2]] = (so[r[2]] || 0) + 1; });
  const kq = { cx: so, bc: (y.bc || []).map((x, i) => ({ chu: x.chu || x, so: bc.filter(r => Number(r[2]) === i + 1).length })) };
  if (ai) {
    kq.toiCx = cx.filter(r => r[1] === ai).map(r => r[2]);
    kq.toiBc = Number((bc.find(r => r[1] === ai) || [])[2]) || 0;
  }
  return kq;
}

// t: { ma, chu, bc } là ý kiến, bc là các lựa chọn bình chọn nếu có; { ma, chu, yk, ten } là bình luận (ten trống là ẩn danh); kieu là kiểu chữ
function gui(t) {
  const ma = String(t.ma), chu = String(t.chu || '').trim();
  if (!/^[a-z0-9-]{8,40}$/.test(ma) || !chu) throw new Error('Bạn chưa viết nội dung.');
  if (chu.length > DAI_TOI_DA) throw new Error('Nội dung dài quá ' + DAI_TOI_DA + ' ký tự.');
  const bc = t.yk ? [] : [...new Set((Array.isArray(t.bc) ? t.bc : []).map(x => String(x).replace(/\s+/g, ' ').trim().slice(0, 80)).filter(Boolean))];
  if (bc.length === 1 || bc.length > 6) throw new Error('Bình chọn cần từ 2 đến 6 lựa chọn khác nhau.');
  const kieu = KIEU.indexOf(t.kieu) < 0 ? '' : t.kieu;
  khoa_(() => {
    const k = t.yk ? 'bl' : 'yk';
    if (dong_(k).some(r => r[0] === ma)) return; // gửi lại do mạng chậm
    if (t.yk) conMo_(t.yk);
    dem_('p', MOI_PHUT);
    // Dấu ' để Sheet luôn hiểu là chữ, không phải công thức
    if (t.yk) tab_(k).appendRow([ma, String(t.yk), new Date(), "'" + String(t.ten || '').trim().slice(0, 40), "'" + chu, kieu]);
    else tab_(k).appendRow([ma, new Date(), "'" + chu, bc.length ? "'" + bc.join('\n') : '', '', kieu]);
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

// Ghi toàn bộ lựa chọn hiện tại của một máy cho một ý kiến hoặc bình luận: cx là các emoji đang thả, bc là số thứ tự lựa chọn (0 là không bầu).
// Gửi lại nhiều lần vẫn ra cùng kết quả. Trả về số mới nhất của riêng mục đó
function luuChon(ma, may, cx, bc) {
  if (!/^[a-f0-9]{24}$/.test(may) || !Array.isArray(cx) || cx.some(c => CAM_XUC.indexOf(c) < 0)) throw new Error('Bạn hãy mở lại app rồi thử lại.');
  return khoa_(() => {
    const b = bl_().find(x => x.ma === String(ma));
    if (b) conMo_(b.yk);
    const y = b ? { ma: b.ma, bc: [] } : conMo_(ma), ai = bam_(may, y.ma, biMat_());
    if (!(Number.isInteger(bc) && bc >= 0 && bc <= y.bc.length)) throw new Error('Bạn hãy mở lại app rồi thử lại.');
    dem_('c', CHON_MOI_PHUT);
    const ghi = (k, muon) => {
      const s = tab_(k), rows = s.getDataRange().getValues(), con = muon.slice();
      const thua = [];
      rows.forEach((r, i) => {
        if (!i || r[0] !== y.ma || r[1] !== ai) return;
        const j = con.indexOf(r[2]);
        if (j < 0) thua.push(i); else con.splice(j, 1);
      });
      thua.reverse().forEach(i => { s.deleteRow(i + 1); rows.splice(i, 1); });
      con.forEach(v => { s.appendRow([y.ma, ai, v]); rows.push([y.ma, ai, v]); });
      return rows.slice(1).filter(r => r[0] === y.ma);
    };
    const kq = tinh_(y, ghi('cx', [...new Set(cx)]), y.bc.length ? ghi('bc', bc ? [bc] : []) : [], ai);
    SpreadsheetApp.flush();
    return kq;
  });
}

// ---- Bù nhìn (chủ trang): mật khẩu nằm trong Sheet, chỉ người có quyền mở Sheet thấy. Máy nhập đúng giữ một thẻ, không giữ mật khẩu ----
const maChu_ = () => String(tab_('chu').getRange(1, 2).getValue()).trim();
// Script HSD và Checklist tính thẻ y hệt từ cùng ô B1; đổi cách tính ở đây thì phải đổi cả hai nơi đó
const the_ = ma => hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'bunhin|' + ma, Utilities.Charset.UTF_8));
const laBuNhin_ = the => { const ma = maChu_(); return ma.length >= MA_NGAN_NHAT && String(the) === the_(ma); };
// { ma } là mật khẩu vừa gõ, trả thẻ; { the } là thẻ máy đang giữ, trả còn đúng hay không
function buNhin_(r) {
  if (r.the) return { ok: true, dung: laBuNhin_(r.the) };
  return khoa_(() => {
    const dung = maChu_(), c = CacheService.getScriptCache(), sai = Number(c.get('sai')) || 0;
    if (dung.length < MA_NGAN_NHAT) return { ok: false, loi: 'Chưa đặt mật khẩu Bù nhìn. Chủ quán đặt trong Sheet Chưng cầu dân ý, tab Chủ trang, ô B1, ít nhất ' + MA_NGAN_NHAT + ' ký tự.' };
    if (sai >= SAI_TOI_DA) return { ok: false, loi: 'Nhập sai quá nhiều lần. Đợi 15 phút rồi thử lại.' };
    if (String(r.ma).trim() !== dung) { c.put('sai', String(sai + 1), 900); return { ok: false, loi: 'Sai mật khẩu.' }; }
    return { ok: true, the: the_(dung) };
  });
}
function laChu_(the) {
  if (!laBuNhin_(the)) throw new Error('Mật khẩu Bù nhìn đã đổi. Bạn hãy chọn lại Bù nhìn ở trang chủ.');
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
    const bo = bl_().filter(b => b.yk === String(ma)).map(b => b.ma).concat(String(ma));
    [['yk', 0], ['bl', 0], ['cx', 0], ['bc', 0]].forEach(([k, cot]) => {
      const s = tab_(k), rows = s.getDataRange().getValues();
      for (let i = rows.length - 1; i > 0; i--) if (bo.indexOf(rows[i][cot]) >= 0) s.deleteRow(i + 1);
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
