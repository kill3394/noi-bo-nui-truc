// THÔNG BÁO ĐIỆN THOẠI (Web Push) gửi thẳng tới các máy đã bật thông báo trong app tổng.
// Danh sách máy ở tab "Thông báo", không liên quan tới người viết ý kiến.
const TB_APP = 'https://so2nuitruc.github.io/noi-bo-nui-truc/';
const TB_MAY_TOI_DA = 200;
const TB_HOST = /^https:\/\/(fcm\.googleapis\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com)\//;
const locked_ = khoa_;

function tbDangKy_(sub) {
  const ep = String(sub.endpoint), p = String(sub.keys.p256dh), a = String(sub.keys.auth);
  if (ep.length > 1000 || !TB_HOST.test(ep) || ub64u_(a).length !== 16) return { ok: false };
  ecDiem_(ub64u_(p)); // khoá sai thì báo lỗi
  return khoa_(() => {
    const cu = dong_('may');
    if (cu.some(r => r[0] === ep)) return { ok: true };
    if (cu.length >= TB_MAY_TOI_DA) return { ok: false };
    tab_('may').appendRow([ep, "'" + p, "'" + a]);
    return { ok: true };
  });
}

// Gửi tới từng máy, trả về mã kết quả; máy đã gỡ app (404/410) thì xoá khỏi danh sách
function tbGui_(may, tin) {
  const khoa = tbKhoa_(), jwt = {}, chu = Utilities.newBlob(JSON.stringify(tin)).getBytes().map(b => b & 255);
  const codes = [], bo = {};
  for (let i = 0; i < may.length; i += 20) {
    const nhom = may.slice(i, i + 20);
    const reqs = nhom.map(r => {
      const goc = r[0].match(/^https:\/\/[^\/]+/)[0];
      jwt[goc] = jwt[goc] || tbJwt_(goc, khoa);
      return {
        url: r[0], method: 'post', contentType: 'application/octet-stream', muteHttpExceptions: true,
        headers: { TTL: '86400', Urgency: 'high', 'Content-Encoding': 'aes128gcm', Authorization: 'vapid t=' + jwt[goc] + ', k=' + b64u_(khoa.pub) },
        payload: sb_(tbMaHoa_(chu, ub64u_(r[1]), ub64u_(r[2])))
      };
    });
    UrlFetchApp.fetchAll(reqs).forEach((res, j) => {
      const c = res.getResponseCode();
      codes.push(c);
      if (c === 404 || c === 410) bo[nhom[j][0]] = true;
      else if (c >= 300) console.warn('Gửi thông báo lỗi ' + c + ': ' + res.getContentText().slice(0, 200));
    });
  }
  if (Object.keys(bo).length) locked_(() => {
    const s = tab_('may'), rows = s.getDataRange().getValues();
    for (let i = rows.length - 1; i > 0; i--) if (bo[rows[i][0]]) s.deleteRow(i + 1);
  });
  return codes;
}

// ---- Khoá và mã hoá theo chuẩn Web Push (RFC 8291, 8292). Khoá bí mật chỉ nằm trong thuộc tính của dự án ----
function tbKhoa_() {
  const props = PropertiesService.getScriptProperties();
  let d = props.getProperty('TB_KHOA');
  if (!d) {
    locked_(() => {
      d = props.getProperty('TB_KHOA');
      if (!d) { d = b64u_(tbKhoaMoi_()); props.setProperty('TB_KHOA', d); }
    });
  }
  const bytes = ub64u_(d);
  return { d: bytes, pub: ecPub_(bytes) };
}
function tbJwt_(goc, khoa) {
  const phan = o => b64u_(Utilities.newBlob(JSON.stringify(o)).getBytes());
  const dau = phan({ typ: 'JWT', alg: 'ES256' }) + '.' + phan({ aud: goc, exp: Math.floor(Date.now() / 1000) + 43200, sub: TB_APP });
  return dau + '.' + b64u_(ecKy_(sha_(Utilities.newBlob(dau).getBytes()), khoa.d));
}
function tbMaHoa_(chu, uaPub, auth, salt, d) {
  salt = salt || ngauNhien_().slice(0, 16);
  d = d || tbKhoaMoi_();
  const asPub = ecPub_(d), chung = so32_(ecNhan_(so_(d), ecDiem_(uaPub))[0]);
  const txt = s => s.split('').map(c => c.charCodeAt(0));
  const ikm = hkdf_(auth, chung, txt('WebPush: info\0').concat(uaPub, asPub), 32);
  const cek = hkdf_(salt, ikm, txt('Content-Encoding: aes128gcm\0'), 16);
  const nonce = hkdf_(salt, ikm, txt('Content-Encoding: nonce\0'), 12);
  return salt.concat([0, 0, 16, 0, 65], asPub, gcm_(cek, nonce, chu.concat([2])));
}

const sb_ = a => a.map(b => (b & 255) > 127 ? (b & 255) - 256 : b & 255);
const b64u_ = a => Utilities.base64EncodeWebSafe(sb_(a)).replace(/=+$/, '');
const ub64u_ = s => Utilities.base64DecodeWebSafe(s + '==='.slice((s.length + 3) % 4)).map(b => b & 255);
const sha_ = a => Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, sb_(a)).map(b => b & 255);
const hmac_ = (key, a) => Utilities.computeHmacSha256Signature(sb_(a), sb_(key)).map(b => b & 255);
const hkdf_ = (salt, ikm, info, n) => hmac_(hmac_(salt, ikm), info.concat([1])).slice(0, n);
const ngauNhien_ = () => sha_(Utilities.newBlob([1, 2, 3, 4].map(() => Utilities.getUuid()).join('')).getBytes());
const so_ = a => BigInt('0x' + a.map(b => (b + 256).toString(16).slice(1)).join(''));
const so32_ = n => n.toString(16).padStart(64, '0').match(/../g).map(h => parseInt(h, 16));

// Đường cong P-256
const N0 = BigInt(0), N1 = BigInt(1), N2 = BigInt(2), N3 = BigInt(3), N4 = BigInt(4), N8 = BigInt(8), N127 = BigInt(127);
const EC_P = BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff');
const EC_N = BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551');
const EC_B = BigInt('0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604b');
const EC_G = [BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'),
  BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5')];
const mod_ = (a, m) => { const r = a % m; return r < N0 ? r + m : r; };
function nghich_(a, m) {
  let [x, y, u, v] = [mod_(a, m), m, N1, N0];
  while (x > N1) { const q = y / x; [x, y, u, v] = [y - q * x, x, v - q * u, u]; }
  return mod_(u, m);
}
function ecDiem_(b) {
  const x = so_(b.slice(1, 33)), y = so_(b.slice(33));
  if (b[0] !== 4 || b.length !== 65 || x >= EC_P || y >= EC_P || mod_(y * y - x * x * x + N3 * x - EC_B, EC_P) !== N0) throw new Error('Khoá của máy không hợp lệ');
  return [x, y];
}
function ecNhan_(k, pt) { // toạ độ Jacobi, trả về điểm thường
  const P = EC_P, m = a => mod_(a, P);
  const doi = ([X, Y, Z]) => {
    const d = m(Z * Z), g = m(Y * Y), b = m(X * g), a = m(N3 * (X - d) * (X + d)), x = m(a * a - N8 * b);
    return [x, m(a * (N4 * b - x) - N8 * g * g), m(N2 * Y * Z)];
  };
  const cong = ([X, Y, Z]) => { // cộng với pt (Z = 1)
    const zz = m(Z * Z), h = m(pt[0] * zz - X), r = m(pt[1] * zz * Z - Y);
    if (h === N0) return r === N0 ? doi([X, Y, Z]) : null;
    const hh = m(h * h), hhh = m(h * hh), v = m(X * hh), x = m(r * r - hhh - N2 * v);
    return [x, m(r * (v - x) - Y * hhh), m(Z * h)];
  };
  let q = null;
  for (const bit of k.toString(2)) {
    if (q) q = doi(q);
    if (bit === '1') q = q ? cong(q) : [pt[0], pt[1], N1];
  }
  const zi = nghich_(q[2], P), z2 = m(zi * zi);
  return [m(q[0] * z2), m(q[1] * z2 * zi)];
}
function ecPub_(d) { const q = ecNhan_(so_(d), EC_G); return [4].concat(so32_(q[0]), so32_(q[1])); }
function tbKhoaMoi_() { return so32_(so_(ngauNhien_()) % (EC_N - N1) + N1); }
function ecKy_(hash, d) {
  const k = so_(hmac_(d, hash.concat(ngauNhien_()))) % (EC_N - N1) + N1;
  const r = mod_(ecNhan_(k, EC_G)[0], EC_N), s = mod_(nghich_(k, EC_N) * (so_(hash) + r * so_(d)), EC_N);
  return so32_(r).concat(so32_(s));
}

// AES-128-GCM
function aes_(key) {
  const x2 = a => (a << 1 ^ (a & 128 ? 283 : 0)) & 255, S = [];
  for (let p = 1, q = 1, i = 0; i < 255; i++) {
    p = p ^ x2(p);
    q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 255; if (q & 128) q ^= 9;
    S[p] = (q ^ (q << 1 | q >> 7) ^ (q << 2 | q >> 6) ^ (q << 3 | q >> 5) ^ (q << 4 | q >> 4)) & 255 ^ 99;
  }
  S[0] = 99;
  const w = key.slice();
  for (let i = 16, rc = 1; i < 176; i += 4) {
    let t = w.slice(i - 4, i);
    if (i % 16 === 0) { t = [S[t[1]] ^ rc, S[t[2]], S[t[3]], S[t[0]]]; rc = x2(rc); }
    for (let j = 0; j < 4; j++) w[i + j] = w[i + j - 16] ^ t[j];
  }
  return blk => {
    let s = blk.map((b, i) => b ^ w[i]);
    for (let r = 1; r <= 10; r++) {
      const t = s.map((_, i) => S[s[(i + 4 * (i % 4)) % 16]]);
      s = t.map((b, i) => {
        if (r === 10) return b ^ w[160 + i];
        const c = i - i % 4, n = j => t[c + (i + j) % 4];
        return x2(b) ^ x2(n(1)) ^ n(1) ^ n(2) ^ n(3) ^ w[16 * r + i];
      });
    }
    return s;
  };
}
function gcm_(key, iv, chu) {
  const E = aes_(key), so16 = a => so_(a.concat(Array(16 - a.length).fill(0)));
  const H = so_(E(Array(16).fill(0))), R = BigInt(225) << BigInt(120);
  const ks = n => E(iv.concat([n >>> 24, n >>> 16 & 255, n >>> 8 & 255, n & 255]));
  const nhan = x => { let z = N0, v = H; for (let i = N127; i >= N0; i--) { if (x >> i & N1) z ^= v; v = v & N1 ? v >> N1 ^ R : v >> N1; } return z; };
  const out = [];
  let g = N0;
  for (let i = 0; i < chu.length; i += 16) {
    const k = ks(i / 16 + 2), c = chu.slice(i, i + 16).map((b, j) => b ^ k[j]);
    c.forEach(b => out.push(b));
    g = nhan(g ^ so16(c));
  }
  g = nhan(g ^ BigInt(chu.length * 8));
  const t = E(iv.concat([0, 0, 0, 1]));
  return out.concat(so32_(g).slice(16).map((b, i) => b ^ t[i]));
}
