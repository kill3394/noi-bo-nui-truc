// BÁO CÁO KẾT CA: chụp màn hình POS để điền cột POS và số bill, nhập tay cột Điện thoại, app tính chênh lệch của ca.
// Ảnh được đọc ngay trên máy người dùng, không gửi về đây. Sheet này chỉ nhận các con số khi bấm Lưu.
// Tab "Kết ca": mỗi ca một dòng tổng. Tab "Chi tiết": mỗi phương thức thanh toán một dòng.
const TAB = {
  ca: ['Kết ca', ['Mã ca', 'Lưu lúc', 'Người kết ca', 'Tổng POS', 'Tổng điện thoại', 'Chênh lệch ca', 'Tổng số bill', 'Ca', 'Tổng kết']],
  ct: ['Chi tiết', ['Mã ca', 'Lưu lúc', 'Người kết ca', 'Phương thức', 'POS', 'Điện thoại', 'Chênh lệch', 'Số bill', 'Ca', 'Ghi chú']]
};

// Chạy một lần trong trình soạn thảo để cấp quyền và tạo các tab
function caiDat() { Object.keys(TAB).forEach(tab_); buNhin_(''); }

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index').setTitle('Báo cáo kết ca')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function tab_(k) {
  const ss = SpreadsheetApp.getActive(), [ten, cot] = TAB[k];
  let s = ss.getSheetByName(ten);
  if (!s) {
    s = ss.insertSheet(ten); s.appendRow(cot); s.setFrozenRows(1);
    s.getRange(1, 1, 1, cot.length).setFontWeight('bold').setBackground('#f3e3cc');
    const n = s.getMaxRows() - 1;
    s.getRange(2, 1, n, 1).setNumberFormat('@'); s.getRange(2, 2, n, 1).setNumberFormat('dd/MM/yyyy HH:mm'); s.getRange(2, 3, n, k === 'ct' ? 2 : 1).setNumberFormat('@');
    s.getRange(2, k === 'ct' ? 5 : 4, n, 3).setNumberFormat('#,##0 "đ"');
  }
  // Thêm tên các cột mới vào Sheet đã có từ trước, không đụng tới dữ liệu cũ
  if (s.getLastColumn() < cot.length) s.getRange(1, 1, 1, cot.length).setValues([cot]).setFontWeight('bold').setBackground('#f3e3cc');
  return s;
}

const chu_ = (v, n) => String(v === undefined || v === null ? '' : v).replace(/^[=+\-@\s]+/, '').slice(0, n);
function so_(v, max) {
  const n = Number(v);
  if (!Number.isInteger(n) || n < 0 || n > max) throw new Error('Số không hợp lệ: ' + chu_(v, 20));
  return n;
}

const CA = ['Ca 12h', 'Ca 15h', 'Ca 18h', 'Ca 23h'];
// o: { ma, ca, nguoi, dong: [{ ten, pos, dt, bill, ngo }] }; ngo: app đọc ảnh chưa chắc số này. Lưu lại cùng mã ca thì ghi đè bản cũ. Máy chủ tự tính lại chênh lệch
function luu(o) {
  if (!/^[a-z0-9]{16}$/.test(String(o && o.ma))) throw new Error('Thiếu mã ca');
  if (!Array.isArray(o.dong) || !o.dong.length || o.dong.length > 40) throw new Error('Bảng không hợp lệ');
  if (CA.indexOf(o.ca) < 0) throw new Error('Chưa chọn ca');
  const nguoi = chu_(o.nguoi, 60), luc = new Date();
  if (!nguoi) throw new Error('Chưa chọn tên người kết ca');
  const d = o.dong.map(x => { const p = so_(x.pos, 1e10), t = so_(x.dt, 1e10); return [o.ma, luc, nguoi, chu_(x.ten, 60) || 'Không rõ', p, t, t - p, so_(x.bill, 99999), o.ca, x.ngo ? 'Số POS đọc từ ảnh chưa chắc' : '']; });
  const lech = d.filter(r => r[6]).map(r => r[3] + ' ' + (r[6] > 0 ? '+' : '-') + String(Math.abs(r[6])).replace(/\B(?=(\d{3})+$)/g, '.')).join('; ');
  const tong = i => d.reduce((s, r) => s + r[i], 0);
  const l = LockService.getScriptLock(); l.waitLock(20000);
  try {
    const ca = tab_('ca'), ct = tab_('ct');
    [ca, ct].forEach(s => {
      const n = s.getLastRow(); if (n < 2) return;
      const v = s.getRange(2, 1, n - 1, 1).getValues();
      for (let i = v.length - 1; i >= 0; i--) if (String(v[i][0]) === o.ma) s.deleteRow(i + 2);
    });
    ghi_(ct, d);
    ghi_(ca, [[o.ma, luc, nguoi, tong(4), tong(5), tong(6), tong(7), o.ca, lech ? 'Lệch: ' + lech : 'Đủ, không lệch']]);
    SpreadsheetApp.flush();
  } finally { l.releaseLock(); }
  return { ok: true, luc: luc.getTime(), chenh: tong(6) };
}
function ghi_(s, rows) {
  const r = s.getLastRow() + 1;
  if (r + rows.length - 1 > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), 500);
  s.getRange(r, 1, rows.length, rows[0].length).setValues(rows);
}

// Lịch sử 60 ca gần nhất, chỉ Bù nhìn xem được
function lichSu(the) {
  if (!buNhin_(the)) return { ok: false };
  const doc = (k, n) => { const s = tab_(k), c = s.getLastRow(), dau = Math.max(2, c - n + 1); return c < 2 ? [] : s.getRange(dau, 1, c - dau + 1, TAB[k][1].length).getValues(); };
  const ct = {};
  doc('ct', 60 * 40).forEach(r => (ct[r[0]] = ct[r[0]] || []).push({ ten: String(r[3]), pos: r[4], dt: r[5], bill: r[7] }));
  return { ok: true, ds: doc('ca', 60).reverse().map(r => ({ luc: new Date(r[1]).getTime(), nguoi: String(r[2]), ca: String(r[7] || ''), chenh: r[5], dong: ct[r[0]] || [] })) };
}
