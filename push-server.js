// ===== DAR PUSH: VAPID sender, no payload, no third party =====
// The push carries nothing. The service worker wakes and fetches the notice.
var PUSH = (typeof PUSH === 'object' && PUSH) ? PUSH : {};

// --- field constants ---
PUSH.P = BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff');
PUSH.A = PUSH.P - BigInt(3);
PUSH.GX = BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296');
PUSH.GY = BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5');
PUSH.N = BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551');

PUSH.mod = function (x, m) { var r = x % m; return r < 0n ? r + m : r; };

PUSH.inv = function (x, m) {
  var r0 = PUSH.mod(x, m), r1 = m, s0 = BigInt(1), s1 = BigInt(0);
  while (r1 !== 0n) { var q = r0 / r1; var t = r0 - q * r1; r0 = r1; r1 = t; t = s0 - q * s1; s0 = s1; s1 = t; }
  if (r0 !== 1n) throw new Error('PUSH inv');
  return PUSH.mod(s0, m);
};

PUSH.addPt = function (p1, p2) {
  if (!p1) return p2;
  if (!p2) return p1;
  if (p1[0] === p2[0]) {
    if (PUSH.mod(p1[1] + p2[1], PUSH.P) === 0n) return null;
    var l = PUSH.mod(BigInt(3) * p1[0] * p1[0] + PUSH.A, PUSH.P) * PUSH.inv(PUSH.mod(BigInt(2) * p1[1], PUSH.P), PUSH.P) % PUSH.P;
    var x = PUSH.mod(l * l - BigInt(2) * p1[0], PUSH.P);
    return [x, PUSH.mod(l * (p1[0] - x) - p1[1], PUSH.P)];
  }
  var l2 = PUSH.mod(p2[1] - p1[1], PUSH.P) * PUSH.inv(PUSH.mod(p2[0] - p1[0], PUSH.P), PUSH.P) % PUSH.P;
  var x2 = PUSH.mod(l2 * l2 - p1[0] - p2[0], PUSH.P);
  return [x2, PUSH.mod(l2 * (p1[0] - x2) - p1[1], PUSH.P)];
};

PUSH.mulPt = function (k, pt) {
  var r = null, q = pt;
  while (k > 0n) { if (k & 1n) r = PUSH.addPt(r, q); q = PUSH.addPt(q, q); k >>= 1n; }
  return r;
};

PUSH.toBytes = function (v, len) { var o = new Array(len); for (var i = len - 1; i >= 0; i--) { o[i] = Number(v & BigInt(255)); v >>= 8n; } return o; };
PUSH.fromBytes = function (b) { var v = 0n; for (var i = 0; i < b.length; i++) v = (v << 8n) + BigInt(b[i] & 255); return v; };
PUSH.u8 = function (b) { var o = new Array(b.length); for (var i = 0; i < b.length; i++) o[i] = b[i] & 255; return o; };
PUSH.utf8 = function (s) { return PUSH.u8(Utilities.newBlob(s).getBytes()); };
PUSH.sha = function (b) { return PUSH.u8(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, b)); };
PUSH.hmac = function (b, k) { return PUSH.u8(Utilities.computeHmacSha256Signature(b, k)); };
PUSH.b64u = function (b) { return Utilities.base64EncodeWebSafe(PUSH.u8(b)).replace(/=+$/, ''); };

// --- deterministic nonce (RFC 6979) and the signature itself ---
PUSH.rfc6979 = function (d, h1) {
  var x = PUSH.toBytes(d, 32), h = PUSH.toBytes(PUSH.mod(PUSH.fromBytes(h1), PUSH.N), 32);
  var V = [], K = [], i;
  for (i = 0; i < 32; i++) { V.push(1); K.push(0); }
  K = PUSH.hmac(V.concat([0]).concat(x).concat(h), K); V = PUSH.hmac(V, K);
  K = PUSH.hmac(V.concat([1]).concat(x).concat(h), K); V = PUSH.hmac(V, K);
  for (;;) {
    V = PUSH.hmac(V, K);
    var k = PUSH.fromBytes(V);
    if (k > 0n && k < PUSH.N) return k;
    K = PUSH.hmac(V.concat([0]), K); V = PUSH.hmac(V, K);
  }
};

PUSH.signEs256 = function (d, msg) {
  var h1 = PUSH.sha(msg);
  var k = PUSH.rfc6979(d, h1);
  var R = PUSH.mulPt(k, [PUSH.GX, PUSH.GY]);
  var r = PUSH.mod(R[0], PUSH.N);
  var s = PUSH.mod(PUSH.inv(k, PUSH.N) * (PUSH.fromBytes(h1) + r * d), PUSH.N);
  if (s > PUSH.N / 2n) s = PUSH.N - s;
  return PUSH.toBytes(r, 32).concat(PUSH.toBytes(s, 32));
};

// --- keys and the vapid token ---
PUSH.prop = function (k) { return PropertiesService.getScriptProperties().getProperty(k); };

PUSH.privD = function () {
  var j = JSON.parse(PUSH.prop('VAPID_JWK'));
  return PUSH.fromBytes(PUSH.u8(Utilities.base64DecodeWebSafe(j.d)));
};

PUSH.jwt = function (aud) {
  var h = PUSH.b64u(PUSH.utf8(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  var exp = Math.floor(Date.now() / 1000) + 12 * 3600;
  var p = PUSH.b64u(PUSH.utf8(JSON.stringify({ aud: aud, exp: exp, sub: PUSH.prop('VAPID_SUBJECT') || 'mailto:caralsh24@gmail.com' })));
  var input = h + '.' + p;
  return input + '.' + PUSH.b64u(PUSH.signEs256(PUSH.privD(), PUSH.utf8(input)));
};

// --- subscriptions (script properties, never the sheet) ---
PUSH.subs = function () { try { return JSON.parse(PUSH.prop('PUSH_SUBS') || '[]'); } catch (e) { return []; } };
PUSH.saveSubs = function (list) { PropertiesService.getScriptProperties().setProperty('PUSH_SUBS', JSON.stringify(list.slice(-40))); };

PUSH.addSub = function (sub, who) {
  if (!sub || !sub.endpoint) return { ok: false, error: 'NO_ENDPOINT' };
  var list = PUSH.subs(), found = false;
  for (var i = 0; i < list.length; i++) {
    if (list[i].endpoint === sub.endpoint) { list[i].keys = sub.keys; list[i].who = who || list[i].who; found = true; }
  }
  if (!found) list.push({ endpoint: sub.endpoint, keys: sub.keys, who: who || '', at: new Date().toISOString() });
  PUSH.saveSubs(list);
  return { ok: true, count: list.length };
};

// --- one empty push per subscription ---
PUSH.sendAll = function (tag) {
  var list = PUSH.subs(), out = [], pub = PUSH.prop('VAPID_PUBLIC') || '';
  for (var i = 0; i < list.length; i++) {
    var s = list[i];
    try {
      var host = (s.endpoint.match(/^https:\/\/([^\/]+)/) || [])[1] || '';
      var tok = PUSH.jwt('https://' + host);
      var res = UrlFetchApp.fetch(s.endpoint, {
        method: 'post',
        contentType: 'application/octet-stream',
        payload: '',
        headers: { 'Authorization': 'vapid t=' + tok + ',k=' + pub, 'TTL': '300', 'Urgency': 'normal' },
        muteHttpExceptions: true
      });
      var code = res.getResponseCode();
      var hd = res.getAllHeaders ? res.getAllHeaders() : {};
      var loc = (hd.Location || hd.location || '') + '';
      out.push({ code: code, ok: code === 201 || code === 200, id: loc.slice(loc.lastIndexOf('/') + 1), body: String(res.getContentText() || '').slice(0, 160) });
      if (code === 404 || code === 410) { list.splice(i, 1); i--; }
    } catch (e) {
      out.push({ code: 0, ok: false, body: String(e).slice(0, 160) });
    }
  }
  PUSH.saveSubs(list);
  if (tag) PropertiesService.getScriptProperties().setProperty('PUSH_LAST', String(tag));
  return out;
};

// Self-test from the editor: sends only to stored subscriptions, touches no notice.
function pushTest_() {
  var r = PUSH.sendAll('selftest');
  Logger.log('PUSHTEST=' + JSON.stringify(r));
  return r;
}
