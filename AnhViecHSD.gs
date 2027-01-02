// PHẦN RIÊNG CỦA APP HSD: ảnh đi cùng tem, xoá ảnh khi tem đóng, check cách ghi và màu tem.
const anhTemBang_ = () => { const s = SpreadsheetApp.openById(ANH_SHEET).getSheetByName('Tem'); return s ? s.getDataRange().getValues().slice(1) : []; };
const ANH_GIU = true; // giữ ảnh của tem đã dùng hết hoặc huỷ để báo cáo ngày nào đủ tem chụp ngày đó; false: đóng tem là xoá ảnh
const anhDongRoi_ = st => st === 'Đã dùng hết' || st === 'Đã huỷ';
const anhLuc_ = r => { const id = String(r[0]), n = id.indexOf('-') < 0 ? parseInt(id.slice(0, 8), 36) : 0; return n > 17e11 && n < Date.now() + 864e5 ? n : new Date(r[4]).getTime(); };
function anhDong2_(ma) { const r = anhTemBang_().find(x => String(x[0]) === ma); return !!r && anhDongRoi_(r[8]); }

// Chia tem và ảnh ra từng ngày, dau là 'yyyy-MM-dd' (một ngày) hoặc 'yyyy-MM' (cả tháng). Trả {ngày: {anh, viec, het}}
// viec: tem dán trong ngày và tem cũ hơn được chụp trong ngày; tem đã dùng hết hoặc huỷ thì bỏ ra.
// het: tem đến hạn trong hai ca của ngày (2h sáng đến 2h sáng hôm sau) và vẫn còn dùng khi ca bắt đầu.
function anhChia_(dau, anh) {
  const f = d => Utilities.formatDate(new Date(d), ANH_TZ, 'yyyy-MM-dd'), H2 = 72e5, H13 = 13 * 36e5, ra = {}, chup = {}, dong = {};
  const o = d => ra[d] = ra[d] || { anh: [], viec: [], het: [] };
  anh.forEach(x => { (chup[x.m] = chup[x.m] || {})[x.ng] = 1; });
  const ghi = anhGioDong_();
  anhTemBang_().forEach(r => {
    const id = String(r[0]), luc = anhLuc_(r), s = String(r[8]), ex = new Date(r[5]).getTime();
    if (!id || !luc) return;
    const v = { m: id, key: String(r[1]), t: String(r[2]), k: String(r[3]), l: luc, st: new Date(r[4]).getTime(), ex: ex, bq: String(r[6]), s: s };
    const ca = f(ex - H2), mo = s === 'Đang dùng', d = mo ? 0 : new Date(r[10] || ghi[id] || 0).getTime() || 0;
    if (ca.indexOf(dau) === 0) {
      const g = Utilities.formatDate(new Date(ex - H2), ANH_TZ, 'H') * 36e5 + Utilities.formatDate(new Date(ex - H2), ANH_TZ, 'm') * 6e4;
      const caDau = ex - g + (g >= H13 ? H13 : 0); // đầu ca chứa giờ hết hạn, sai số dưới 1 phút
      if (mo || d >= caDau) o(ca).het.push({ m: id, t: v.t, k: v.k, ex: ex, s: s, d: d });
    }
    if (anhDongRoi_(s) && !(ANH_GIU && chup[id])) { dong[id] = 1; return; }
    const ngay = Object.assign({}, chup[id]), n = f(luc);
    if (n.indexOf(dau) === 0 && !anhDongRoi_(s)) ngay[n] = 1;
    Object.keys(ngay).forEach(k => o(k).viec.push(Object.assign({ cu: k === n ? 0 : 1 }, v)));
  });
  anh.forEach(x => { if (!dong[x.m]) o(x.ng).anh.push(x); });
  return ra;
}
function anhViec_(ngay, anh) { return Object.assign({ ngay: ngay, anh: [], viec: [], het: [] }, anhChia_(ngay, anh)[ngay]); }
// Báo cáo cả tháng, thang là 'yyyy-MM'
function anhThang(thang) {
  thang = String(thang);
  if (!/^\d{4}-\d\d$/.test(thang)) throw new Error('Tháng không hợp lệ');
  return { thang: thang, ngay: anhChia_(thang, anhDong_().filter(r => r[0].indexOf(thang) === 0).map(r => Object.assign(anhGon_(r), { m: r[2], t: r[3], k: r[4] }))) };
}
// Giờ đóng tem: tab "Tem đã dán" chỉ giữ 7 ngày nên khi đóng tem còn ghi thêm vào cột "Giờ đóng" của tab "Tem"
function anhGioDong_() {
  const s = SpreadsheetApp.openById(ANH_SHEET).getSheetByName('Tem đã dán'), ra = {};
  if (s) s.getDataRange().getValues().slice(1).forEach(r => { if (r[8]) ra[String(r[0])] = r[8]; });
  return ra;
}
function anhGhiDong_(ma) {
  try {
    const s = SpreadsheetApp.openById(ANH_SHEET).getSheetByName('Tem'), i = s.getDataRange().getValues().findIndex(r => String(r[0]) === String(ma));
    if (i > 0) s.getRange(i + 1, 11, 1, 1).setValues([[new Date()]]);
  } catch (e) { console.error(e); }
}

// Gọi trong act() khi tem dùng hết hoặc huỷ (đang giữ khoá script): bỏ ảnh vào thùng rác Drive, xoá dòng trong tab "Ảnh"
function anhXoaTem_(ma) {
  anhGhiDong_(ma);
  if (ANH_GIU) return 0;
  try {
    const s = SpreadsheetApp.openById(ANH_SHEET).getSheetByName('Ảnh'), cuoi = s ? s.getLastRow() : 0;
    if (cuoi < 2) return 0;
    const rows = s.getRange(2, 1, cuoi - 1, 9).getDisplayValues(), cache = CacheService.getScriptCache();
    let n = 0;
    for (let i = rows.length - 1; i >= 0; i--) {
      if (rows[i][2] !== String(ma)) continue;
      try { DriveApp.getFileById(rows[i][8]).setTrashed(true); } catch (e) { console.error(e); }
      cache.removeAll(['anhf' + rows[i][6], 'anhn' + rows[i][6]]);
      s.deleteRow(i + 2);
      n++;
    }
    return n;
  } catch (e) { console.error(e); return 0; } // lỗi xoá ảnh không được làm hỏng việc đóng tem
}

// CHECK TEM. r: {u: mã ảnh, tem: ảnh cắt sát tem (base64), mau: thứ đoán theo màu ảnh (0..6) hoặc -1}
function anhKiem(r) {
  const u = String(r.u), dong = anhDong_().find(x => x[6] === u);
  if (!dong) throw new Error('Không thấy ảnh này');
  const t = anhTemBang_().find(x => String(x[0]) === dong[2]);
  if (!t) throw new Error('Không thấy tem của ảnh này');
  const items = items_(), it = items.find(i => i.key === t[1]) || items.find(i => i.name === t[2]) || { hsd: '', note: '' };
  // Ảnh đã in giờ (mã ảnh không kết thúc bằng 0000) thì chỉ đọc bản sạch máy gửi kèm, không đọc nhầm giờ in thành chữ trên tem
  const laAnh = x => x.length < 2e6 && /^\/9j\/[A-Za-z0-9+\/]+=*$/.test(x), ca = String(r.ca || '');
  const caTam = () => { if (laAnh(ca)) return Utilities.newBlob(Utilities.base64Decode(ca), 'image/jpeg', 'tem'); if (!/0000$/.test(u)) throw new Error('Thiếu ảnh sạch để đọc tem'); return DriveApp.getFileById(dong[8]).getBlob(); };
  let chu = null;
  try {
    const b64 = String(r.tem || '');
    const blob = laAnh(b64) ? Utilities.newBlob(Utilities.base64Decode(b64), 'image/jpeg', 'tem') : caTam();
    chu = temDoc_(blob);
  } catch (e) { console.error(e); }
  const mau = r.mau === 0 || (r.mau > 0 && r.mau < 7) ? Number(r.mau) : -1;
  // chỗ của tem trong ảnh [trái, trên, rộng, cao, tỉ lệ ảnh], để báo cáo phóng đúng vào tem
  const o = Array.isArray(r.o) && r.o.length === 5 && r.o.every(v => typeof v === 'number' && v >= 0 && v < 10) && r.o[2] && r.o[3] && r.o[4] ? r.o.map(v => Math.round(v * 1e4) / 1e4) : null;
  const that = { ten: String(t[2]), start: new Date(t[4]).getTime(), exp: new Date(t[5]).getTime(), store: String(t[6]), hsd: it.hsd, note: it.note || '' }, tens = items.map(i => i.name);
  let kq = temSo_(chu, that, mau, tens);
  // Ảnh cắt sát chưa khớp hết thì đọc thêm cả tấm, dòng nào một lần đọc khớp là khớp
  if (chu !== null && r.tem && kq.c !== 'Khớp') try { kq = temGop_(kq, temSo_(temDoc_(caTam()), that, mau, tens)); } catch (e) { console.error(e); }
  return anhGhiKq_(u, kq.c, Object.assign({ x: kq.x, e: new Date(t[5]).getTime() }, o ? { o: o } : {}));
}
// Người xem chốt lại: dung = true (tem đúng) hoặc false (tem sai)
function anhChot(u, dung, nguoi) {
  const dong = anhDong_().find(x => x[6] === String(u));
  if (!dong) throw new Error('Không thấy ảnh này');
  let d = {};
  try { d = JSON.parse(dong[10] || '{}'); } catch (e) { d = {}; }
  d.ai = anhChu_(nguoi, 60);
  return anhGhiKq_(String(u), dung ? 'Đúng' : 'Sai', d);
}
function anhGhiKq_(u, c, d) {
  const lock = LockService.getScriptLock(), chu = JSON.stringify(d);
  lock.waitLock(20000);
  try {
    const s = anhTab_(), cuoi = s.getLastRow(), i = cuoi < 2 ? -1 : s.getRange(2, 7, cuoi - 1, 1).getDisplayValues().findIndex(x => x[0] === u);
    if (i < 0) throw new Error('Ảnh này đã bị xoá');
    s.getRange(i + 2, 10, 1, 2).setValues([[c, chu]]);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return { u: u, c: c, d: chu };
}
// Đọc chữ bằng Google Drive (dịch vụ Drive API): đổi ảnh thành một tài liệu tạm, lấy chữ rồi xoá tài liệu tạm
function temDoc_(blob) {
  const f = Drive.Files.create({ name: 'Tạm - đọc tem', mimeType: 'application/vnd.google-apps.document' }, blob, { ocrLanguage: 'vi', fields: 'id' });
  try {
    return UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + f.id + '/export?mimeType=text%2Fplain', { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } }).getContentText('UTF-8');
  } finally { try { Drive.Files.remove(f.id); } catch (e) { console.error(e); } }
}

function temGop_(a, b) {
  const x = a.x.map((d, i) => { const e = b.x[i]; return d[1] === 'ok' ? d : e[1] === 'ok' ? e : d[1] === 'xem' ? d : e[1] === 'xem' ? e : d[2].length >= e[2].length ? d : e; });
  return { c: temChung_(x), x: x };
}
const temChung_ = x => x.some(d => d[1] === 'xem') ? 'Cần xem lại' : x.some(d => d[1] === 'mat' && /^(Màu tem|Ngày bắt đầu|Hạn đến)$/.test(d[0])) ? 'Chưa đọc đủ' : 'Khớp';
const TEM_MAU = ['đỏ', 'xanh da trời', 'xanh lá', 'tím', 'hồng', 'cam', 'vàng'];
const temThu_ = k => k ? 'Thứ ' + (k + 1) : 'Chủ nhật';
const temTron_ = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
function temGan_(a, b) { // khác nhau tối đa một chữ cái
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0;
  while (i < a.length && a[i] === b[i]) i++;
  while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  return Math.max(a.length, b.length) - i - j <= 1;
}
// So chữ đọc được với tem trong app. Mỗi dòng: [tên dòng, 'ok' khớp | 'xem' khác, cần xem lại | 'mat' máy không chắc, so bằng mắt, lời giải thích]
function temSo_(chu, t, mau, tens) {
  const f = (d, k) => Utilities.formatDate(new Date(d), ANH_TZ, k), x = [], co = chu !== null;
  let s = temTron_(chu).replace(/\s+/g, ' ');
  // 1. Thứ in trên tem quyết định màu; không đọc được thứ thì dựa vào màu trong ảnh
  const k = Number(f(t.exp, 'u')) % 7, thu = /\bth\w{0,2} ?[1il|]?0([2-7])\b/.exec(s), cn = /chu ?nhat|\bcn\b/.test(s);
  const doc = thu ? Number(thu[1]) - 1 : cn ? 0 : -1, dung = temThu_(k) + ', màu ' + TEM_MAU[k];
  if (doc >= 0) x.push(doc === k ? ['Màu tem', 'ok', dung] : ['Màu tem', 'xem', 'Tem dán là ' + temThu_(doc) + ' (màu ' + TEM_MAU[doc] + '), đúng phải là ' + dung]);
  else if (mau === k) x.push(['Màu tem', 'ok', dung]);
  else if (mau >= 0) x.push(['Màu tem', 'xem', 'Ảnh giống tem màu ' + TEM_MAU[mau] + ', đúng phải là ' + dung]);
  else x.push(['Màu tem', 'mat', 'Đúng phải là ' + dung]);
  // 2. Ngày, giờ
  const cho = /sau (\d+) tiếng/.exec(t.note), bd = t.start + (cho ? cho[1] * 36e5 : 0), theoGio = /giờ|tiếng/.test(t.hsd.toLowerCase());
  const ngay = [], gio = [];
  s = s.replace(/bat dau su ?dung:?|han su ?dung ?(den)?:?/g, ' ');
  s = s.replace(/\b([012g]?[0-9g]) ?(?:h(?: ?([0-5]\d)(?!\d| ?[.\/\-,] ?\d))?|: ?([0-5]\d)(?!\d))/g, (m, h, p, p2) => { h = Number(h.replace(/g/g, '9')); if (h < 24) gio.push(h * 60 + Number(p || p2 || 0)); return ' '; });
  s = s.replace(/(\d{1,2}) ?[.\/\-,] ?(\d{1,2})(?: ?[.\/\-,] ?(\d{4}|\d{2}))?(?!\d)/g, (m, d, th) => { if (d > 0 && d < 32 && th > 0 && th < 13) ngay.push(('0' + Number(d)).slice(-2) + '/' + ('0' + Number(th)).slice(-2)); return ' '; });
  const nb = [f(bd, 'dd/MM'), f(t.start, 'dd/MM')], ne = f(t.exp, 'dd/MM');
  const gan = d => { const p = d.split('/').map(Number), n = Number(f(t.exp, 'yyyy')); return [n - 1, n, n + 1].some(y => { const c = new Date(y, p[1] - 1, p[0]).getTime(); return c > t.start - 45 * 864e5 && c < t.exp + 45 * 864e5; }); };
  const soNgay = (ten, can, dau) => {
    if (ngay.some(d => can.indexOf(d) >= 0)) return [ten, 'ok', can[0]];
    const kia = dau ? [ne] : nb, la = ngay.filter(d => kia.indexOf(d) < 0 && gan(d));
    if (la.length || ngay.filter(gan).length > 1) return [ten, ngay.filter(gan).length > 1 ? 'xem' : 'mat', 'Đọc được ' + (la.length ? (dau ? la[0] : la[la.length - 1]) : ngay[0]) + ', đúng phải là ' + can[0]];
    return [ten, 'mat', 'Đúng phải là ' + can[0]];
  };
  x.push(soNgay('Ngày bắt đầu', nb, true), soNgay('Hạn đến', [ne], false));
  if (theoGio) {
    const g = d => Number(f(d, 'H')) * 60 + Number(f(d, 'm')), viet = m => ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2);
    const lech = m => Math.min.apply(null, [bd, t.start, t.exp].map(d => { const c = Math.abs(m - g(d)); return Math.min(c, 1440 - c); }));
    const can = f(bd, 'HH:mm') === f(t.exp, 'HH:mm') ? f(bd, 'HH:mm') : f(bd, 'HH:mm') + ' đến ' + f(t.exp, 'HH:mm');
    x.push(!gio.length ? ['Giờ', 'mat', 'Trong app là ' + can] : gio.every(m => lech(m) <= 30) ? ['Giờ', 'ok', 'Tem ghi ' + gio.map(viet).join(', ') + ', app ' + can] : ['Giờ', 'xem', 'Tem ghi ' + gio.map(viet).join(', ') + ', trong app là ' + can]);
  }
  // 3. Tên: nhân viên hay viết tắt nên chỉ báo khác khi đọc ra rõ tên một món khác
  const tach = n => temTron_(n).replace(/\(.*?\)/g, ' ').split(/[^a-z]+/).filter(w => w.length > 2);
  const tu = s.replace(/\b(thuong|lanh|dong)\b/g, ' ').split(/[^a-z]+/).filter(w => w.length > 2 && !/^(th[a-z]?|han|den|bat|dau|dung|s[a-z]{0,4}ng|thy?[a-z]*ng|lan|don)$/.test(w));
  const cua = tach(t.ten), khac = {}, dem = {};
  (tens || []).filter((n, i, l) => l.indexOf(n) === i).forEach(n => tach(n).forEach(w => { dem[w] = (dem[w] || 0) + 1; if (cua.indexOf(w) < 0) khac[w] = n; }));
  const trung = cua.filter(w => tu.some(v => temGan_(v, w))), la = tu.filter(v => !cua.some(w => temGan_(v, w)) && khac[v]);
  const ro = trung.length === cua.length || trung.some(w => (dem[w] || 0) < 3);
  const monKhac = !ro && (tens || []).some(n => { const w = tach(n); return w.length > 1 && w.some(y => cua.indexOf(y) < 0) && w.every(y => tu.some(v => temGan_(v, y))); });
  if (la.length) x.push(['Tên', monKhac ? 'xem' : 'mat', 'Đọc được "' + tu.slice(0, 6).join(' ') + '", đúng phải là ' + t.ten]);
  else if (trung.length && ro) x.push(['Tên', 'ok', t.ten]);
  else x.push(['Tên', 'mat', (tu.length ? 'Đọc được "' + tu.slice(0, 6).join(' ') + '", đ' : 'Đ') + 'úng phải là ' + t.ten]);
  x.push(['Bảo quản', 'mat', 'Phải tick một ô: ' + t.store]);
  return { c: temChung_(x), x: x };
}
