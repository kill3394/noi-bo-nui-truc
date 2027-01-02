// HÀNG HÓA: Xuất điều chuyển, Nhập điều chuyển, Tồn kho (có Hủy). Mọi dữ liệu nằm trong file Google Sheet này.
// Cột được tìm theo TÊN TIÊU ĐỀ: đổi chỗ, thêm cột thoải mái, chỉ đừng đổi tên tiêu đề của các cột app đang dùng.
const GIO = 'Asia/Ho_Chi_Minh', LUI = 31, NGAY_MS = 864e5;
const LOAI = { xuat: 'Xuất ĐC', nhap: 'Nhập ĐC', huy: 'Hủy' }, DIEM = ['VHT', 'DT', 'HTK', 'HG', 'TS', 'YP', 'PH', 'NVC', 'DHT', 'MKT'];
const TRON = { '0,5': 'Tròn 0,5', len: 'Tròn lên', xuong: 'Tròn xuống' };
const TAB = {
  data: ['DATA XUẤT NHẬP HỦY', 1, { ngay: 'NGÀY', loai: 'LOẠI', diem: 'CỬA HÀNG', ma: 'MÃ HÀNG', ten: 'TÊN NVL', dvt: 'ĐVT', sl: 'SỐ LƯỢNG', ghi: 'LÝ DO / GHI CHÚ', nguoi: 'NGƯỜI TẠO', luc: 'GIỜ TẠO', anh: 'ẢNH', id: 'MÃ PHIẾU' }],
  ton: ['TỒN HÀNG', 1, { ngay: 'NGÀY', ma: 'MÃ HÀNG', ten: 'TÊN NVL', dvt: 'ĐVT', dau: 'TỒN ĐẦU', ve: 'NHẬP', nhap: 'NHẬP ĐC', xuat: 'XUẤT ĐC', huy: 'HỦY', kho: 'KHU VỰC KHO', quay: 'KHU VỰC QUẦY BAR', le: 'CÁCH ĐO LẺ', can: 'SỐ LẺ', cuoi: 'TỒN CUỐI', nguoi: 'NGƯỜI KIỂM', luc: 'GIỜ KIỂM', anh: 'ẢNH HỦY', ban: 'SỐ BÁN', lech: 'CHÊNH LỆCH', n1: 'NSX 1', t1: 'TỒN NSX 1', n2: 'NSX 2', t2: 'TỒN NSX 2', kho2: 'KHO (NSX 2)', quay2: 'QUẦY BAR (NSX 2)', can2: 'SỐ LẺ (NSX 2)', ai: 'AI NHẬP' }],
  dm: ['DANH MỤC NVL', 1, { ma: 'MÃ HÀNG', ten: 'TÊN NVL', dvt: 'ĐVT', doi: 'ĐỔI ĐV', vo: 'ĐỊNH LƯỢNG HỘP ĐỰNG', nhom: 'NCC', le: 'CÁCH ĐO LẺ', dl: 'ĐẾM THEO', duoi: 'TÍNH 0 NẾU DƯỚI', tron: 'LÀM TRÒN', canh: 'BÁO LỆCH TỪ', tt: 'THỨ TỰ KIỂM', khoa: 'KHÓA THEO SỐ BÁN', coc: 'CỐC ĐANG BÁN', kv: 'KHU VỰC', tk: 'THỨ TỰ KHO', tq: 'THỨ TỰ QUẦY BAR', tl: 'THỨ TỰ LẺ', an: 'ẨN DÒNG', kt: 'BÁO TỒN SAI' }],
  sale: ['Item Sale', 2, { ngay: 'Ngày', mon: 'Mã món', ten: 'Tên món', nhom: 'Nhóm món', sl: 'Đã bán' }],
  dl: ['ĐỊNH LƯỢNG', 3, { ma: 'CODE', mon: 'MÃ HÀNG', ten: 'TÊN NVL', dvt: 'ĐVT', dl: 'ĐỊNH LƯỢNG', btp: 'BTP', qd: 'QUY ĐỔI BTP', doi: 'ĐỔI ĐƠN VỊ (/)' }],
  dlc: ['ĐỊNH LƯỢNG CŨ', 1, { ma: 'CODE', mon: 'MÃ HÀNG', ten: 'TÊN NVL', dvt: 'ĐVT', dl: 'ĐỊNH LƯỢNG', btp: 'BTP', qd: 'QUY ĐỔI BTP', doi: 'ĐỔI ĐƠN VỊ (/)', den: 'DÙNG ĐẾN NGÀY' }],
  nl: ['NHÓM DÙNG LẪN', 1, { ngay: 'TỪ NGÀY', nhom: 'NHÓM', ma: 'MÃ HÀNG', ten: 'TÊN NVL', hs: 'HỆ SỐ', dung: 'ĐANG DÙNG' }],
  anh: ['ẢNH', 1, { id: 'MÃ ẢNH', luc: 'GIỜ CHỤP', ma: 'MÃ HÀNG', nguoi: 'NGƯỜI CHỤP', link: 'LINK', file: 'MÃ FILE' }],
  xoa: ['PHIẾU ĐÃ XÓA', 1, { ngay: 'NGÀY', loai: 'LOẠI', diem: 'CỬA HÀNG', ma: 'MÃ HÀNG', ten: 'TÊN NVL', dvt: 'ĐVT', sl: 'SỐ LƯỢNG', ghi: 'LÝ DO / GHI CHÚ', nguoi: 'NGƯỜI TẠO', luc: 'GIỜ TẠO', anh: 'ẢNH', id: 'MÃ PHIẾU', nguoix: 'NGƯỜI XÓA', lucx: 'GIỜ XÓA' }]
};
// Số dòng gần nhất được đọc: đủ khoảng 2 tháng trở lên, để file lớn dần app vẫn nhanh
const DOC = { ton: 12000, data: 6000, sale: 8000, anh: 4000 };

// Tồn đầu ngày 01/01/2027 = tồn cuối tab 31 của file NT_Tồn Hàng đang chạy. Mỗi lần mở app thì đọc lại để có số cuối cùng.
// Chỉ đọc khi tab đó còn đúng ngày 31/12/2026 và chỉ tới hết 03/01/2027: đầu tháng file cũ được dùng lại cho tháng mới, số đã lấy không được bị đè.
const MOC = '2026-12-31', MOC_FILE = '__TON_CU__', MOC_HET = '2027-01-03', MOC_TEN = 'File tồn cũ';
// File cũ ghi thẳng số cân của hai loại sốt này, chưa chia ra shot. Người dùng chốt 02/01/2027: cacao 70 ml, caro 30 g một shot
const MOC_DOI = { BT01020067: 70, BT01030064: 30 };
const ngayP3_ = t => { const v = t.getRange('P3').getValue(); return !!(v && v.getTime) && Utilities.formatDate(v, t.getParent().getSpreadsheetTimeZone(), 'yyyy-MM-dd') === MOC; };
// Bảng HSD TRÀ/ BÁNH bên phải tab 31 (AE mã, AH tồn, AI ngày): ngày ghi ở đó là ngày SX. Trả { mã: [[ngày, tồn], ...] }
function loMoc_(t) {
  const m = {}, gio = t.getParent().getSpreadsheetTimeZone();
  if (sach_(t.getRange(4, 35).getValue()).indexOf('HSD') < 0) return m;
  t.getRange(5, 31, Math.max(1, t.getLastRow() - 4), 5).getValues().forEach(r => { const ma = String(r[0]).trim(); if (ma && r[4] && r[4].getTime) (m[ma] = m[ma] || []).push([Utilities.formatDate(r[4], gio, 'yyyy-MM-dd'), r[3]]); });
  return m;
}
// Tối đa 2 NSX còn hàng, cũ trước; dư hơn 2 thì dồn số vào NSX thứ hai. Ngày sau 31/12 không thể là ngày SX nên hiểu là hạn dùng
function nsxMoc_(x, ds, ton) {
  const L = luat_(x), g = {}; if (!L || !ds || !(ton > 0)) return [];
  ds.forEach(q => { const n = q[0] > MOC ? lui_(q[0], L) : q[0], sl = coSo_(q[1]) ? q[1] : ds.length === 1 ? ton : 0; if (sl > 0) g[n] = r2_((g[n] || 0) + sl); });
  const h = Object.keys(g).sort().map(n => [n, g[n]]);
  while (h.length > 2) { const q = h.pop(); h[1][1] = r2_(h[1][1] + q[1]); }
  return h;
}
function layMoc_() {
  if (homNay_() > MOC_HET) return;
  const c = CacheService.getScriptCache(); if (c.get('moc')) return;
  const t = SpreadsheetApp.openById(MOC_FILE).getSheetByName(String(Number(MOC.slice(8)))); if (!t || !ngayP3_(t)) return;
  let doi = false;
  const m = {}, v = t.getRange(5, 3, Math.max(1, t.getLastRow() - 4), 11).getValues(); let kiem = 0;
  v.forEach(r => { const ma = String(r[0]).trim(); if (!ma) return; if (coSo_(r[10])) m[ma] = r2_((m[ma] || 0) + r[10] / (MOC_DOI[ma] || 1)); if (r[6] !== '' || r[7] !== '' || r[8] !== '') kiem++; });
  const lo = loMoc_(t), p = PropertiesService.getScriptProperties(), cu = Number(p.getProperty('MOC_KIEM')) || 0;
  if (!kiem || kiem < cu * 0.8) { console.warn('Tab 31 có vẻ đã bị xoá số, giữ số đã lấy: ' + kiem + '/' + cu); return; }
  khoaMay_(() => {
    const dm = dm_(), ton = bang_('ton', DOC.ton), co = {}, sua = [], luc = new Date(); let n = ton.cuoi + 1;
    ton.ds.forEach(r => { if (khoaN_(r.ngay) === MOC) co[String(r.ma).trim()] = r; });
    dm.ds.forEach(x => { if (m[x.ma] === undefined) return; const r = co[x.ma], h = nsxMoc_(x, lo[x.ma], m[x.ma]); if (r && r.cuoi === m[x.ma] && [0, 1].every(i => khoaN_(r['n' + (i + 1)]) === (h[i] ? h[i][0] : '') && so_(r['t' + (i + 1)]) === (h[i] ? h[i][1] : 0))) return; const o = i => h[i] ? [ngay_(h[i][0]), h[i][1]] : ['', '']; sua.push({ _r: r ? r._r : n++, ngay: ngay_(MOC), ma: x.ma, ten: x.ten, dvt: x.dvt, le: x.le, cuoi: m[x.ma], nguoi: MOC_TEN, luc, n1: o(0)[0], t1: o(0)[1], n2: o(1)[0], t2: o(1)[1] }); });
    ['ngay ma ten dvt', 'le', 'cuoi nguoi luc', 'n1 t1 n2 t2'].forEach(k => ghi_(ton, sua, k.split(' ')));
    p.setProperty('MOC_KIEM', String(Math.max(cu, kiem))); doi = sua.length > 0;
  });
  c.put('moc', '1', 45);
  return doi;
}

// CHẠY MỘT LẦN trong trình soạn thảo: cấp quyền, thêm các cột và tab còn thiếu. Chạy lại không làm mất dữ liệu.
// Tab HỦY FAST: cột giống sheet Hủy FAST của file tồn cũ, mỗi NVL có hủy trong ngày ở ô B4 một dòng. Toàn công thức đọc DATA XUẤT NHẬP HỦY
// nên thêm, xóa phiếu hủy là bảng tự đổi. Có phiếu hủy mới thì B4 về ngày của phiếu đó; muốn xem ngày khác thì sửa B4.
const FAST = 'HỦY FAST';
function taoFast_(ss) {
  if (ss.getSheetByName(FAST)) return;
  const b = bang_('data', 1), cot = k => "'" + TAB.data[0] + "'!$" + String.fromCharCode(65 + b.c[k]) + '$1:$' + String.fromCharCode(65 + b.c[k]);
  const s = ss.insertSheet(FAST, ss.getNumSheets()), coDong = v => '=ARRAYFORMULA(IF(C3:C="";"";' + v + '))';
  if (s.getMaxColumns() < 29) s.insertColumnsAfter(s.getMaxColumns(), 29 - s.getMaxColumns());
  s.getRange(1, 1, 3, 2).setNumberFormat('@').setValues([['MÃ KHO', 'HNI.NTC'], ['Tk nợ', '63221'], ['Tk có', '1522']]);
  s.getRange(4, 1, 1, 2).setValues([['NGÀY', ngay_(homNay_())]]); s.getRange(4, 2).setNumberFormat('dd/mm/yyyy').setBackground('#fff2cc');
  s.getRange(2, 3, 1, 25).setValues([['Mã hàng', 'TÊN NVL', 'Đvt', 'Mã kho', 'Mã lô', '', '', '', '', '', '', 'Giá bán', 'Tiền bán', 'Giá đích danh', 'Giá', 'Tiền', 'Tk nợ', 'Tk có', 'Vụ việc', 'Bộ phận', 'Lsx', 'Sản phẩm', 'Hợp đồng', 'Phí', 'Khế ước']]).setFontWeight('bold').setBackground('#6b7280').setFontColor('#ffffff');
  const loc = cot('loai') + '="' + LOAI.huy + '";' + cot('ngay') + '=$B$4', tim = k => coDong('XLOOKUP(C3:C;' + cot('ma') + ';' + cot(k) + ';"";0;-1)');
  const ct = {
    M2: '=DAY(B4)', C3: '=IFNA(UNIQUE(FILTER(' + cot('ma') + ';' + loc + '));"")', D3: tim('ten'), E3: tim('dvt'), F3: coDong('$B$1'), M3: coDong('SUBSTITUTE(AC3:AC;",";".")'),
    P3: coDong('0'), Q3: coDong('0'), R3: coDong('0'), S3: coDong('$B$2'),
    AC3: '=MAP(C3:C;LAMBDA(c;IF(c="";"";ROUND(SUMIFS(' + [cot('sl'), cot('ma'), 'c', cot('loai'), '"' + LOAI.huy + '"', cot('ngay'), '$B$4'].join(';') + ');3))))'
  };
  Object.keys(ct).forEach(o => s.getRange(o).setFormula(ct[o]));
  s.setFrozenRows(2); s.setColumnWidth(4, 211);
}
// Mục Hủy FAST trong app: cùng cách gom với tab HỦY FAST (theo ngày, cộng dồn từng NVL); mã kho, tk nợ lấy ở ô B1, B2 của tab đó
function huyFast(ngay) {
  if (!/^\d{4}-\d\d-\d\d$/.test(String(ngay))) throw new Error('Ngày không hợp lệ');
  const m = {}, s = SpreadsheetApp.getActive().getSheetByName(FAST), v = s ? s.getRange(1, 2, 2, 1).getValues() : [['HNI.NTC'], ['63221']];
  bang_('data').ds.forEach(r => {
    if (r.loai !== LOAI.huy || khoaN_(r.ngay) !== ngay) return;
    const ma = String(r.ma).trim(), q = m[ma] = m[ma] || { ma, sl: 0 }; q.ten = String(r.ten); q.dvt = String(r.dvt); q.sl += so_(r.sl) || 0;
  });
  return { ngay, kho: String(v[0][0]).trim(), no: String(v[1][0]).trim(), ds: Object.keys(m).map(k => Object.assign(m[k], { sl: r3_(m[k].sl) })) };
}
function caiDat() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSpreadsheetTimeZone() !== GIO) ss.setSpreadsheetTimeZone(GIO);
  ['anh', 'xoa', 'dlc', 'nl'].forEach(k => { if (!ss.getSheetByName(TAB[k][0])) { const s = ss.insertSheet(TAB[k][0], ss.getNumSheets()), h = Object.values(TAB[k][2]); s.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold').setBackground('#6b7280').setFontColor('#ffffff'); s.setFrozenRows(1); } });
  taoFast_(ss);
  ['ton', 'dm'].forEach(k => {
    const s = ss.getSheetByName(TAB[k][0]), n = s.getLastColumn(), co = s.getRange(1, 1, 1, n).getValues()[0].map(sach_), thieu = Object.values(TAB[k][2]).filter(t => co.indexOf(sach_(t)) < 0);
    if (!thieu.length) return;
    if (s.getMaxColumns() < n + thieu.length) s.insertColumnsAfter(s.getMaxColumns(), n + thieu.length - s.getMaxColumns());
    s.getRange(1, 1).copyTo(s.getRange(1, n + 1, 1, thieu.length), { formatOnly: true });
    s.getRange(1, n + 1, 1, thieu.length).setValues([thieu]);
    const c = co.indexOf('KHU VỰC'), m = s.getLastRow() - 1; // khu vực lưu từ trước khi có Lẻ: khi đó cột Lẻ luôn hiện, nên thêm Lẻ vào
    if (k === 'dm' && c >= 0 && thieu.indexOf('THỨ TỰ LẺ') >= 0 && m > 0) { const r = s.getRange(2, c + 1, m, 1), v = r.getValues(); if (v.some(x => x[0] !== '')) r.setValues(v.map(x => [x[0] === '' ? '' : ghiKv_(docKv_(x[0]) + 'l')])); }
  });
  const t = bang_('ton', 1), r = s => t.s.getRange(2, t.c[s] + 1, t.s.getMaxRows() - 1, 1);
  ['n1', 'n2'].forEach(k => r(k).setNumberFormat('dd/mm/yyyy')); ['t1', 't2', 'kho2', 'quay2', 'can2', 'ban', 'lech'].forEach(k => r(k).setNumberFormat('#,##0.###'));
  const cu = bang_('dlc', 1); cu.s.getRange(2, cu.c.den + 1, cu.s.getMaxRows() - 1, 1).setNumberFormat('dd/mm/yyyy');
  const nl = bang_('nl', 1); nl.s.getRange(2, nl.c.ngay + 1, nl.s.getMaxRows() - 1, 1).setNumberFormat('dd/mm/yyyy');
  const d = bang_('dm');
  if (!d.ds.some(x => x.tt !== '')) { // thứ tự NVL kiểm hằng ngày, lấy theo file tồn đang dùng
    const v = d.ds.map(x => { const i = KIEM.split(' ').indexOf(String(x.ma).trim()); return [i < 0 ? '' : i + 1]; });
    d.s.getRange(d.dau, d.c.tt + 1, v.length, 1).setValues(v);
  }
  thuMuc_(); buNhin_(''); layMoc_();
  const ngay = homNay_();
  console.log('Xong. ' + tai().ton.ds.length + ' NVL kiểm hằng ngày, ngày làm việc ' + ngay);
}
const KIEM = '__KIEM__';

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index').setTitle('Hàng hóa').addMetaTag('viewport', 'width=device-width, initial-scale=1').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// ---------- Đọc, ghi Sheet ----------
const sach_ = v => String(v == null ? '' : v).normalize('NFC').replace(/\s+/g, ' ').trim().toUpperCase();
// Đọc một tab: { s, c: {khoá: số cột từ 0}, ds: [{khoá: giá trị, _r: số dòng}], dau: dòng đầu dữ liệu }. gan: chỉ đọc bấy nhiêu dòng cuối
function bang_(k, gan) {
  const [ten, dongT, cot] = TAB[k], s = SpreadsheetApp.getActive().getSheetByName(ten);
  if (!s) throw new Error('Không thấy tab "' + ten + '" trong file');
  // Tab vừa phải thì đọc cả tab một lần: mỗi lần gọi Sheet tốn cỡ phần ba giây, đọc thêm vài nghìn ô thì không đáng kể
  const dong = s.getLastRow(), ca = dong <= 4000 ? s.getRange(dongT, 1, Math.max(1, dong - dongT + 1), s.getLastColumn()).getValues() : null;
  const h = (ca ? ca[0] : s.getRange(dongT, 1, 1, s.getLastColumn()).getValues()[0]).map(sach_), c = {};
  for (const i in cot) { c[i] = h.indexOf(sach_(cot[i])); if (c[i] < 0 && i !== 'kt' && i !== 'ai') throw new Error('Tab "' + ten + '" thiếu cột "' + cot[i] + '"'); }
  const chinh = c.ma === undefined ? c.mon === undefined ? 1 : c.mon + 1 : c.ma + 1;
  let cuoi; if (ca) { let i = ca.length - 1; while (i > 0 && ca[i][chinh - 1] === '') i--; cuoi = dongT + i; } else cuoi = cuoiThat_(s, chinh, dongT);
  const dau = gan ? Math.max(dongT + 1, cuoi - gan + 1) : dongT + 1, rong = Math.max(...Object.values(c)) + 1;
  const v = cuoi < dau ? [] : ca ? ca.slice(dau - dongT, cuoi - dongT + 1) : s.getRange(dau, 1, cuoi - dau + 1, rong).getValues();
  return { s, c, dau, cuoi, ds: v.map((r, i) => { const o = { _r: dau + i }; for (const x in c) o[x] = r[c[x]]; return o; }) };
}
// Dòng cuối có dữ liệu ở cột chính (các tab có danh sách chọn hoặc định dạng kẻ sẵn tới dòng 1000)
function cuoiThat_(s, cot, dongT) {
  const n = s.getLastRow(); if (n <= dongT) return dongT;
  let r = n; const b = 500;
  while (r > dongT) { const d = Math.max(dongT + 1, r - b + 1), v = s.getRange(d, cot, r - d + 1, 1).getValues(); for (let i = v.length - 1; i >= 0; i--) if (v[i][0] !== '') return d + i; r = d - 1; }
  return dongT;
}
// Ghi các dòng (có _r), chỉ những cột trong khoa; các cột người dùng tự thêm không bị đụng tới
function ghi_(b, ds, khoa) {
  if (!ds.length) return;
  const ck = khoa.filter(k => b.c[k] >= 0).map(k => [b.c[k], k]).sort((x, y) => x[0] - y[0]), nc = [], nr = [], d = ds.slice().sort((x, y) => x._r - y._r);
  ck.forEach(x => { const g = nc[nc.length - 1]; if (g && g[g.length - 1][0] + 1 === x[0]) g.push(x); else nc.push([x]); });
  d.forEach(x => { const g = nr[nr.length - 1]; if (g && g[g.length - 1]._r + 1 === x._r) g.push(x); else nr.push([x]); });
  const can = d[d.length - 1]._r; if (can > b.s.getMaxRows()) b.s.insertRowsAfter(b.s.getMaxRows(), Math.max(500, can - b.s.getMaxRows()));
  nr.forEach(g => nc.forEach(q => b.s.getRange(g[0]._r, q[0][0] + 1, g.length, q.length).setValues(g.map(x => q.map(y => x[y[1]] == null ? '' : x[y[1]])))));
}
const chu_ = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').replace(/^[=+\-@'\s]+/, '').trim().slice(0, n);
const r3_ = n => Math.round(n * 1000) / 1000, r2_ = n => Math.round(n * 100) / 100, so_ = v => typeof v === 'number' && isFinite(v) ? v : 0, coSo_ = v => typeof v === 'number' && isFinite(v);
// Ngày trong Sheet (Việt Nam UTC+7, không đổi giờ mùa) <-> yyyy-MM-dd
const khoaN_ = v => { if (v && v.getTime) return new Date(v.getTime() + 7 * 36e5).toISOString().slice(0, 10); const m = String(v).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0') : ''; };
const ngay_ = k => new Date(k + 'T00:00:00+07:00'), lui_ = (k, n) => new Date(Date.parse(k) - n * NGAY_MS).toISOString().slice(0, 10);
const homNay_ = () => khoaN_(new Date(Date.now() - 2 * 36e5)); // ca tối kéo tới 2h sáng vẫn tính ngày hôm trước
function hopNgay_(v) {
  const nay = homNay_(), k = String(v || nay);
  if (!/^\d{4}-\d\d-\d\d$/.test(k) || isNaN(Date.parse(k)) || k > nay || k < lui_(nay, LUI)) throw new Error('Ngày không hợp lệ');
  return k;
}
function khoaMay_(f) { const l = LockService.getScriptLock(); l.waitLock(25000); try { return f(); } finally { SpreadsheetApp.flush(); l.releaseLock(); } }

// ---------- Danh mục, cách tính ----------
function dm_() {
  const b = bang_('dm'), co = {};
  const ds = b.ds.filter(x => { x.ma = String(x.ma).trim(); return x.ma && !co[x.ma] && (co[x.ma] = 1); });
  ds.forEach(x => {
    x.ten = String(x.ten).trim(); x.dvt = String(x.dvt).trim(); x.nhom = String(x.nhom).trim(); x.le = String(x.le).trim() || 'Đếm'; x.doi = so_(x.doi) > 0 ? x.doi : 1; x.vo = so_(x.vo); x.duoi = so_(x.duoi); x.canh = so_(x.canh); x.dl = String(x.dl).trim();
    x.tron = Object.keys(TRON).find(k => sach_(TRON[k]) === sach_(x.tron)) || '';
    x.kv = docKv_(x.kv); x.an = sach_(x.an) !== ''; x.kt = x.kt != null && sach_(x.kt) !== ''; x.ks = docKhoa_(x.khoa); x.cs = (String(x.coc).match(/Bán từ \d\d\/\d\d\/\d{4}/g) || []).map(t => khoaN_(t.slice(-10))).sort();
  });
  b.ds = ds; b.m = co; ds.forEach(x => { co[x.ma] = x; });
  return b;
}
// Cột KHU VỰC: 1 đến 3 trong "Kho, Quầy bar, Lẻ". Để trống là cả ba. Trong app: k, q, l ghép lại, ví dụ kq
// THỨ TỰ KHO, QUẦY BAR, LẺ: thứ tự riêng khi lọc khu vực đó; để trống thì theo THỨ TỰ KIỂM
const KV = { k: ['Kho', 'KHO'], q: ['Quầy bar', 'QUẦY'], l: ['Lẻ', 'LẺ'] }, KV3 = Object.keys(KV), ghiKv_ = v => KV3.filter(k => v.indexOf(k) >= 0).map(k => KV[k][0]).join(', '), docKv_ = v => { const s = sach_(v); return KV3.filter(k => s.indexOf(KV[k][1]) >= 0).join('') || 'kql'; };
// Cột KHÓA THEO SỐ BÁN ghi cả lịch sử: "Khóa từ 31/12/2026; Mở từ 05/01/2027"
const docKhoa_ = v => (String(v).match(/(Khóa|Mở) từ \d\d\/\d\d\/\d{4}/g) || []).map(t => ({ khoa: t[0] === 'K', ngay: khoaN_(t.slice(-10)) })).sort((a, b) => a.ngay < b.ngay ? -1 : 1);
const khoaO_ = (x, ngay) => { let k = false; x.ks.forEach(y => { if (y.ngay <= ngay) k = y.khoa; }); return k; };
// Phải giống luat, tinhLe trong Index.html
const luat_ = x => x.nhom === 'XƯỞNG NƯỚC' && /^trà /i.test(x.ten) ? 6 : x.nhom === 'ĐƠN BÁNH' ? 3 : 0;
// Các loại cốc: từ 22h30 của ngày kiểm, khi đã có số bán mà Lệch âm thì bắt buộc có phiếu Hủy (kèm ảnh)
const laCoc_ = x => /(^|[\s_:])(cốc|ly) /i.test(x.ten) && /\d ?oz/i.test(x.ten) && !/^(nắp|tem|thùng|khay|hộp|\()/i.test(x.ten);
const coOz_ = x => laCoc_(x) ? /(\d+(?:[.,]\d+)?) ?oz/i.exec(x.ten)[1].replace(',', '.') + 'oz' : '';
// Hôm dùng lẫn, số bán từng cốc là ước tính nên xét thêm tổng Lệch của cả hai cốc
const canHuy_ = (x, dn, n, hai) => { const y = dn[x.ma]; return n > MOC && laCoc_(x) && !y.khoa && y.lech != null && y.lech < 0 && !(y.p.huy > 0) && new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 16) >= n + 'T22:30' && (!hai || hai.every(m => dn[m].lech != null) && hai.reduce((t, m) => t + dn[m].lech, 0) < 0); };
function tinhLe_(x, n) {
  let c = x.le === 'Đếm' ? n : Math.max(0, n - x.vo); if (c < x.duoi) c = 0;
  const q = r2_(c / x.doi); return x.tron === '0,5' ? Math.round(q * 2) / 2 : x.tron === 'len' ? Math.ceil(q) : x.tron === 'xuong' ? Math.floor(q) : q;
}
const lo_ = (x, r, s) => { const v = ['kho', 'quay', 'can'].map(k => r[k + s]); return v.every(t => !coSo_(t)) ? null : r2_(so_(v[0]) + so_(v[1]) + (coSo_(v[2]) ? tinhLe_(x, v[2]) : 0)); };

// ---------- Số bán ----------
// Số bán NVL mỗi ngày = tổng theo CODE của (ĐỊNH LƯỢNG + BTP x QUY ĐỔI BTP) / ĐỔI ĐƠN VỊ x số món đã bán ở Item Sale
// Hôm dùng lẫn 2 cốc cùng cỡ. Cốc nào kiểm tồn cuối = 0 thì số bán = số đã dùng hết của cốc đó (ha, hb; null nếu chưa hết), phần còn lại là của cốc kia.
// Chưa cốc nào hết, hoặc hết cả hai: chia số bán theo tỷ lệ số cốc có trong ngày (tồn đầu + nhập + nhập ĐC − xuất ĐC), cốc có nhiều hơn nhận nhiều hơn. Phải giống chiaCoc trong Index.html
function chiaCoc_(t, a, b, ha, hb) {
  if ((ha == null) !== (hb == null)) { const d = r2_(Math.min(t, Math.max(0, ha == null ? hb : ha))); return ha == null ? [r2_(t - d), d] : [d, r2_(t - d)]; }
  a = Math.max(0, a || 0); b = Math.max(0, b || 0); if (!(a + b)) a = b = 1;
  const l = Math.min(t, Math.ceil(r3_(t * Math.max(a, b) / (a + b)))); return a >= b ? [l, r2_(t - l)] : [r2_(t - l), l];
}
// Cốc cùng cỡ dùng xoay tua: định lượng của cả cỡ tính cho cốc đang chọn ở cột CỐC ĐANG BÁN, cốc không chọn thì không có số bán. Chưa chọn thì theo đúng ĐỊNH LƯỢNG
// Tab ĐỊNH LƯỢNG là công thức đang dùng. Công thức đã thay nằm ở tab ĐỊNH LƯỢNG CŨ kèm ngày cuối còn dùng, nên số bán các ngày trước không đổi
const luongMon_ = r => Number(((so_(r.dl) + so_(r.btp) * so_(r.qd)) / (so_(r.doi) || 1)).toPrecision(10));
function dinhLuong_() {
  const cache = CacheService.getScriptCache(), c = cache.get('dinhluong2'); if (c) return JSON.parse(c);
  const nay = {}, cu = {};
  bang_('dl').ds.forEach(r => { const ma = String(r.ma).trim(), mon = String(r.mon).trim(); if (ma && mon) (nay[ma] = nay[ma] || []).push([mon, luongMon_(r)]); });
  if (SpreadsheetApp.getActive().getSheetByName(TAB.dlc[0])) bang_('dlc').ds.forEach(r => { const ma = String(r.ma).trim(), mon = String(r.mon).trim(), d = khoaN_(r.den); if (!ma || !d) return; const q = cu[ma] = cu[ma] || {}; q[d] = q[d] || []; if (mon) q[d].push([mon, luongMon_(r)]); });
  const kq = { nay, cu }, j = JSON.stringify(kq); if (j.length < 95000) cache.put('dinhluong2', j, 600);
  return kq;
}
// Nhóm NVL dùng lẫn do Bù nhìn tự thêm, tab NHÓM DÙNG LẪN. Mỗi lần sửa ghi trọn danh sách của nhóm kèm ngày bắt đầu, nên các ngày trước tính theo nhóm cũ. MÃ HÀNG là "-" nghĩa là nhóm thôi dùng từ ngày đó
// Trả { nhóm: {ngày: [{ ma, hs, dung }]} }. hs: 1 ĐVT của NVL bằng hs ĐVT của NVL đầu nhóm
function nhomLan_() {
  const cache = CacheService.getScriptCache(), c = cache.get('nhomlan'); if (c) return JSON.parse(c);
  const kq = {}; if (SpreadsheetApp.getActive().getSheetByName(TAB.nl[0])) bang_('nl').ds.forEach(r => { const k = String(r.nhom).trim(), d = khoaN_(r.ngay), ma = String(r.ma).trim(); if (!k || !d || !ma) return; const q = kq[k] = kq[k] || {}; q[d] = q[d] || []; if (ma !== '-') q[d].push({ ma, hs: so_(r.hs) > 0 ? r.hs : 1, dung: sach_(r.dung) !== '' }); });
  const j = JSON.stringify(kq); if (j.length < 95000) cache.put('nhomlan', j, 600);
  return kq;
}
// Các nhóm có hiệu lực trong ngày n: [{ ten, tu, ds }]
const nhomNgay_ = (nl, n) => Object.keys(nl).map(ten => { const tu = Object.keys(nl[ten]).filter(d => d <= n).sort().pop(); return { ten, tu, ds: tu ? nl[ten][tu] : [] }; }).filter(k => k.ds.length);
// Chia tổng t (theo ĐVT của NVL đầu nhóm) cho các NVL đang dùng: NVL kiểm tồn cuối = 0 thì số bán = số đã dùng (h), còn lại chia theo tồn (a). Phải giống chiaN trong Index.html
function chiaN_(t, a, h) {
  const mo = h.map(v => v == null); if (!mo.some(Boolean)) mo.fill(true);
  let con = t; const kq = a.map((v, i) => { if (mo[i]) return 0; const d = Math.min(con, Math.max(0, h[i])); con -= d; return d; });
  const w = a.map((v, i) => mo[i] ? Math.max(0, v || 0) : 0); let s = w.reduce((p, q) => p + q, 0); if (!s) { mo.forEach((m, i) => { w[i] = m ? 1 : 0; }); s = w.reduce((p, q) => p + q, 0); }
  return kq.map((v, i) => mo[i] ? con * w[i] / s : v);
}
function ban_(dm) {
  const dl = dinhLuong_(), ra = {}, mon = {}, tenM = {}, kho = {}, moc = [...new Set(Object.values(dl.cu).flatMap(q => Object.keys(q)))].sort();
  // Công thức của ngày n: { ct: {món: [[NVL, lượng]]}, co: NVL có định lượng, co2, nh: cốc theo cỡ }
  const ky = n => {
    const d = moc.find(k => k >= n) || ''; if (kho[d]) return kho[d];
    const ct = {}, co = {}, co2 = {}, nh = {};
    new Set([...Object.keys(dl.nay), ...Object.keys(dl.cu)]).forEach(ma => { const k = d && dl.cu[ma] && Object.keys(dl.cu[ma]).filter(q => q >= d).sort()[0]; ((k ? dl.cu[ma][k] : dl.nay[ma]) || []).forEach(q => { co[ma] = 1; (ct[q[0]] = ct[q[0]] || []).push([ma, q[1]]); }); });
    dm.ds.forEach(x => { const s = coOz_(x); if (s) { co2[x.ma] = s; (nh[s] = nh[s] || []).push(x); } });
    Object.keys(nh).forEach(s => { if (!nh[s].some(x => co[x.ma])) { nh[s].forEach(x => { delete co2[x.ma]; }); delete nh[s]; } }); // cỡ không món nào dùng thì không có gì để chọn
    return kho[d] = { ct, co, co2, nh };
  };
  const chon = (s, n) => { let c = [], d = ''; ky(n).nh[s].forEach(x => x.cs.forEach(k => { if (k > n || k < d) return; if (k > d) { c = []; d = k; } if (c.length < 2) c.push(x.ma); })); return c; }; // hai cốc cùng một ngày chọn là hôm dùng lẫn
  bang_('sale', DOC.sale).ds.forEach(r => { const n = khoaN_(r.ngay); if (!n) return; const d = mon[n] = mon[n] || {}, m = String(r.mon).trim(); d[m] = (d[m] || 0) + so_(r.sl); tenM[m] = String(r.ten); });
  const nl = nhomLan_(), nhomN = {}, nhom = n => nhomN[n] = nhomN[n] || nhomNgay_(nl, n).map(k => ({ ...k, ds: k.ds.filter(y => dm.m[y.ma] && !coOz_(dm.m[y.ma])) })).filter(k => k.ds.some(y => y.dung));
  Object.keys(mon).forEach(n => { const d = ra[n] = {}, { ct, co2 } = ky(n), tv = {}; nhom(n).forEach(k => k.ds.forEach(y => { tv[y.ma] = { k: '#@' + k.ten, hs: y.hs }; })); Object.keys(mon[n]).forEach(m => { const gl = {}; (ct[m] || []).forEach(q => {
    // NVL trong nhóm dùng lẫn: nhiều NVL cùng ghi định lượng cho một món thì lấy mức cao nhất, không cộng, vì mỗi phần chỉ dùng một loại
    const v = tv[q[0]]; if (v) { const z = gl[v.k] = gl[v.k] || {}; z[q[0]] = (z[q[0]] || 0) + q[1] * v.hs; return; }
    const s = co2[q[0]], c = s ? chon(s, n) : [], k = c.length > 1 ? '#' + s : c[0] || q[0]; d[k] = (d[k] || 0) + q[1] * mon[n][m]; }); Object.keys(gl).forEach(k => { d[k] = (d[k] || 0) + Math.max(...Object.values(gl[k])) * mon[n][m]; }); }); });
  // Chưa có báo cáo của ngày đó, hoặc NVL không có định lượng: null (không so lệch)
  const f = (ma, n) => { if (!ra[n]) return null; const { co, co2 } = ky(n), c = co2[ma] ? chon(co2[ma], n) : []; return (c.length ? c[0] === ma : co[ma]) ? r2_(ra[n][ma] || 0) : null; };
  f.coc = n => { const { co, nh } = ky(n); return Object.keys(nh).sort((a, b) => parseFloat(a) - parseFloat(b)).map(s => { const c = chon(s, n), dc = x => c.length ? c.indexOf(x.ma) >= 0 : !!co[x.ma]; return { co: s, tong: c.length > 1 && ra[n] ? r2_(ra[n]['#' + s] || 0) : null, ds: nh[s].filter(x => so_(x.tt) > 0 || dc(x)).map(x => ({ ma: x.ma, ten: x.ten, chon: dc(x) })) }; }); };
  f.hai = (ma, n) => { const co2 = ky(n).co2, c = co2[ma] ? chon(co2[ma], n) : []; return c.length > 1 && c.indexOf(ma) >= 0 ? c : null; };
  // Số bán đã chia của các cỡ dùng lẫn trong ngày n; co3(ma): số cốc có để bán trong ngày, het(ma): số đã dùng nếu tồn cuối kiểm được là 0
  f.lan = (n, co3, het) => { const kq = {}; Object.keys(ky(n).nh).forEach(s => { const c = chon(s, n); if (c.length < 2) return; const v = ra[n] ? chiaCoc_(r2_(ra[n]['#' + s] || 0), co3(c[0]), co3(c[1]), het(c[0]), het(c[1])) : [null, null]; kq[c[0]] = v[0]; kq[c[1]] = v[1]; });
    nhom(n).forEach(k => { const c = k.ds.filter(y => y.dung), tong = f.tongN(k, n); k.ds.forEach(y => { kq[y.ma] = null; }); if (tong == null) return; chiaN_(tong, c.map(y => co3(y.ma) * y.hs), c.map(y => { const v = het(y.ma); return v == null ? null : v * y.hs; })).forEach((v, i) => { kq[c[i].ma] = r2_(v / c[i].hs); }); });
    return kq; };
  f.tongN = (k, n) => ra[n] && k.ds.some(y => ky(n).co[y.ma]) ? Number((ra[n]['#@' + k.ten] || 0).toPrecision(10)) : null;
  f.nhom = n => nhom(n).map(k => ({ ten: k.ten, tu: k.tu, tong: f.tongN(k, n), co: k.ds.some(y => ky(n).co[y.ma]), ds: k.ds.map(y => ({ ma: y.ma, ten: dm.m[y.ma].ten, hs: y.hs, chon: y.dung })) }));
  // Cho Đặt hàng: số món bán từng ngày, và định lượng từng món theo cốc, nhóm dùng lẫn đang chọn ở ngày n (dùng nhiều loại thì chia đều)
  f.mon = mon; f.ten = tenM;
  f.dl = n => { const { ct, co2 } = ky(n), tv = {}, kq = {}; nhom(n).forEach(k => k.ds.forEach(y => { tv[y.ma] = { k, hs: y.hs }; }));
    Object.keys(ct).forEach(m => { const o = {}, gl = {}, nh = {}; ct[m].forEach(q => {
      const v = tv[q[0]]; if (v) { const z = gl[v.k.ten] = gl[v.k.ten] || {}; nh[v.k.ten] = v.k; z[q[0]] = (z[q[0]] || 0) + q[1] * v.hs; return; }
      const s = co2[q[0]], c = s ? chon(s, n) : [], l = c.length ? c : [q[0]]; l.forEach(a => { o[a] = (o[a] || 0) + q[1] / l.length; }); });
      Object.keys(gl).forEach(k => { const l = nh[k].ds.filter(y => y.dung), v = Math.max(...Object.values(gl[k])); l.forEach(y => { o[y.ma] = (o[y.ma] || 0) + v / l.length / y.hs; }); });
      kq[m] = o; });
    return kq; };
  return f;
}

// ---------- Tồn kho ----------
// Tính nối từng ngày cho mọi NVL: tồn đầu = tồn cuối ngày trước. Ngày không kiểm thì tồn cuối tạm lấy theo sổ sách.
// Trả { ton, dong: {ngày: {mã: kết quả}} } cho các ngày từ `tu` đến `den`
function chuoi_(dm, ton, data, tu, den) {
  const T = {}, P = {}, ban = dm.ban = ban_(dm); let dau = den;
  ton.ds.forEach(r => { r.ma = String(r.ma).trim(); r.n = khoaN_(r.ngay); if (!r.n || !r.ma) return; (T[r.n] = T[r.n] || {})[r.ma] = r; if (r.n < dau) dau = r.n; });
  data.ds.forEach(r => { const n = khoaN_(r.ngay), l = Object.keys(LOAI).find(k => LOAI[k] === r.loai), ma = String(r.ma).trim(); if (!n || !l) return; const q = (P[n] = P[n] || {}), x = q[ma] = q[ma] || { xuat: 0, nhap: 0, huy: 0, anh: [] }; x[l] = r3_(x[l] + so_(r.sl)); if (l === 'huy' && r.anh) x.anh.push(String(r.anh)); if (n < dau) dau = n; });
  const st = {}, dong = {};
  dm.ds.forEach(x => { st[x.ma] = { dau: null, lo: [] }; });
  for (let n = dau; n <= den; n = lui_(n, -1)) {
    const lay = n >= tu ? dong[n] = {} : null, Tn = T[n] || {}, Pn = P[n] || {}, coC = m => { const p = Pn[m] || {}; return (st[m].dau || 0) + (Tn[m] ? so_(Tn[m].ve) : 0) + (p.nhap || 0) - (p.xuat || 0); }, lan = ban.lan(n, coC, m => { const r = Tn[m], x = dm.m[m]; if (!r || khoaO_(x, n)) return null; const l = lo_(x, r, ''); return l != null && (coSo_(r.cuoi) && !r.moi ? r.cuoi : l) === 0 ? coC(m) - ((Pn[m] || {}).huy || 0) : null; });
    dm.ds.forEach(x => {
      const s = st[x.ma], r = Tn[x.ma], p = Pn[x.ma] || { xuat: 0, nhap: 0, huy: 0, anh: [] }, khoa = khoaO_(x, n), b = x.ma in lan ? lan[x.ma] : ban(x.ma, n), ve = r ? so_(r.ve) : 0, L = luat_(x);
      const so = s.dau == null ? null : r2_(s.dau + ve + p.nhap - p.xuat - p.huy - (b || 0));
      let dem = null, l1 = null, l2 = null, lo = s.lo;
      if (r && n === MOC) { dem = coSo_(r.cuoi) ? r.cuoi : null; if (L) lo = [r.n1, r.n2].map(khoaN_).filter(q => q).sort(); }
      else if (r && !khoa) {
        l1 = lo_(x, r, ''); l2 = L ? lo_(x, r, '2') : null;
        if (l1 != null || l2 != null) dem = coSo_(r.cuoi) && !r.moi ? r.cuoi : r2_((l1 || 0) + (l2 || 0)); // số đã chốt giữ nguyên dù sau này đổi cách tính
        if (L) { const h = [[khoaN_(r.n1), l1], [khoaN_(r.n2), l2]].filter(q => q[0]); lo = (dem == null ? h : h.filter(q => q[1] > 0)).map(q => q[0]).sort(); }
      }
      const cuoi = khoa && n !== MOC || dem == null ? so : dem;
      if (lay) lay[x.ma] = { r, p, khoa, dau: s.dau, ban: b, ve: r && r.ve !== '' ? r.ve : '', so, dem, l1, l2, cuoi: khoa ? so : dem, loDau: s.lo, lech: b == null || s.dau == null || (khoa ? so : dem) == null ? null : r2_(b - (s.dau + ve + p.nhap - p.xuat - p.huy - (khoa ? so : dem))) };
      s.dau = cuoi; s.lo = lo;
    });
  }
  return dong;
}
// Ghi lại các cột app tự tính ở những dòng đã có, từ ngày `tu`; chỉ ghi dòng có thay đổi
const TINH = ['dau', 'nhap', 'xuat', 'huy', 'cuoi', 'anh', 'ban', 'lech', 't1', 't2'];
function dongBo_(ton, dong, batBuoc) {
  const doi = [];
  Object.keys(dong).forEach(n => Object.keys(dong[n]).forEach(ma => {
    const y = dong[n][ma], r = y.r; if (!r || n === MOC) return;
    const m = { dau: y.dau, nhap: y.p.nhap || '', xuat: y.p.xuat || '', huy: y.p.huy || '', cuoi: y.cuoi, anh: y.p.anh.join('\n'), ban: y.ban, lech: y.lech, t1: r.n1 ? y.l1 : '', t2: r.n2 ? y.l2 : '' };
    let khac = !!r.moi; TINH.forEach(k => { const v = m[k] == null ? '' : m[k]; if (v !== r[k]) { khac = true; r[k] = v; } });
    if (khac) doi.push(r);
  }));
  if (doi.length) ghi_(ton, doi, batBuoc || TINH);
  return doi.length;
}
function gomTon_(dm, dong, ngay) {
  const ds = dm.ds.filter(x => so_(x.tt) > 0).sort((a, b) => a.tt - b.tt).map(x => {
    const y = dong[ngay][x.ma], r = y.r, L = luat_(x), v = k => r && coSo_(r[k]) ? r[k] : '', han = i => { const k = r && !y.khoa && (r.n1 || r.n2) ? khoaN_(r['n' + i]) : y.loDau[i - 1]; return L && k ? lui_(k, -L) : ''; };
    const s0 = y.dau == null ? null : r2_(y.dau + so_(y.ve) + y.p.nhap - y.p.xuat - y.p.huy);
    return { ma: x.ma, ten: x.ten, dvt: x.dvt, nhom: x.nhom, le: x.le, doi: x.doi, vo: x.vo, duoi: x.duoi, tron: x.tron, dl: x.dl, canh: x.canh, kv: x.kv, tk: so_(x.tk), tq: so_(x.tq), tl: so_(x.tl), an: x.an, kt: x.kt, khoa: y.khoa, dau: y.dau, ve: y.ve, nhap: y.p.nhap, xuat: y.p.xuat, huy: y.p.huy, kho: ngay === MOC && y.dem != null ? r2_(y.dem - so_(v('t2'))) : v('kho'), quay: v('quay'), can: v('can'), kho2: ngay === MOC ? v('t2') : v('kho2'), quay2: v('quay2'), can2: v('can2'), h1: han(1), h2: han(2), ai: r && ngay !== MOC ? aiO_(r) : {}, ban: y.ban, ton: y.cuoi == null ? s0 : y.cuoi };
  });
  return { ngay, ds, coc: dm.ban.coc(ngay), nhomL: dm.ban.nhom(ngay) };
}

const gomHuy_ = (dm, dong, nay) => [lui_(nay, 1), nay].reduce((a, k) => a.concat(dm.ds.filter(x => so_(x.tt) > 0 && dong[k] && canHuy_(x, dong[k], k, dm.ban.hai(x.ma, k))).map(x => ({ ngay: k, ma: x.ma, lech: dong[k][x.ma].lech }))), []);

// ---------- Đặt hàng ----------
// Công thức, định lượng BOOM, MOQ, số ngày, lịch đặt đọc thẳng từ file NT_Đặt Hàng nên file đó đổi thì app đổi theo (chậm nhất 10 phút). App không ghi gì vào file đó.
// Tồn lấy ở TỒN HÀNG, số món bán ở Item Sale; ngày nào Item Sale chưa có mà tab UPLOAD DATA có đủ cả ngày thì lấy ở đó.
// MOQ, số ngày, % backup sửa trong app và số hàng đang về nằm ở tab CÀI ĐẶT ĐẶT HÀNG của file này
const DAT_FILE = '__DAT__', BACKUP = '% BACKUP';
TAB.dat = ['CÀI ĐẶT ĐẶT HÀNG', 1, { ma: 'MÃ HÀNG', ten: 'TÊN NVL', moq: 'MOQ', ngay: 'SỐ NGÀY CẦN SỬ DỤNG', ve: 'ĐANG VỀ', luc: 'NGÀY GHI ĐANG VỀ' }];
function nguonDat_() {
  const cache = CacheService.getScriptCache(), c = cache.get('nguondat'); if (c) return JSON.parse(c);
  const ss = SpreadsheetApp.openById(DAT_FILE), doc = (ten, r, cot, rong) => { const s = ss.getSheetByName(ten); if (!s) throw new Error('File đặt hàng thiếu tab "' + ten + '"'); const n = s.getLastRow() - r + 1; return n > 0 ? s.getRange(r, cot, n, rong).getValues() : []; }, ma = v => String(v == null ? '' : v).trim();
  const dh = ss.getSheetByName('ĐẶT HÀNG'), ds = doc('ĐẶT HÀNG', 5, 1, 13).filter(r => /^[A-Z]{2,}\d+$/.test(ma(r[0]))).map(r => [ma(r[0]), ma(r[1]), ma(r[2]), so_(r[3]), so_(r[5]), coSo_(r[9]) ? r[9] : null, ma(r[12])]);
  const boom = {}, ten = {}; doc('BOOM', 4, 2, 6).forEach(r => { const m = ma(r[0]), a = ma(r[2]); if (!m || !a || !so_(r[5])) return; const q = boom[a] = boom[a] || {}; q[m] = Number(((q[m] || 0) + r[5]).toPrecision(8)); ten[m] = ma(r[1]); });
  const l = ss.getSheetByName('LỊCH ĐẶT HÀNG').getRange(1, 1, 12, 12).getValues(), lich = l.slice(4).filter(r => ma(r[1]) && ma(r[3])).map(r => [ma(r[1]), String(r[3]).trim()]), them = { ngay: [l[0][9], l[0][10]].filter(coSo_), chu: ma(l[4][10]) };
  const up = {}, us = ss.getSheetByName('UPLOAD DATA'), cua = {}; if (us && /23:59/.test(String(us.getRange(1, 1).getValue()))) doc('UPLOAD DATA', 3, 1, 7).forEach(r => { const n = khoaN_(r[0]), m = ma(r[2]); if (!n || !m) return; cua[sach_(r[1])] = 1; const q = up[n] = up[n] || {}; q[m] = (q[m] || 0) + so_(r[6]); });
  const kq = { ds, boom, ten, lich, them, up, cua: Object.keys(cua), backup: so_(dh.getRange(1, 7).getValue()) || 1.2 }, j = JSON.stringify(kq);
  if (j.length < 95000) cache.put('nguondat', j, 600);
  return kq;
}
function caiDatDat_() { const m = {}; if (SpreadsheetApp.getActive().getSheetByName(TAB.dat[0])) bang_('dat').ds.forEach(r => { m[String(r.ma).trim()] = r; }); return m; }
// Trả số liệu thô, trang tự tính: đổi ngày lấy trung bình hay % backup thì bảng đổi ngay
function datHang(ngay) {
  const nay = homNay_(), n = String(ngay) > nay ? nay : hopNgay_(ngay), g = nguonDat_(), cd = caiDatDat_(), dm = dm_(), ton = bang_('ton', DOC.ton), dong = chuoi_(dm, ton, bang_('data', DOC.data), lui_(nay, LUI), nay), ban = dm.ban, dl = ban.dl(n), tu = lui_(n, 34);
  const s0 = SpreadsheetApp.getActive().getSheetByName(TAB.sale[0]), cua = sach_(s0.getRange(3, 2).getValue()), sale = {}, lay = (k, q) => { sale[k] = {}; Object.keys(q).forEach(m => { if (q[m]) sale[k][m] = r3_(q[m]); }); };
  Object.keys(ban.mon).forEach(k => { if (k >= tu && k <= n) lay(k, ban.mon[k]); });
  const uploadN = []; if (g.cua.length === 1 && g.cua[0] === cua) Object.keys(g.up).forEach(k => { if (k >= tu && k <= n && !sale[k]) { lay(k, g.up[k]); uploadN.push(k); } });
  const app = {}; Object.keys(dl).forEach(m => Object.keys(dl[m]).forEach(a => { if (dl[m][a]) (app[a] = app[a] || {})[m] = Number(dl[m][a].toPrecision(8)); }));
  const ngayT = Object.keys(dong).filter(k => k > MOC && k <= n).sort(), mon = {};
  const ds = g.ds.map(([ma, ten, dvt, moq, so, sdtb, ncc]) => {
    const x = dm.m[ma], c = cd[ma] || {}, o = { ma, ten, dvt: x ? x.dvt : dvt, ncc: ncc || (x ? x.nhom : ''), moq: moq || 1, ngay: so, ton: null, sd: null, sdN: '', tb: sdtb, tbN: 0, ve: 0, boom: g.boom[ma] || {}, app: app[ma] || {} };
    if (coSo_(c.moq)) { o.moq = c.moq; o.sm = 1; } if (coSo_(c.ngay)) { o.ngay = c.ngay; o.sn = 1; }
    if (x) {
      const y = dong[n][ma], dung = [], v = so_(c.ve), vn = khoaN_(c.luc); let da = 0;
      o.ton = y.cuoi != null ? y.cuoi : y.dau == null ? null : r2_(y.dau + so_(y.ve) + y.p.nhap - y.p.xuat - y.p.huy); o.dem = y.cuoi != null;
      ngayT.forEach(k => { const z = dong[k][ma]; if (vn && k > vn) da += so_(z.ve); if (z.khoa || z.dem == null || z.dau == null) return; const q = r2_(z.dau + so_(z.ve) + z.p.nhap - z.p.xuat - z.p.huy - z.dem); dung.push(q); o.sd = q; o.sdN = k; });
      if (dung.length >= 7 || (dung.length && o.tb == null)) { o.tb = Math.round(dung.reduce((a, b) => a + b, 0) / dung.length * 10) / 10; o.tbN = dung.length; }
      if (v && vn && vn <= n) o.ve = Math.max(0, r2_(v - da)); // hàng về sau ngày ghi, nhập ở cột Nhập của Tồn kho, thì tự trừ
    }
    Object.keys(o.boom).concat(Object.keys(o.app)).forEach(m => { mon[m] = ban.ten[m] || g.ten[m] || (dm.m[m] || {}).ten || m; });
    return o;
  });
  return { ngay: String(ngay), tonN: n, backup: cd[BACKUP] && coSo_(cd[BACKUP].moq) ? cd[BACKUP].moq : g.backup, ds, mon, sale, upload: uploadN, lich: g.lich, them: g.them };
}
// Bù nhìn sửa MOQ, số ngày, % backup; ai cũng ghi được hàng đang về. Để trống là bỏ số sửa, quay về số của file đặt hàng
function luuDat(o, the) {
  const ma = String(o && o.ma), k = String(o.k), v = o.v === '' || o.v == null ? '' : Number(o.v), ngay = hopNgay_(String(o.ngay) > homNay_() ? '' : o.ngay);
  if (['moq', 'ngay', 've'].indexOf(k) < 0) throw new Error('Cột này không sửa được');
  if (k !== 've' && !buNhin_(the)) throw new Error('Chỉ Bù nhìn sửa được MOQ, số ngày, % backup');
  if (v !== '' && !(v >= 0 && v <= 100000) || (v === 0 && k !== 've')) throw new Error('Số chưa đúng');
  const x = nguonDat_().ds.find(r => r[0] === ma); if (ma !== BACKUP && !x) throw new Error('Mã hàng không có trong bảng đặt hàng');
  khoaMay_(() => {
    const ss = SpreadsheetApp.getActive();
    if (!ss.getSheetByName(TAB.dat[0])) { const s = ss.insertSheet(TAB.dat[0], ss.getNumSheets()), h = Object.values(TAB.dat[2]); s.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold').setBackground('#6b7280').setFontColor('#ffffff'); s.setFrozenRows(1); s.getRange(2, 6, 900, 1).setNumberFormat('dd/mm/yyyy'); }
    const b = bang_('dat'), r = b.ds.find(y => String(y.ma).trim() === ma) || { _r: b.cuoi + 1, ma, ten: x ? x[1] : 'Áp dụng cho mọi NVL', moq: '', ngay: '', ve: '', luc: '' };
    r[k] = v === '' ? '' : r3_(v); if (k === 've') r.luc = v ? ngay_(ngay) : '';
    ghi_(b, [r], Object.keys(TAB.dat[2]));
  });
  return datHang(o.ngay);
}
// Nhập báo cáo FABI B04 (xuất theo ngày) vào Item Sale, đúng 11 cột của mẫu. Ngày nào đã có thì thay bằng số mới. dong: [['yyyy-MM-dd', cửa hàng, mã, tên, nhóm, loại, đã bán, đvt, giảm giá, net, gross]]
const COT_SALE = ['Ngày', 'Cửa hàng', 'Mã món', 'Tên món', 'Nhóm món', 'Loại món', 'Đã bán', 'Đơn vị tính', 'Giảm giá', 'Doanh thu (net)', 'Doanh thu (gross)'];
function luuSale(dong, the) {
  if (!buNhin_(the)) throw new Error('Chỉ Bù nhìn nhập được báo cáo bán hàng');
  if (!Array.isArray(dong) || !dong.length || dong.length > 8000) throw new Error('Báo cáo không có dòng nào');
  const nay = homNay_(), co = {}, chu = v => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').replace(/^[=+]+/, '').trim().slice(0, 200);
  return khoaMay_(() => {
    const s = SpreadsheetApp.getActive().getSheetByName(TAB.sale[0]), h = s.getRange(2, 1, 1, 11).getValues()[0].map(sach_), cua = sach_(s.getRange(3, 2).getValue());
    if (COT_SALE.some((c, i) => h[i] !== sach_(c))) throw new Error('Cột của tab Item Sale đã đổi, không khớp mẫu FABI');
    const moi = dong.map(r => { const n = String(r[0]); if (!/^\d{4}-\d\d-\d\d$/.test(n) || isNaN(Date.parse(n)) || n > khoaN_(new Date())) throw new Error('Ngày trong báo cáo chưa đúng: ' + chu_(n, 20)); if (cua && sach_(r[1]) !== cua) throw new Error('Báo cáo của cửa hàng khác: ' + chu_(r[1], 60)); if (!coSo_(r[6])) throw new Error('Số đã bán chưa đúng: ' + chu_(r[3], 60)); co[n] = 1; return [ngay_(n)].concat([1, 2, 3, 4, 5].map(i => chu(r[i])), [r[6], chu(r[7])], [8, 9, 10].map(i => so_(r[i]))); });
    let b = bang_('sale'); const cu = b.ds.filter(r => co[khoaN_(r.ngay)]).map(r => r._r).sort((x, y) => y - x);
    for (let i = 0; i < cu.length;) { let j = i; while (j + 1 < cu.length && cu[j + 1] === cu[j] - 1) j++; s.deleteRows(cu[j], j - i + 1); i = j + 1; } // xóa từng khối liền nhau, từ dưới lên
    b = bang_('sale'); const d = b.cuoi + 1, can = d + moi.length - 1; if (can > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), can - s.getMaxRows());
    s.getRange(d, 1, moi.length, 11).setValues(moi); s.getRange(d, 1, moi.length, 1).setNumberFormat('d/m/yyyy'); s.getRange(d, 9, moi.length, 3).setNumberFormat('#,##0 ₫');
    CacheService.getScriptCache().remove('dongbo'); SpreadsheetApp.flush();
    const ds = Object.keys(co).sort(), dau = lui_(nay, LUI); if (ds[ds.length - 1] >= dau) noiLai_(dm_(), bang_('data', DOC.data), ds[0] > dau ? ds[0] : dau);
    return { ngay: ds, dong: moi.length, thay: cu.length };
  });
}

// Ngày nào đã có số bán trong Item Sale và tổng đã bán, để màn nhập báo cáo biết ngày còn thiếu, ngày sẽ bị thay
function saleNgay(the) {
  if (!buNhin_(the)) throw new Error('Chỉ Bù nhìn xem được phần này');
  const c = {}; bang_('sale', DOC.sale).ds.forEach(r => { const n = khoaN_(r.ngay); if (n) c[n] = r2_((c[n] || 0) + so_(r.sl)); }); return c;
}

// ---------- Trang gọi ----------
function tai(ngay) {
  const nay = homNay_(), n = hopNgay_(ngay);
  try {
    const dm = dm_(), ton = bang_('ton', DOC.ton), data = bang_('data', DOC.data), dong = chuoi_(dm, ton, data, lui_(nay, LUI), nay);
    return { ngay: nay, moc: MOC, ton: gomTon_(dm, dong, n), dm: dm.ds.map(x => ({ ma: x.ma, ten: x.ten, dvt: x.dvt, nhom: x.nhom, kv: x.kv })), diem: diem_(data), phieu: phieu_(data, n), loi: '', canHuy: gomHuy_(dm, dong, nay) };
  } catch (e) { console.error(e); return { ngay: nay, ton: { ngay: n, ds: [] }, dm: [], diem: DIEM.map(ma => ({ ma, ten: '' })), phieu: [], loi: String(e.message || e) + '.' }; }
}
// Việc nền: trang gọi sau khi đã hiện số, để lúc mở không phải chờ. Trả true nếu tồn đầu lấy từ file cũ vừa đổi, trang cần tải lại số
function nen() {
  let doi = false;
  try { doi = !!layMoc_(); } catch (e) { console.error(e); }
  try { boSung_(); } catch (e) { console.error(e); }
  return doi;
}
// Có báo cáo bán mới hoặc sửa tay trong Sheet: cập nhật các cột tính sẵn, tối đa 5 phút một lần
function boSung_() {
  const c = CacheService.getScriptCache(); if (c.get('dongbo')) return;
  const l = LockService.getScriptLock(); if (!l.tryLock(500)) return;
  try { c.put('dongbo', '1', 300); const nay = homNay_(), ton = bang_('ton', DOC.ton); dongBo_(ton, chuoi_(dm_(), ton, bang_('data', DOC.data), lui_(nay, LUI), nay)); SpreadsheetApp.flush(); } finally { l.releaseLock(); }
}
const diem_ = data => { const co = {}, ds = DIEM.concat(data.ds.map(r => String(r.diem).trim())).filter(x => x && !co[x] && (co[x] = 1)); return ds.map(ma => ({ ma, ten: '' })); };
function gom_(rows) {
  const m = {}, ds = [];
  rows.forEach(r => {
    const id = String(r.id); if (!id || !r.ma) return; let p = m[id];
    if (!p) { p = m[id] = { id, luc: r.luc && r.luc.getTime ? r.luc.getTime() : 0, ngay: khoaN_(r.ngay), loai: Object.keys(LOAI).find(k => LOAI[k] === r.loai) || 'huy', nguoi: String(r.nguoi), diem: String(r.diem), ghi: String(r.ghi), dong: [] }; ds.push(p); }
    p.dong.push({ ma: String(r.ma), ten: String(r.ten), dvt: String(r.dvt), sl: so_(r.sl), tt: '', anh: (String(r.anh).match(/[-\w]{25,}/g) || []) });
  });
  return ds;
}
// 60 phiếu gần nhất và mọi phiếu của ngày đang xem
const phieu_ = (data, ngay) => { const d = gom_(data.ds); return d.filter((p, i) => i >= d.length - 60 || p.ngay === ngay).sort((a, b) => b.luc - a.luc); };
function thang(loai, ym) {
  if (!LOAI[loai] || !/^\d{4}-\d\d$/.test(String(ym))) throw new Error('Tháng không hợp lệ');
  return gom_(bang_('data').ds.filter(r => r.loai === LOAI[loai] && khoaN_(r.ngay).slice(0, 7) === ym));
}

// o: { id, ngay, loai, nguoi, diem, ghi, dong: [{ ma, sl, anh: [mã ảnh] }] }. Gửi lại cùng id thì không tạo phiếu thứ hai
function taoPhieu(o) {
  if (!/^[a-z0-9]{16}$/.test(String(o && o.id))) throw new Error('Thiếu mã phiếu');
  if (!LOAI[o.loai]) throw new Error('Loại phiếu không đúng');
  const nguoi = chu_(o.nguoi, 60), ghi = chu_(o.ghi, 200), dc = o.loai !== 'huy', ngay = hopNgay_(o.ngay), diem = dc ? String(o.diem || '').normalize('NFC').trim().toUpperCase() : '';
  if (!nguoi) throw new Error('Chưa chọn tên');
  if (dc && !/^[A-ZĐ]{1,8}$/.test(diem)) throw new Error('Mã điểm chỉ gồm chữ cái, tối đa 8 chữ');
  if (!Array.isArray(o.dong) || !o.dong.length || o.dong.length > 60) throw new Error('Phiếu chưa có hàng');
  return khoaMay_(() => {
    const data = bang_('data', DOC.data);
    if (!data.ds.some(r => r.id === o.id)) {
      const dm = dm_(), co = {}, luc = new Date(), an = {};
      bang_('anh', DOC.anh).ds.forEach(a => { an[a.id] = a; });
      const moi = o.dong.map((d, i) => {
        const x = dm.m[String(d.ma)], sl = r3_(Number(d.sl));
        if (!x || co[x.ma]) throw new Error('Mã hàng không hợp lệ: ' + chu_(d.ma, 20)); co[x.ma] = 1;
        if (!(sl > 0 && sl <= 100000)) throw new Error('Số lượng không hợp lệ: ' + x.ten);
        const links = (d.anh || []).slice(0, 5).map(a => an[a]).filter(a => a && a.ma === x.ma).map(a => a.link);
        if (!links.length) throw new Error('Thiếu ảnh của ' + x.ten);
        return { _r: data.cuoi + 1 + i, ngay: ngay_(ngay), loai: LOAI[o.loai], diem, ma: x.ma, ten: x.ten, dvt: x.dvt, sl, ghi, nguoi, luc, anh: links.join('\n'), id: o.id };
      });
      ghi_(data, moi, Object.keys(TAB.data[2])); data.ds.push(...moi);
      noiLai_(dm, data, ngay);
      if (o.loai === 'huy') { const f = SpreadsheetApp.getActive().getSheetByName(FAST); if (f) f.getRange(4, 2).setValue(ngay_(ngay)); }
    }
    return { ok: true, phieu: phieu_(data, ngay) };
  });
}
function noiLai_(dm, data, tu) { const ton = bang_('ton', DOC.ton); dongBo_(ton, chuoi_(dm, ton, data, tu, homNay_())); }
// Chỉ Bù nhìn xoá được phiếu, nhân sự chỉ sửa phiếu của mình trong ngày (suaPhieu). Dòng chuyển sang tab "PHIẾU ĐÃ XÓA"
function xoaPhieu(id, nguoi, the) {
  if (!buNhin_(the)) throw new Error('Chỉ Bù nhìn xoá được phiếu');
  return khoaMay_(() => {
    const data = bang_('data', DOC.data), ds = data.ds.filter(r => r.id === id); if (!ds.length) return { ok: true, phieu: phieu_(data, homNay_()) };
    const x = bang_('xoa', 1), luc = new Date();
    ghi_(x, ds.map((r, i) => Object.assign({}, r, { _r: x.cuoi + 1 + i, nguoix: 'Bù nhìn', lucx: luc })), Object.keys(TAB.xoa[2]));
    const nx = x.s.getRange(x.cuoi + 1, x.c.ngay + 1, ds.length, 1); nx.setNumberFormat('dd/mm/yyyy');
    ds.map(r => r._r).sort((a, b) => b - a).forEach(r => data.s.deleteRow(r));
    const sau = bang_('data', DOC.data), n = khoaN_(ds[0].ngay);
    noiLai_(dm_(), sau, n < lui_(homNay_(), LUI) ? lui_(homNay_(), LUI) : n);
    return { ok: true, phieu: phieu_(sau, n) };
  });
}
// Sửa phiếu đã chốt: người tạo sửa trong ngày làm việc, Bù nhìn sửa mọi phiếu. o: { id, ngay, diem, ghi, nguoi, dong: [{ ma, sl, anh: [mã ảnh mới hoặc mã file ảnh đang có] }] }
// Giữ mã phiếu, người tạo, giờ tạo. Bản trước khi sửa chuyển sang tab "PHIẾU ĐÃ XÓA", người xóa ghi kèm "(sửa)"
function suaPhieu(o, the) {
  const bn = buNhin_(the), id = String(o && o.id);
  if (!Array.isArray(o.dong) || !o.dong.length || o.dong.length > 60) throw new Error('Phiếu chưa có hàng');
  return khoaMay_(() => {
    const data = bang_('data', DOC.data), cu = data.ds.filter(r => r.id === id); if (!cu.length) throw new Error('Phiếu này đã bị xóa');
    const g = cu[0], dc = g.loai !== LOAI.huy, n0 = khoaN_(g.ngay), ngay = o.ngay === n0 ? n0 : hopNgay_(o.ngay), ghi = chu_(o.ghi, 200), diem = dc ? String(o.diem || '').normalize('NFC').trim().toUpperCase() : '';
    if (!bn && !(String(g.nguoi) === String(o.nguoi) && khoaN_(new Date(g.luc.getTime() - 2 * 36e5)) === homNay_())) throw new Error('Chỉ người tạo sửa được phiếu trong ngày');
    if (dc && !/^[A-ZĐ]{1,8}$/.test(diem)) throw new Error('Mã điểm chỉ gồm chữ cái, tối đa 8 chữ');
    const dm = dm_(), co = {}, an = {}, luc = new Date();
    bang_('anh', DOC.anh).ds.forEach(a => { an[a.id] = a; });
    const moi = o.dong.map((d, i) => {
      const ma = String(d.ma), c = cu.find(r => String(r.ma) === ma), x = dm.m[ma] || c, sl = r3_(Number(d.sl));
      if (!x || co[ma]) throw new Error('Mã hàng không hợp lệ: ' + chu_(d.ma, 20)); co[ma] = 1;
      if (!(sl > 0 && sl <= 100000)) throw new Error('Số lượng không hợp lệ: ' + x.ten);
      const giu = c ? String(c.anh).split('\n') : [], links = (d.anh || []).slice(0, 5).map(a => giu.find(l => (l.match(/[-\w]{25,}/) || [])[0] === a) || (an[a] && an[a].ma === ma ? an[a].link : '')).filter(Boolean);
      if (!links.length) throw new Error('Thiếu ảnh của ' + x.ten);
      return { _r: data.cuoi + 1 + i, ngay: ngay_(ngay), loai: g.loai, diem, ma, ten: c ? c.ten : x.ten, dvt: c ? c.dvt : x.dvt, sl, ghi, nguoi: g.nguoi, luc: g.luc, anh: links.join('\n'), id };
    });
    const x = bang_('xoa', 1);
    ghi_(x, cu.map((r, i) => Object.assign({}, r, { _r: x.cuoi + 1 + i, nguoix: (bn ? 'Bù nhìn' : chu_(o.nguoi, 60)) + ' (sửa)', lucx: luc })), Object.keys(TAB.xoa[2]));
    x.s.getRange(x.cuoi + 1, x.c.ngay + 1, cu.length, 1).setNumberFormat('dd/mm/yyyy');
    ghi_(data, moi, Object.keys(TAB.data[2]));
    cu.map(r => r._r).sort((a, b) => b - a).forEach(r => data.s.deleteRow(r));
    const sau = bang_('data', DOC.data), n = n0 < ngay ? n0 : ngay, dau = lui_(homNay_(), LUI);
    noiLai_(dm, sau, n < dau ? dau : n);
    return { ok: true, phieu: phieu_(sau, ngay) };
  });
}
const O_SO = ['ve', 'kho', 'quay', 'can', 'kho2', 'quay2', 'can2'];
// Ai nhập từng ô của một dòng: { ô: [[tên, giờ, số, 1 nếu chỉ biết người chốt cả dòng], ...] }, mới nhất đứng đầu, giữ 3 lần
function aiO_(r) {
  let a = null; try { a = r.ai ? JSON.parse(r.ai) : null; } catch (e) {}
  if (a) return a;
  a = {}; const n = String(r.nguoi || ''), l = r.luc && r.luc.getTime ? r.luc.getTime() : 0;
  if (n) O_SO.forEach(k => { if (coSo_(r[k])) a[k] = [[n, l, r[k], 1]]; });
  return a;
}
// Cột AI NHẬP chưa có thì tự thêm vào cuối tab
function cotAi_(b) {
  if (b.c.ai >= 0) return b;
  const n = b.s.getLastColumn(); if (n >= b.s.getMaxColumns()) b.s.insertColumnsAfter(b.s.getMaxColumns(), 1);
  b.s.getRange(TAB.ton[1], n + 1).setValue(TAB.ton[2].ai); SpreadsheetApp.flush(); return bang_('ton', DOC.ton);
}
// o: { ngay, nguoi, dong: [{ ma, ve, kho, quay, can, h1, h2, kho2, quay2, can2 }] }
function luuTon(o) {
  const ngay = hopNgay_(o && o.ngay), nguoi = chu_(o.nguoi, 60); if (!nguoi) throw new Error('Chưa chọn tên');
  if (ngay <= MOC) throw new Error('Tồn kho trên app nhập từ ngày 01/01/2027');
  if (!Array.isArray(o.dong) || !o.dong.length || o.dong.length > 400) throw new Error('Chưa có số nào để chốt');
  return khoaMay_(() => {
    const dm = dm_(), ton = cotAi_(bang_('ton', DOC.ton)), data = bang_('data', DOC.data), luc = new Date(), co = {}; let r1 = ton.cuoi + 1;
    ton.ds.forEach(r => { if (khoaN_(r.ngay) === ngay) co[String(r.ma).trim()] = r; });
    const moi = [];
    o.dong.forEach(d => {
      const x = dm.m[String(d.ma)]; if (!x) throw new Error('Mã hàng không hợp lệ: ' + chu_(d.ma, 20));
      const L = luat_(x), khoa = khoaO_(x, ngay), v = {};
      O_SO.forEach(k => { const t = d[k]; if (t === '' || t == null || (k !== 've' && khoa) || (/2$/.test(k) && !L)) { v[k] = ''; return; } const n = r3_(Number(t)); if (typeof t !== 'number' || !(n >= 0 && n <= 1e6)) throw new Error('Số của ' + x.ten + ' chưa đúng'); v[k] = n; });
      [1, 2].forEach(i => { const h = d['h' + i]; v['n' + i] = ''; if (!L || khoa || !h) return; if (!/^\d{4}-\d\d-\d\d$/.test(h) || isNaN(Date.parse(h))) throw new Error('NSX của ' + x.ten + ' chưa đúng'); v['n' + i] = ngay_(lui_(h, L)); });
      if (L && !khoa) [1, 2].forEach(i => { if (lo_(x, v, i === 2 ? '2' : '') > 0 && !v['n' + i]) throw new Error('Chọn NSX cho ' + x.ten); });
      const r = co[x.ma];
      if (!r && O_SO.every(k => v[k] === '')) { if (!v.n1 && !v.n2) return; }
      const y = r || { _r: r1++, dau: '', nhap: '', xuat: '', huy: '', cuoi: '', anh: '', ban: '', lech: '', t1: '', t2: '' };
      if (!r) ton.ds.push(y);
      const ai = r ? aiO_(r) : {}; O_SO.forEach(k => { const c = r && coSo_(r[k]) ? r[k] : ''; if (c !== v[k]) ai[k] = [[nguoi, luc.getTime(), v[k]]].concat(ai[k] || []).slice(0, 3); }); y.ai = JSON.stringify(ai);
      Object.assign(y, v, { ngay: ngay_(ngay), ma: x.ma, ten: x.ten, dvt: x.dvt, le: x.le, nguoi, luc, moi: true }); moi.push(y);
    });
    const dong = chuoi_(dm, ton, data, ngay, homNay_());
    moi.forEach(y => { const x = dm.m[y.ma], d = dong[ngay][y.ma]; if (canHuy_(x, dong[ngay], ngay, dm.ban.hai(x.ma, ngay))) throw new Error(x.ten + ' lệch −' + String(-d.lech).replace('.', ',') + ' ' + x.dvt + ', phải nhập Hủy và chụp ảnh trước khi chốt'); });
    // Dòng vừa sửa ghi đủ cột; các ngày sau chỉ ghi lại cột tính sẵn
    const sua = {}, sau = {}; Object.keys(dong).forEach(n => { (n === ngay ? sua : sau)[n] = dong[n]; });
    const s1 = {}; s1[ngay] = {}; moi.forEach(y => { s1[ngay][y.ma] = dong[ngay][y.ma]; });
    dongBo_(ton, s1, Object.keys(TAB.ton[2])); dongBo_(ton, sau);
    return { ton: gomTon_(dm, dong, ngay) };
  });
}
function cachDo_(c) {
  const so = (v, m) => { const n = Number(v); if (!(n >= m && n <= 1e6)) throw new Error('Số chưa đúng'); return n; };
  if (['Cân (g)', 'Cân (kg)', 'Đếm'].indexOf(c.le) < 0) throw new Error('Cách đo không đúng');
  return { le: c.le, doi: so(c.doi, 0.001), vo: so(c.vo, 0), duoi: so(c.duoi, 0) || '', canh: so(c.canh, 0) || '', tron: TRON[c.tron] || '', dl: chu_(c.dl, 12) };
}
// Cách tính riêng của từng NVL, chỉ Bù nhìn. Số đã chốt các ngày trước giữ nguyên, hôm nay tính lại
function caiNVL(c, the) {
  if (!buNhin_(the)) throw new Error('Chỉ Bù nhìn cài được');
  const v = cachDo_(c);
  return khoaMay_(() => {
    const b = dm_(), x = b.m[String(c.ma)]; if (!x) throw new Error('Mã hàng không hợp lệ');
    ghi_(b, [Object.assign({ _r: x._r }, v)], Object.keys(v)); SpreadsheetApp.flush();
    const dm = dm_(), ton = bang_('ton', DOC.ton), nay = homNay_(), r = ton.ds.find(t => String(t.ma).trim() === x.ma && khoaN_(t.ngay) === nay);
    if (r) { r.moi = true; r.le = c.le; const d = chuoi_(dm, ton, bang_('data', DOC.data), nay, nay), m = {}; m[nay] = {}; m[nay][x.ma] = d[nay][x.ma]; dongBo_(ton, m, TINH.concat('le')); }
    return true;
  });
}
// NVL nào thì báo tồn sai, chỉ Bù nhìn chọn. Cột BÁO TỒN SAI để trống hết là mọi NVL đều báo. Cột chưa có thì tự thêm vào cuối tab
function luuKT(ds, the) {
  if (!buNhin_(the)) throw new Error('Chỉ Bù nhìn chọn được');
  return khoaMay_(() => {
    let b = dm_(); const c = {}; (Array.isArray(ds) ? ds : []).forEach(m => { if (!b.m[String(m)]) throw new Error('Mã hàng không hợp lệ'); c[m] = 1; });
    if (b.c.kt < 0) { if (b.s.getLastColumn() >= b.s.getMaxColumns()) b.s.insertColumnsAfter(b.s.getMaxColumns(), 1); b.s.getRange(TAB.dm[1], b.s.getLastColumn() + 1).setValue(TAB.dm[2].kt); SpreadsheetApp.flush(); b = dm_(); }
    ghi_(b, b.ds.filter(x => x.kt !== !!c[x.ma]).map(x => ({ _r: x._r, kt: c[x.ma] ? 'Có' : '' })), ['kt']);
    return true;
  });
}
function khoaNVL(c, the) {
  if (!buNhin_(the)) throw new Error('Chỉ Bù nhìn khóa được');
  const ngay = hopNgay_(c && c.ngay);
  return khoaMay_(() => {
    const b = dm_(), x = b.m[String(c.ma)]; if (!x) throw new Error('Mã hàng không hợp lệ');
    const ks = x.ks.filter(k => k.ngay < ngay); // bấm ở ngày nào thì có hiệu lực từ ngày đó tới lần đổi tiếp theo
    if ((ks.length ? ks[ks.length - 1].khoa : false) !== !!c.khoa) ks.push({ ngay, khoa: !!c.khoa });
    ghi_(b, [{ _r: x._r, khoa: ks.map(k => (k.khoa ? 'Khóa' : 'Mở') + ' từ ' + k.ngay.split('-').reverse().join('/')).join('; ') }], ['khoa']); SpreadsheetApp.flush();
    noiLai_(dm_(), bang_('data', DOC.data), ngay);
    return true;
  });
}
// Các món trong Item Sale để khai báo định lượng, món bán nhiều đứng trước. Tên bỏ đuôi giá "; 54000.0", lấy theo ngày mới nhất
function dsMon(the) {
  if (!buNhin_(the)) throw new Error('Chỉ Bù nhìn xem được');
  const m = {}, phu = o => /^(TP0103|COMBO)/.test(o.ma) ? 1 : 0; // tùy chọn (50% đá, 70% đường...), topping và combo để sau các món
  bang_('sale', DOC.sale).ds.forEach(r => { const ma = String(r.mon).trim(), n = khoaN_(r.ngay); if (!ma || !n) return; const o = m[ma] = m[ma] || { ma, ten: '', nhom: '', n: '', sl: 0 }; o.sl += so_(r.sl); if (n >= o.n) { o.n = n; o.ten = String(r.ten).replace(/;\s*[\d.]+\s*$/, '').trim(); o.nhom = String(r.nhom).trim(); } });
  return Object.values(m).sort((a, b) => phu(a) - phu(b) || b.sl - a.sl).map(o => ({ ma: o.ma, ten: o.ten || o.ma, nhom: o.nhom }));
}
// ---------- Sửa định lượng ----------
// Đơn vị, quy đổi, quy đổi BTP hay dùng nhất trong các dòng của một NVL
function gomDL_(ma, ds) {
  const m = ds.filter(r => String(r.mon).trim() !== ma), dem = {}; (m.length ? m : ds).forEach(r => { const d = so_(r.doi) || 1; dem[d] = (dem[d] || 0) + 1; });
  const b = m.find(r => so_(r.btp) && so_(r.qd)), v = m.find(r => String(r.dvt).trim());
  return { doi: Number(Object.keys(dem).sort((a, b) => dem[b] - dem[a])[0]), qd: b ? b.qd : 0, dv: v ? String(v.dvt).trim().replace(/^gr$/i, 'g') : '' };
}
// Định lượng đang dùng của mọi NVL: { moc: ngày sớm nhất áp dụng được, ds: {mã: { doi, dv, qd, tu, dong: [{ mon, ten, dl, btp }] }}, coc: {mã cốc: mã cốc cùng cỡ đang giữ định lượng} }
// Trong Sheet một NVL có thể ghi ĐỔI ĐƠN VỊ khác nhau ở từng dòng: quy hết về số hay dùng nhất, kết quả chia không đổi
function dinhLuong(the) {
  if (!buNhin_(the)) throw new Error('Chỉ Bù nhìn xem được');
  const g = {}, ds = {}, coc = {}, dm = dm_(), tron = n => Number(n.toPrecision(12)), cu = dinhLuong_().cu;
  bang_('dl').ds.forEach(r => { r.ma = String(r.ma).trim(); r.mon = String(r.mon).trim(); if (r.ma && r.mon) (g[r.ma] = g[r.ma] || []).push(r); });
  Object.keys(g).forEach(ma => {
    const { doi, qd, dv } = gomDL_(ma, g[ma]), d = Object.keys(cu[ma] || {}).sort().pop();
    ds[ma] = { doi, qd, dv, tu: d ? lui_(d, -1) : '', dong: g[ma].filter(r => r.mon !== ma || so_(r.dl) > 0).map(r => { const k = doi / (so_(r.doi) || 1); return { mon: r.mon, ten: String(r.ten).replace(/;\s*[\d.]+\s*$/, '').trim(), dl: so_(r.dl) ? tron(r.dl * k) : '', btp: so_(r.btp) && so_(r.qd) ? tron(r.btp * r.qd * k / qd) : '' }; }) };
  });
  dm.ds.forEach(x => { const s = coOz_(x), y = s && !g[x.ma] && dm.ds.find(y => coOz_(y) === s && g[y.ma]); if (y) coc[x.ma] = y.ma; });
  const coM = ma => !!g[ma] && g[ma].some(r => r.mon !== ma); nhomNgay_(nhomLan_(), homNay_()).forEach(k => { const c = k.ds.find(y => coM(y.ma)); if (c) k.ds.forEach(y => { if (!coM(y.ma)) coc[y.ma] = c.ma; }); });
  const nay = homNay_(), som = lui_(MOC, -1), xa = lui_(nay, LUI);
  return { moc: som > xa ? som : xa, ds, coc };
}
const soDL_ = (v, den) => { if (v === '' || v == null) return ''; const n = Number(v); if (!(n >= 0 && n <= den)) throw new Error('Số định lượng chưa đúng'); return Number(n.toPrecision(12)); };
// Cốc cùng cỡ chỉ ghi định lượng ở một cốc, nếu không số bán bị tính hai lần
function cocChung_(dm, b, x) { const s = coOz_(x); if (s && b.ds.some(r => { const y = dm.m[String(r.ma).trim()]; return y && y !== x && coOz_(y) === s; })) throw new Error('Cốc cỡ ' + s + ' dùng chung một định lượng, đã ghi ở cốc khác'); }
// Thay định lượng của một NVL từ ngày tu trở đi. o: { ma, tu, dv, doi, qd, dong: [{ mon, dl, btp }] }: 1 ĐVT = doi dv, 1 phần món dùng dl + btp x qd
// Công thức của các ngày trước tu được chép sang tab ĐỊNH LƯỢNG CŨ trước khi sửa tab ĐỊNH LƯỢNG
function luuDL(o, the) {
  if (!buNhin_(the)) throw new Error('Chỉ Bù nhìn sửa được định lượng');
  const tu = hopNgay_(o && o.tu); if (tu <= MOC) throw new Error('Chọn ngày áp dụng từ 01/01/2027');
  if (!Array.isArray(o.dong) || o.dong.length > 300) throw new Error('Danh sách món không hợp lệ');
  const doi = soDL_(o.doi, 1e7), qd = soDL_(o.qd, 1e5) || 0, dv = chu_(o.dv, 12); if (!(doi > 0)) throw new Error('Quy đổi đơn vị chưa đúng');
  const ban = {}; dsMon(the).forEach(q => { ban[q.ma] = q.ten; });
  khoaMay_(() => {
    const dm = dm_(), x = dm.m[String(o.ma)]; if (!x) throw new Error('Không thấy NVL này trong danh mục');
    const b = bang_('dl'), c = bang_('dlc'), la = r => String(r.ma).trim() === x.ma, cu = b.ds.filter(la), ten = {}; cu.forEach(r => { ten[String(r.mon).trim()] = r.ten; });
    if (!cu.length) cocChung_(dm, b, x);
    const d = o.dong.map(r => { const mon = String(r.mon), btp = soDL_(r.btp, 1e5); if (mon !== x.ma && !(mon in ban) && !(mon in ten)) throw new Error('Món không có trong Item Sale: ' + chu_(mon, 20)); if (btp && !qd) throw new Error('Thiếu quy đổi BTP'); return { ma: x.ma, mon, ten: mon === x.ma ? x.ten : ban[mon] || ten[mon], dvt: mon === x.ma ? x.dvt : dv, dl: soDL_(r.dl, 1e5), btp: btp || '', qd: btp ? qd : '', doi }; });
    if (!cu.length && !d.length) throw new Error('Thêm ít nhất một món');
    const i = d.findIndex(r => r.mon === x.ma), moi = [i < 0 ? { ma: x.ma, mon: x.ma, ten: x.ten, dvt: x.dvt, dl: '', btp: '', qd: '', doi } : d[i], ...d.filter((r, j) => j !== i)];
    const doiCT = thayDL_(b, c, x, cu, moi, tu);
    CacheService.getScriptCache().remove('dinhluong2'); SpreadsheetApp.flush();
    if (doiCT) noiLai_(dm, bang_('data', DOC.data), tu);
  });
  return dinhLuong(the);
}
// Ghi công thức mới moi của NVL x thay cho các dòng cu. b: tab ĐỊNH LƯỢNG, c: tab ĐỊNH LƯỢNG CŨ. Số dòng trong b, c được sửa theo nên gọi nối tiếp cho nhiều NVL được
// Trả true nếu công thức thật sự đổi
function thayDL_(b, c, x, cu, moi, tu) {
  const khoa = l => JSON.stringify(l.filter(r => String(r.mon).trim()).map(r => [String(r.mon).trim(), luongMon_(r).toPrecision(8)]).sort()), K = Object.keys(TAB.dl[2]);
  const xoa = (t, r) => { t.s.deleteRow(r); t.ds.forEach(y => { if (y._r > r) y._r--; }); t.cuoi--; };
  // 1. Giữ công thức của các ngày trước
  const qua = lui_(tu, 1), cc = c.ds.filter(r => String(r.ma).trim() === x.ma), den = [...new Set(cc.map(r => khoaN_(r.den)))].sort(), ap = den.find(k => k >= qua), doiCT = !cu.length || khoa(cu) !== khoa(moi) || den.some(k => k >= tu);
  if (doiCT) {
    if (ap) ghi_(c, cc.filter(r => khoaN_(r.den) === ap).map(r => ({ _r: r._r, den: ngay_(qua) })), ['den']);
    else { const q = (cu.length ? cu : [{ ma: x.ma, mon: '', ten: 'Chưa có định lượng', dvt: '', dl: '', btp: '', qd: '', doi: '' }]).map((r, j) => ({ ...r, _r: c.cuoi + 1 + j, den: ngay_(qua) })); ghi_(c, q, [...K, 'den']); c.cuoi += q.length; }
    const bo = cc.filter(r => khoaN_(r.den) > qua && khoaN_(r.den) !== ap); c.ds = c.ds.filter(r => bo.indexOf(r) < 0); bo.map(r => r._r).sort((p, q) => q - p).forEach(r => xoa(c, r)); // công thức về sau bị thay luôn
  }
  // 2. Công thức đang dùng: ghi lên các dòng cũ của NVL, thiếu thì chèn ngay dưới, thừa thì xóa
  const dg = cu.map(r => r._r), thua = dg.splice(moi.length), them = moi.length - dg.length;
  if (!dg.length) for (let j = 0; j < them; j++) dg.push(++b.cuoi);
  else if (them > 0) { const c0 = dg[dg.length - 1]; b.s.insertRowsAfter(c0, them); b.ds.forEach(r => { if (r._r > c0) r._r += them; }); b.cuoi += them; for (let j = 1; j <= them; j++) dg.push(c0 + j); }
  ghi_(b, moi.map((r, j) => ({ ...r, _r: dg[j] })), K); b.ds = b.ds.filter(r => cu.indexOf(r) < 0); thua.reverse().forEach(r => xoa(b, r));
  return doiCT;
}
// Khai báo theo món: thay lượng của từng NVL dùng cho một món từ ngày tu trở đi, các món khác của NVL giữ nguyên
// o: { mon, tu, ds: [{ ma, dl, btp, dv, doi, qd } hoặc { ma, bo: 1 }] }. dv, doi chỉ dùng khi NVL chưa có món nào khác; đã có thì theo quy đổi đang ghi trong Sheet, khác với trang thì báo để mở lại
function luuMon(o, the) {
  if (!buNhin_(the)) throw new Error('Chỉ Bù nhìn sửa được định lượng');
  const tu = hopNgay_(o && o.tu); if (tu <= MOC) throw new Error('Chọn ngày áp dụng từ 01/01/2027');
  if (!Array.isArray(o.ds) || !o.ds.length || o.ds.length > 100) throw new Error('Chưa có NVL nào được sửa');
  const mon = String(o.mon), m = dsMon(the).find(q => q.ma === mon), co = {};
  khoaMay_(() => {
    const dm = dm_(), b = bang_('dl'), c = bang_('dlc'), cua = r => String(r.ma).trim(), la = r => String(r.mon).trim() === mon, cuM = b.ds.find(la), ten = m ? m.ten : cuM ? cuM.ten : '';
    if (!m && !cuM) throw new Error('Món không có trong Item Sale: ' + chu_(mon, 20));
    // Kiểm hết rồi mới ghi, để không lưu dở một nửa
    const viec = o.ds.map(d => {
      const x = dm.m[String(d.ma)]; if (!x || co[x.ma]) throw new Error('NVL không hợp lệ: ' + chu_(d.ma, 20)); co[x.ma] = 1;
      const cu = b.ds.filter(r => cua(r) === x.ma), chinh = mon === x.ma, khac = cu.some(r => !la(r) && String(r.mon).trim() !== x.ma), g = cu.length ? gomDL_(x.ma, cu) : { doi: 0, qd: 0, dv: '' };
      if (!cu.length) cocChung_(dm, b, x);
      if (d.bo) { const moi = cu.filter(r => !la(r)); return cu.some(la) ? { x, cu, moi: chinh ? [{ ...cu.find(la), dl: '', btp: '', qd: '' }, ...moi] : moi } : null; }
      const dl = soDL_(d.dl, 1e5), btp = soDL_(d.btp, 1e5), q0 = btp ? soDL_(d.qd, 1e5) : '', qd = q0 && g.qd && Math.abs(q0 / g.qd - 1) < 1e-6 ? g.qd : q0, doi = soDL_(d.doi, 1e7); if (!(doi > 0)) throw new Error('Quy đổi đơn vị của ' + x.ten + ' chưa đúng');
      if (!(dl > 0 || btp > 0)) throw new Error('Lượng dùng của ' + x.ten + ' chưa đúng'); if (btp && !(qd > 0)) throw new Error('Thiếu quy đổi BTP của ' + x.ten);
      if (khac && Math.abs(doi / g.doi - 1) > 1e-9) throw new Error('Quy đổi của ' + x.ten + ' vừa được đổi, mở lại món rồi sửa');
      const r1 = { ma: x.ma, mon, ten: chinh ? x.ten : ten, dvt: chinh ? x.dvt : khac ? g.dv || chu_(d.dv, 12) : chu_(d.dv, 12), dl, btp: btp || '', qd, doi };
      if (chinh) return { x, cu, moi: [r1, ...cu.filter(r => !la(r))] };
      const dau = cu.length ? cu : [{ ma: x.ma, mon: x.ma, ten: x.ten, dvt: x.dvt, dl: '', btp: '', qd: '', doi }], i = dau.findIndex(la), moi = dau.filter((r, j) => !la(r) || j === i).map(r => la(r) ? r1 : khac ? r : { ...r, dl: so_(r.dl) ? soDL_(r.dl * doi / (so_(r.doi) || 1), 1e9) : r.dl, doi });
      if (i < 0) moi.push(r1); return { x, cu, moi };
    }).filter(Boolean);
    if (!viec.length) return;
    const doiCT = viec.map(v => thayDL_(b, c, v.x, v.cu, v.moi, tu)).some(Boolean);
    CacheService.getScriptCache().remove('dinhluong2'); SpreadsheetApp.flush();
    if (doiCT) noiLai_(dm, bang_('data', DOC.data), tu);
  });
  return dinhLuong(the);
}
// Sửa bảng Tồn kho, chỉ Bù nhìn: thứ tự dòng, khu vực của từng NVL, thêm, ẩn, xóa dòng. Chỉ ghi vào DANH MỤC NVL, không đụng số đã kiểm
// Xóa dòng là bỏ số thứ tự: NVL vẫn nằm trong danh mục, số các ngày trước còn nguyên, thêm lại được. Ẩn dòng: cột ẨN DÒNG có chữ
// Nguyên liệu mới: dòng moi có thêm cách đo (le, doi, vo, duoi, canh, tron, dl) và dau, nsx là tồn đầu hôm nay, ghi thành tồn cuối hôm qua;
// dlm: { dv, doi, mon: [{ ma, sl }] } là lượng dùng mỗi món, ghi vào tab ĐỊNH LƯỢNG (1 ĐVT = doi dv)
// o: { ban: 3, ngay, xoa: [mã], dong: [{ ma, kv, tk, tq, tl, an } hoặc thêm { moi: 1, ten, dvt, nhom }] } theo đúng thứ tự chung; tk, tq, tl là thứ tự riêng, 0 là theo thứ tự chung
function luuBang(o, the) {
  if (!buNhin_(the)) throw new Error('Chỉ Bù nhìn sửa được bảng');
  if (!o || !Array.isArray(o.dong) || !o.dong.length || o.dong.length > 400) throw new Error('Bảng chưa có dòng nào');
  const b2 = o.ban >= 2, b3 = o.ban >= 3, xoa = b3 && Array.isArray(o.xoa) ? o.xoa.map(String) : [], dauKy = [], dinhL = [], RI = ['tk', 'tq', 'tl'];
  khoaMay_(() => {
    const b = dm_(), co = {}, ds = [], moi = [], bo = [], cot = k => b.cuoi < b.dau ? [] : b.s.getRange(b.dau, b.c[k] + 1, b.cuoi - b.dau + 1, 1).getValues(); let so = 0;
    o.dong.forEach(d => {
      if (!/^k?q?l?$/.test(d.kv || '-')) throw new Error('Chọn khu vực cho ' + chu_(d.ten || d.ma, 60));
      let x = b.m[String(d.ma || '').trim()];
      if (d.moi) {
        const ten = chu_(d.ten, 150), dvt = chu_(d.dvt, 20), nhom = chu_(d.nhom, 40); let ma = chu_(d.ma, 30).toUpperCase();
        if (!ten || !dvt) throw new Error('NVL mới cần có tên và đơn vị tính');
        if (nhom && !b.ds.some(y => y.nhom === nhom)) throw new Error('Nhóm hàng không có trong danh mục');
        const cu = b.ds.find(y => sach_(y.ten) === sach_(ten)); // bấm Lưu lại sau khi mất mạng thì không tạo NVL thứ hai
        if (x && x !== cu) throw new Error('Mã ' + ma + ' đã dùng cho ' + x.ten);
        if (cu) x = cu; else {
          if (ma && !/^[A-Z0-9._-]{2,30}$/.test(ma)) throw new Error('Mã hàng chỉ gồm chữ không dấu và số');
          while (!ma) { const t = 'NT' + String(++so).padStart(4, '0'); if (!b.m[t]) ma = t; }
          if (b.m[ma]) throw new Error('Mã ' + ma + ' đã dùng cho ' + b.m[ma].ten);
          x = b.m[ma] = { _r: b.cuoi + 1 + moi.length, ma, ten, dvt, nhom, doi: 1, le: 'Đếm' }; if (d.le) Object.assign(x, cachDo_(d)); b.ds.push(x); moi.push(x);
        }
        if (d.dlm && Array.isArray(d.dlm.mon) && d.dlm.mon.length) {
          const t = {}, c2 = {}, doi = Number(d.dlm.doi); dsMon(the).forEach(q => { t[q.ma] = q; });
          if (!(doi > 0 && doi <= 1e6)) throw new Error('Quy đổi của định lượng chưa đúng');
          if (d.dlm.mon.length > 200) throw new Error('Quá nhiều món');
          dinhL.push({ x, doi, dv: chu_(d.dlm.dv, 12), mon: d.dlm.mon.map(q => { const ma = String(q.ma), sl = r3_(Number(q.sl)); if (!t[ma] || c2[ma]) throw new Error('Món không có trong Item Sale: ' + chu_(ma, 20)); c2[ma] = 1; if (!(sl > 0 && sl <= 1e5)) throw new Error('Định lượng của ' + t[ma].ten + ' chưa đúng'); return { ma, ten: t[ma].ten, sl }; }) });
        }
        if (d.dau != null && d.dau !== '') {
          const n = r3_(Number(d.dau)), L = luat_(x); if (!(n >= 0 && n <= 1e6)) throw new Error('Tồn đầu chưa đúng');
          if (L && n > 0 && !(/^\d{4}-\d\d-\d\d$/.test(d.nsx) && d.nsx <= homNay_())) throw new Error('Chọn NSX cho ' + x.ten);
          dauKy.push({ x, n, nsx: L && n > 0 ? d.nsx : '' });
        }
      }
      if (!x) throw new Error('Mã hàng không hợp lệ: ' + chu_(d.ma, 20));
      if (co[x.ma]) return; co[x.ma] = 1; x.kvm = b2 ? d.kv : KV3.filter(k => k === 'l' || d.kv.indexOf(k) >= 0).join(''); // trang cũ chưa biết khu vực Lẻ
      x.m = b2 ? RI.map((k, i) => d.kv.indexOf(KV3[i]) >= 0 && d[k] > 0 && d[k] <= 400 ? Math.round(d[k]) : '') : RI.map(k => so_(x[k]) || ''); x.anm = b3 ? d.an ? 'Ẩn' : '' : null; ds.push(x);
    });
    xoa.forEach(ma => { const x = b.m[ma.trim()]; if (x && !co[x.ma]) { co[x.ma] = 1; bo.push(x); } });
    b.ds.filter(x => so_(x.tt) > 0 && !co[x.ma]).sort((p, q) => p.tt - q.tt).forEach(x => { x.kvm = x.kv; x.m = RI.map(k => so_(x[k]) || ''); x.anm = null; ds.push(x); }); // dòng trang chưa biết thì để cuối, không mất
    const C = ['tt', 'kv'].concat(RI, 'an'), v = C.map(cot), doi = C.map(() => false);
    ds.forEach((x, i) => {
      const moc = [i + 1, x.kv === x.kvm && x._r <= b.cuoi ? null : ghiKv_(x.kvm)].concat(x.m, x.anm);
      if (moi.indexOf(x) >= 0) { C.forEach((k, j) => { x[k] = moc[j]; }); return; }
      moc.forEach((q, j) => { const r = v[j][x._r - b.dau]; if (q !== null && r[0] !== q) { r[0] = q; doi[j] = true; } });
    });
    bo.forEach(x => C.forEach((k, j) => { const r = v[j][x._r - b.dau]; if (k !== 'kv' && r[0] !== '') { r[0] = ''; doi[j] = true; } }));
    C.forEach((k, j) => { if (doi[j]) b.s.getRange(b.dau, b.c[k] + 1, v[j].length, 1).setValues(v[j]); });
    ghi_(b, moi, ['ma', 'ten', 'dvt', 'doi', 'nhom', 'le', 'vo', 'duoi', 'canh', 'tron', 'dl'].concat(C));
    if (dinhL.length) {
      const dl = bang_('dl'), da = {}, them = []; dl.ds.forEach(r => { da[String(r.ma).trim()] = 1; });
      dinhL.forEach(k => {
        const s = coOz_(k.x); if (da[k.x.ma] || (s && b.ds.some(y => y !== k.x && coOz_(y) === s && da[y.ma]))) return; // đã ghi rồi, hoặc cốc cùng cỡ dùng chung định lượng của cỡ
        const o = (mon, ten, dvt, sl) => them.push({ _r: dl.cuoi + 1 + them.length, ma: k.x.ma, mon, ten, dvt, dl: sl, btp: '', qd: '', doi: k.doi });
        o(k.x.ma, k.x.ten, k.x.dvt, k.doi); k.mon.forEach(q => o(q.ma, q.ten, k.dv, q.sl));
      });
      ghi_(dl, them, Object.keys(TAB.dl[2])); CacheService.getScriptCache().remove('dinhluong2'); SpreadsheetApp.flush();
    }
    if (dauKy.length) {
      const ton = bang_('ton', DOC.ton), qua = lui_(homNay_(), 1), luc = new Date(), da = {}; ton.ds.forEach(r => { da[String(r.ma).trim()] = 1; });
      const t = dauKy.filter(k => !da[k.x.ma]).map((k, i) => ({ _r: ton.cuoi + 1 + i, ngay: ngay_(qua), ma: k.x.ma, ten: k.x.ten, dvt: k.x.dvt, le: k.x.le, [k.x.kvm.indexOf('k') < 0 && k.x.kvm.indexOf('q') >= 0 ? 'quay' : 'kho']: k.n, cuoi: k.n, n1: k.nsx ? ngay_(k.nsx) : '', t1: k.nsx ? k.n : '', nguoi: 'Khai báo NVL mới', luc }));
      ghi_(ton, t, Object.keys(TAB.ton[2])); SpreadsheetApp.flush();
      if (t.length) noiLai_(dm_(), bang_('data', DOC.data), qua);
    }
  });
  return tai(o.ngay);
}
// Chọn 1 cốc đang bán, hoặc 2 cốc dùng lẫn, của một cỡ, từ ngày đang xem trở đi. c: { ma: [mã, mã], ngay }. Các ngày trước giữ nguyên
function chonCoc(c, the) {
  if (!buNhin_(the)) throw new Error('Chỉ Bù nhìn đổi được');
  const ngay = hopNgay_(c && c.ngay); if (ngay <= MOC) throw new Error('Chọn cốc từ ngày 01/01/2027');
  return khoaMay_(() => {
    const b = dm_(), ds = [].concat(c.ma).map(m => b.m[String(m)]), s = ds[0] && coOz_(ds[0]); if (!s || !ds.every(x => x && coOz_(x) === s)) throw new Error('Không phải mã cốc cùng cỡ'); if (ds.length > 2 || ds[0] === ds[1]) throw new Error('Chọn tối đa 2 loại cốc');
    const sua = b.ds.filter(y => coOz_(y) === s).map(y => { const cs = y.cs.filter(k => k < ngay); if (ds.indexOf(y) >= 0) cs.push(ngay); return { _r: y._r, cu: String(y.coc), coc: cs.map(k => 'Bán từ ' + k.split('-').reverse().join('/')).join('; ') }; }).filter(y => y.cu !== y.coc);
    ghi_(b, sua, ['coc']); SpreadsheetApp.flush();
    const nay = homNay_(), dm = dm_(), ton = bang_('ton', DOC.ton), dau = lui_(nay, LUI), dong = chuoi_(dm, ton, bang_('data', DOC.data), dau, nay), sau = {};
    Object.keys(dong).forEach(n => { if (n >= ngay) sau[n] = dong[n]; }); dongBo_(ton, sau);
    return { ton: gomTon_(dm, dong, ngay), canHuy: gomHuy_(dm, dong, nay) };
  });
}

// Thêm, sửa, bỏ một nhóm NVL dùng lẫn từ ngày đang xem trở đi. o: { cu: tên nhóm đang sửa hoặc '', ten, ngay, ds: [{ ma, hs, dung }] }, ds rỗng là bỏ nhóm
function luuNhom(o, the) {
  if (!buNhin_(the)) throw new Error('Chỉ Bù nhìn đổi được');
  const ngay = hopNgay_(o && o.ngay); if (ngay <= MOC) throw new Error('Chọn từ ngày 01/01/2027');
  const cu = chu_(o.cu, 60), ten = chu_(o.ten, 60) || cu, xin = Array.isArray(o.ds) ? o.ds : []; if (!ten) throw new Error('Nhóm chưa có tên'); if (xin.length > 10) throw new Error('Nhóm tối đa 10 NVL');
  return khoaMay_(() => {
    const d0 = dm_(), co = {}; CacheService.getScriptCache().remove('nhomlan'); const nl = nhomLan_(), b = bang_('nl');
    if (ten !== cu && nhomNgay_(nl, '9999-12-31').some(k => sach_(k.ten) === sach_(ten) && k.ten !== cu)) throw new Error('Đã có nhóm tên ' + ten);
    const ds = xin.map(y => { const x = d0.m[String(y.ma)], hs = Number(y.hs); if (!x || co[x.ma]) throw new Error('NVL không hợp lệ: ' + chu_(y.ma, 20)); co[x.ma] = 1; if (coOz_(x)) throw new Error('Cốc thì chọn ở phần cốc theo cỡ'); if (!(hs > 0 && hs <= 1e5)) throw new Error('Quy đổi của ' + x.ten + ' chưa đúng'); return { ma: x.ma, ten: x.ten, hs: Number(hs.toPrecision(10)), dung: y.dung ? 'x' : '' }; });
    if (ds.length === 1) throw new Error('Nhóm cần ít nhất 2 NVL'); if (ds.length && !ds.some(y => y.dung)) throw new Error('Chọn ít nhất một NVL đang dùng');
    nhomNgay_(nl, '9999-12-31').concat(nhomNgay_(nl, ngay)).forEach(k => { if (k.ten !== cu && k.ten !== ten) k.ds.forEach(y => { if (co[y.ma]) throw new Error(d0.m[y.ma].ten + ' đã ở nhóm ' + k.ten); }); });
    // Bỏ các lần ghi từ ngày này trở đi của nhóm, rồi ghi danh sách mới
    const la = r => { const k = String(r.nhom).trim(); return k === ten || k === cu; }, bo = b.ds.filter(r => la(r) && khoaN_(r.ngay) >= ngay).map(r => r._r).sort((p, q) => q - p), truoc = k => b.ds.some(r => String(r.nhom).trim() === k && khoaN_(r.ngay) < ngay);
    bo.forEach(r => b.s.deleteRow(r)); const them = [], ghi = (k, l) => l.forEach(y => them.push({ _r: b.cuoi - bo.length + 1 + them.length, ngay: ngay_(ngay), nhom: k, ...y }));
    if (cu && cu !== ten && truoc(cu)) ghi(cu, [{ ma: '-', ten: 'Thôi dùng nhóm', hs: '', dung: '' }]);
    if (ds.length) ghi(ten, ds); else if (truoc(ten)) ghi(ten, [{ ma: '-', ten: 'Thôi dùng nhóm', hs: '', dung: '' }]);
    ghi_(b, them, Object.keys(TAB.nl[2])); CacheService.getScriptCache().remove('nhomlan'); SpreadsheetApp.flush();
    const nay = homNay_(), dm = dm_(), ton = bang_('ton', DOC.ton), dong = chuoi_(dm, ton, bang_('data', DOC.data), lui_(nay, LUI), nay), sau = {};
    Object.keys(dong).forEach(n => { if (n >= ngay) sau[n] = dong[n]; }); dongBo_(ton, sau);
    return { ton: gomTon_(dm, dong, ngay), canHuy: gomHuy_(dm, dong, nay) };
  });
}

// ---------- Ảnh ----------
// Ảnh nằm trong thư mục Drive riêng của app, mỗi ngày một thư mục con; tab "ẢNH" ghi lại từng ảnh
function thuMuc_() {
  const p = PropertiesService.getScriptProperties(), id = p.getProperty('ANH');
  if (id) try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) { console.error(e); }
  const f = DriveApp.createFolder('Ảnh Hàng hóa - Núi Trúc'); p.setProperty('ANH', f.getId()); return f;
}
const JPG = /^\/9j\/[A-Za-z0-9+\/]+=*$/;
function luuAnh(o) {
  const id = String(o && o.id), b = String(o.anh), ma = String(o.ma), nho = String(o.nho || '');
  if (!/^a[a-z0-9]{16}$/.test(id) || !JPG.test(b) || b.length > 2e6) throw new Error('Ảnh không hợp lệ');
  const nguoi = chu_(o.nguoi, 60); if (!nguoi) throw new Error('Chưa chọn tên');
  return khoaMay_(() => {
    const a = bang_('anh', DOC.anh), nay = homNay_(); if (a.ds.some(x => x.id === id)) return true;
    if (a.ds.filter(x => khoaN_(x.luc) === nay).length >= 600) throw new Error('Hôm nay đã đủ số ảnh tối đa');
    const x = dm_().m[ma]; if (!x) throw new Error('Mã hàng không hợp lệ');
    const goc = thuMuc_(), c = goc.getFoldersByName(nay), tm = c.hasNext() ? c.next() : goc.createFolder(nay), luc = new Date();
    const f = tm.createFile(Utilities.newBlob(Utilities.base64Decode(b), 'image/jpeg', Utilities.formatDate(luc, GIO, 'HH.mm') + ' ' + x.ten.replace(/[\\\/:*?"<>|]/g, ' ').slice(0, 80) + '.jpg'));
    ghi_(a, [{ _r: a.cuoi + 1, id, luc, ma: x.ma, nguoi, link: 'https://drive.google.com/file/d/' + f.getId() + '/view', file: f.getId() }], Object.keys(TAB.anh[2]));
    if (JPG.test(nho) && nho.length < 9e4) CacheService.getScriptCache().put('n' + f.getId(), nho, 21600);
    return true;
  });
}
// Chỉ trả ảnh có trong tab ẢNH, để không ai xem được file khác trong Drive
function xemAnh(id, co) {
  id = String(id); const cache = CacheService.getScriptCache(), k = cache.get('n' + id);
  if (co === 'nho' && k) return 'data:image/jpeg;base64,' + k;
  const a = bang_('anh').ds.find(x => x.file === id || x.id === id); return a ? anh_(id, a.file, co) : null;
}
// Lưu trữ ảnh của app Hủy: lấy nhiều ảnh một lượt. Ảnh nào không đọc được thì trả null, các ảnh khác vẫn có
function xemNhieuAnh(ids, co) {
  if (!Array.isArray(ids)) throw new Error('Danh sách ảnh không đúng');
  const kq = {}, cache = CacheService.getScriptCache(), con = [];
  ids.slice(0, co === 'nho' ? 12 : 4).map(String).forEach(id => { const k = co === 'nho' && cache.get('n' + id); if (k) kq[id] = 'data:image/jpeg;base64,' + k; else con.push(id); });
  if (!con.length) return kq;
  const co1 = {}; bang_('anh').ds.forEach(a => { co1[a.file] = 1; });
  con.forEach(id => { kq[id] = null; if (co1[id]) try { kq[id] = anh_(id, id, co); } catch (e) { console.error(e); } });
  return kq;
}
function anh_(id, file, co) {
  const cache = CacheService.getScriptCache(), f = DriveApp.getFileById(file); let b = null;
  if (co === 'nho') try { b = f.getThumbnail(); } catch (e) { console.error(e); }
  b = b || f.getBlob(); const t = Utilities.base64Encode(b.getBytes());
  if (co === 'nho' && t.length < 9e4) cache.put('n' + id, t, 21600);
  return 'data:' + (b.getContentType() || 'image/jpeg') + ';base64,' + t;
}
// Bù nhìn (chủ trang) dùng chung cho mọi app con: mật khẩu ở ô B1, tab "Chủ trang" trong Sheet Chưng cầu dân ý.
// App tổng kiểm tra mật khẩu rồi đưa cho trang này một thẻ; ở đây tính lại thẻ từ ô B1 để đối chiếu. Cách tính phải giống the_ trong script Chưng cầu dân ý.
function buNhin_(the) {
  const cache = CacheService.getScriptCache();
  let dung = cache.get('bunhin');
  if (dung === null) {
    const ma = String(SpreadsheetApp.openById('__SHEET__').getSheetByName('Chủ trang').getRange('B1').getValue()).trim();
    dung = ma.length < 6 ? '' : Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'bunhin|' + ma, Utilities.Charset.UTF_8).map(b => (b + 256).toString(16).slice(-2)).join('');
    cache.put('bunhin', dung, 60); // đổi mật khẩu thì chậm nhất 1 phút sau có hiệu lực
  }
  return dung !== '' && String(the) === dung;
}
