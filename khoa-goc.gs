function wk_(v){return String(v)}
function js_(t) { try { return JSON.parse(t); } catch (e) { return null; } }
function rows_(n) { return B[n].map(r => r.slice()); }
function get_(n, id) { const r = rows_(n).find(x => x[0] === id); return r ? JSON.parse(r[2]) : null; }
function put_(n, id, w, obj) { const i = B[n].findIndex(r => r[0] === id), row = [id, w, JSON.stringify(obj)]; if (i < 0) B[n].push(row); else B[n][i] = row; }
function bump_() { V.v++; }
const pin_ = the => the === 'the';
function write_(path, json, pin, lc) {
  const parts = String(path).split('/'), kind = parts[0], id = parts[1], obj = JSON.parse(json);
  if (!/^[\w.-]+$/.test(id || '')) throw new Error('Đường dẫn không hợp lệ');
  if (kind !== 'prog' && !pin_(pin)) throw new Error('Sai mã PIN');
  if (kind === 'prog') {
    const m = id.match(/^(\d{4}-\d{2}-\d{2})_v3_(\d)_/);
    if (m) {
      const k = m[1] + '_v3_' + m[2];
      const L = lc ? (k in lc ? lc[k] : (lc[k] = get_('lock', k))) : get_('lock', k);
      if (L && L.locked) throw new Error('Ngày đã khóa');
    }
    if (obj.ok) conKiem_(id, lc || {});
    put_('prog', id, obj.w || '', obj);
  } else if (kind === 'lock') put_('lock', id, obj.w || '', obj);
  else if (kind === 'plan') put_('plan', id, obj.start || '', obj);
  else throw new Error('Đường dẫn không hợp lệ');
}
function conKiem_(){}
