// Tem dán trong ngày (giờ dán nằm trong mã tem), để báo cáo chỉ ra tem nào chưa có ảnh
function anhViec_(ngay) {
  const s = SpreadsheetApp.openById(ANH_SHEET).getSheetByName('Tem'), f = (d, k) => Utilities.formatDate(new Date(d), ANH_TZ, k);
  if (!s) return [];
  return s.getDataRange().getValues().slice(1).map(r => {
    const id = String(r[0]), n = id.indexOf('-') < 0 ? parseInt(id.slice(0, 8), 36) : 0;
    return { r: r, id: id, luc: n > 17e11 && n < Date.now() + 864e5 ? n : new Date(r[4]).getTime() };
  }).filter(x => x.id && x.luc && f(x.luc, 'yyyy-MM-dd') === ngay)
    .map(x => ({ m: x.id, t: String(x.r[2]), k: String(x.r[3]), p: 'Dán ' + f(x.luc, 'HH:mm') + ', hạn ' + f(x.r[5], 'HH:mm dd/MM'), s: String(x.r[8]) }));
}
