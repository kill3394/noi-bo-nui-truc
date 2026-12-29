// Danh sách nhân sự cho màn hình "Bạn là ai" của app tổng: đọc thẳng file Lịch làm, chỉ trả họ tên, bỏ QL và GS.
// Lấy tab tuần này và tab tuần kế tiếp (nếu đã có) để người mới vào cũng có tên. Dùng lại cách đọc lịch trong Mã.gs
function doPost(e) {
  let out = { ok: false };
  try {
    if (JSON.parse(e.postData.contents).type === 'nhansu') out = { ok: true, ten: nhanSu_() };
  } catch (err) { console.error(err); }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
function nhanSu_() {
  const cache = CacheService.getScriptCache(), hit = cache.get('nhansu');
  if (hit) return JSON.parse(hit);
  const tabs = weekTabs_(SpreadsheetApp.openById(CFG.SCHEDULE_ID)), nay = weekTab_(tabs), ten = [], co = {};
  const sau = tabs.filter(n => tabMs_(n) > tabMs_(nay)).sort((a, b) => tabMs_(a) - tabMs_(b))[0];
  [nay, sau].filter(Boolean).forEach((tab, i) => {
    let staff = [];
    try { staff = readTab_(tab).staff; } catch (err) { if (!i) throw err; } // tab tuần sau có thể đang làm dở
    staff.forEach(p => {
      const k = p.name.normalize('NFC').replace(/\s+/g, ' ').toLowerCase();
      if (co[k] || /^(QL|GS)/i.test(String(p.role).trim())) return;
      co[k] = 1; ten.push(p.name);
    });
  });
  const cuoi = s => s.trim().split(/\s+/).pop(); // xếp theo tên gọi
  ten.sort((a, b) => cuoi(a).localeCompare(cuoi(b), 'vi') || a.localeCompare(b, 'vi'));
  cache.put('nhansu', JSON.stringify(ten), 600);
  return ten;
}
