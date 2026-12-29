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
