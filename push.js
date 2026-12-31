/* push.js — إشعارات الموبايل · بناء 70
   بيضيف سطر «السماح بالإشعارات» في كارت الحساب، بياخد الإذن، بيسجّل الاشتراك عندنا،
   وبيخلي الـ service worker يعرض الإشعار لما ييجي push. مفيش سر على الموبايل:
   الاعتماد هو الاشتراك نفسه. */
(function () {
  var BUILD = '70';
  var API = 'https://script.google.com/macros/s/AKfycbzrYKx_bIqQ7LVhKuy0SOgO4HL5xOTkpz9PpuyvL6uVfkJ8KDf69wGe8-kZdOki7jMt/exec';
  var VAPID = 'BCsqSDrSgxo2ZKZRt7Q0-wlxPz-8h9M4k7m8RqREo0MHJzsOQGkOsTxopN-RyS7urVBA8VZ_Ckm0TGshxOHStpM';

  function supported() {
    return !!(window.navigator && navigator.serviceWorker && window.Notification && window.PushManager);
  }
  function role() {
    try { var r = window.W && window.W.actingRole ? window.W.actingRole() : ''; if (r) return r; } catch (_) {}
    try { if (document.querySelector('.office-strip')) return 'admin'; } catch (_) {}
    return 'supervisor';
  }
  function cred() {
    try { return window.W && window.W.credential ? window.W.credential(role()) : null; } catch (_) { return null; }
  }
  function bytes(s) {
    s = String(s).replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var raw = atob(s), out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }
  function call(args) {
    return new Promise(function (res, rej) {
      var cb = 'darPush' + Math.random().toString(36).slice(2);
      var el = document.createElement('script');
      var done = false;
      window[cb] = function (o) { done = true; try { delete window[cb]; } catch (_) {} try { el.remove(); } catch (_) {} res(o); };
      el.src = API + '?callback=' + cb + '&fn=apiPushSub&args=' + encodeURIComponent(JSON.stringify(args));
      el.onerror = function () { if (done) return; try { delete window[cb]; } catch (_) {} rej(new Error('net')); };
      document.head.appendChild(el);
      setTimeout(function () { if (done) return; try { delete window[cb]; } catch (_) {} rej(new Error('timeout')); }, 20000);
    });
  }
  function save(sub) {
    var c = cred();
    if (!c) return Promise.resolve();
    var j = sub.toJSON ? sub.toJSON() : { endpoint: sub.endpoint, keys: sub.options && sub.options.applicationServerKey ? {} : {} };
    return call([c, { endpoint: j.endpoint, keys: j.keys || {} }]).then(function (o) {
      if (o && o.ok === false) throw new Error(o.error || 'الاشتراك ما اتسجلش');
      return o;
    });
  }
  function setRow(box, text, btn) {
    box.textContent = '';
    var t = document.createElement('div');
    t.className = 'acct-meta';
    t.textContent = text;
    box.appendChild(t);
    if (btn) box.appendChild(btn);
  }
  function makeRow() {
    var box = document.createElement('div');
    box.id = 'dar-push-row';
    box.style.marginTop = '8px';
    if (!supported()) { setRow(box, 'الإشعارات مش مدعومة في المتصفح ده.'); return box; }
    var perm = Notification.permission;
    if (perm === 'granted') {
      setRow(box, 'الإشعارات مفعّلة على الجهاز ده · بناء ' + BUILD);
      navigator.serviceWorker.ready.then(function (reg) {
        reg.pushManager.getSubscription().then(function (s) { if (s) save(s).catch(function () {}); }).catch(function () {});
      }).catch(function () {});
      return box;
    }
    if (perm === 'denied') { setRow(box, 'الإشعارات مقفولة من إعدادات المتصفح · بناء ' + BUILD); return box; }
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'primary';
    b.textContent = 'السماح بالإشعارات';
    b.style.cssText = 'padding:11px 16px;border-radius:10px;border:0;background:#0a2a4d;color:#fff;font:600 15px Arial,sans-serif';
    b.onclick = function () {
      b.disabled = true;
      Notification.requestPermission().then(function (p) {
        if (p !== 'granted') { setRow(box, 'الإشعارات لسه مقفولة. افتحها من إعدادات الموقع في المتصفح.'); return; }
        return navigator.serviceWorker.ready.then(function (reg) {
          return reg.pushManager.getSubscription().then(function (s) {
            if (s) return s;
            return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(VAPID) });
          });
        }).then(function (s) { return save(s); }).then(function () {
          setRow(box, 'الإشعارات مفعّلة على الجهاز ده · بناء ' + BUILD);
        }).catch(function (e) {
          b.disabled = false;
          setRow(box, 'الإشعارات ما اتفعّلتش: ' + ((e && e.message) || e) + ' · بناء ' + BUILD, b);
        });
      }).catch(function () { b.disabled = false; });
    };
    setRow(box, '', b);
    return box;
  }
  function place() {
    try {
      var anchor = document.querySelector('.acct-name');
      if (!anchor) return;
      var card = anchor.parentElement;
      if (!card || card.querySelector('#dar-push-row')) return;
      card.appendChild(makeRow());
    } catch (_) {}
  }
  function boot() {
    place();
    try {
      var mo = new MutationObserver(function () { place(); });
      mo.observe(document.body, { childList: true, subtree: true });
      setTimeout(function () { try { mo.disconnect(); } catch (_) {} }, 60000);
    } catch (_) {}
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') place(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
