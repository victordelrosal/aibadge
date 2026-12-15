/* The one fiveinnolabs account on Darren Byrne's AI Automation hub (30 Nov 2026, /federated-access). Adapted from
   NCI-Main_Misc/AI-Trends-Panel-2026-12-01/db-account.js (itself from Parents Ask, DoesAIknow, book, XΔ, Pentaborgs and AI
   Badge's account-card.js), restyled to the hub's SAIBL tokens (light and dark). Firebase compat SDK on ai-badge-2026;
   Google and email sign in directly, LinkedIn through the aireckon.ing broker (linkedin-signin.js); ways in, level gem
   and XP from aireckon.ing/fil/account.js. Signed out, the header shows "Secure your hub", which opens the sign-in
   sheet (LinkedIn first). XP: the baseline (daily sign-in, first visit) through filXp.hello; the hub's own act waits
   for a server (see LOG in the DarrenByrne memory).

   Exposes window.dbAuth: user, ready, idToken(), signInBlock(), onChange(fn), signOut(), openSignIn(). */
(function () {
  var TAG = {
    google: '<svg viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.2z"/><path fill="#FBBC05" d="M10.6 28.5c-.5-1.4-.8-2.9-.8-4.5s.3-3.1.8-4.5l-7.9-6.2C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24"><path fill="#fff" d="M2.6 8.3h4.3V22H2.6zM4.8 1.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM9.5 8.3h4.1v1.9c.6-1.1 2-2.2 4.1-2.2 4.4 0 5.2 2.9 5.2 6.6V22h-4.3v-6.7c0-1.6 0-3.6-2.2-3.6s-2.6 1.7-2.6 3.5V22H9.5z"/></svg>',
    apple: '<svg viewBox="0 0 24 24"><path fill="#022b55" d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.3-.9-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.3.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4zM13.9 5c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5z"/></svg>',
    email: '<svg viewBox="0 0 24 24" fill="none" stroke="#022b55" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.8 7.2 12 13l8.2-5.8"/></svg>'
  };
  var NAME = { google: 'Google', linkedin: 'LinkedIn', apple: 'Apple', email: 'email' };
  var LI_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>';
  var G_ICON = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">' + TAG.google.replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg>';
  var F = 'var(--f-body),system-ui,sans-serif', D = 'var(--f-display),system-ui,sans-serif';
  var CSS = [
    '.db-me{position:relative;width:40px;height:40px;padding:2px;border-radius:50%;border:1.5px solid var(--line-2);background:var(--glass-2);flex:none;cursor:pointer;transition:border-color .15s,box-shadow .15s}',
    '.db-me:hover{border-color:rgb(var(--accent));box-shadow:var(--shadow)}.db-me:focus-visible{outline:2px solid rgb(var(--accent));outline-offset:2px}',
    '.db-me img,.db-me .db-ini,.db-av img,.db-av .db-ini{width:100%;height:100%;border-radius:50%;object-fit:cover;display:grid;place-items:center;background:var(--bg-wash);color:var(--ink);font:600 15px/1 ' + D + '}',
    '.db-tag{position:absolute;right:-3px;bottom:-3px;width:16px;height:16px;border-radius:50%;display:grid;place-items:center;background:#fff;box-shadow:0 0 0 2px var(--bg);pointer-events:none}',
    '.db-tag svg{width:10px;height:10px;display:block}.db-tag.linkedin{background:#0A66C2}.db-tag.linkedin svg{width:9px;height:9px}',
    '.db-secure{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 16px 0 12px;border-radius:999px;border:1px solid rgba(var(--gold),.55);background:rgba(var(--gold),.1);color:var(--ink);cursor:pointer;font:600 13.5px/1 ' + F + ';white-space:nowrap}',
    '.db-secure:hover{background:rgba(var(--gold),.18)}.db-secure svg{width:16px;height:16px;stroke:var(--gold-hex);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '@media (max-width:720px){.db-secure span{display:none}.db-secure{padding:0 11px}}',
    '.db-card{position:fixed;z-index:70;top:86px;right:clamp(12px,3vw,48px);width:min(380px,calc(100vw - 24px));max-height:calc(100vh - 100px);overflow:auto;padding:20px;border-radius:20px;color:var(--ink);',
    '  background:var(--glass-2);border:1px solid var(--line-2);box-shadow:var(--shadow-h);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);transform-origin:top right;animation:db-in .18s ease-out}',
    '@keyframes db-in{from{opacity:0;transform:translateY(-6px) scale(.98)}to{opacity:1;transform:none}}',
    '@media (prefers-reduced-motion:reduce){.db-card{animation:none}}',
    '.db-card[hidden]{display:none}',
    '.db-card .db-k{font:500 11px/1.4 var(--f-mono);letter-spacing:.16em;text-transform:uppercase;color:var(--gold-hex);margin:0 0 6px}',
    '.db-card h3{font:500 22px/1.2 ' + D + ';margin:0 0 8px}.db-card p.db-why{margin:0 0 16px;font:400 14px/1.5 ' + F + ';color:var(--ink-2)}',
    '.db-head{display:flex;align-items:center;gap:12px;padding-bottom:14px;margin-bottom:14px;border-bottom:1px solid var(--line);min-width:0}',
    '.db-head .db-av{position:relative;flex:none;width:48px;height:48px}.db-head .db-tag{width:18px;height:18px}.db-head .db-tag svg{width:11px;height:11px}',
    '.db-nm{display:flex;align-items:center;gap:8px;min-width:0}.db-nm fil-level{flex:none}',
    '.db-head b{display:block;font:600 17px/1.25 ' + D + ';overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.db-head small{display:block;font:400 13px/1.4 ' + F + ';color:var(--ink-3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.db-head > div:last-child{min-width:0}',
    '.db-card fil-ways{--fil-ink:var(--ink);--fil-muted:var(--ink-3);--fil-line:var(--line);--fil-accent:var(--accent-hex);--fil-accent-ink:#fff;--fil-chip:rgba(var(--accent),.08);--fil-bad:#c0392b;--fil-font:' + F + '}',
    '.db-out{display:block;width:100%;margin-top:14px;height:42px;border-radius:999px;cursor:pointer;border:1px solid var(--line-2);background:transparent;font:500 14px/1 ' + F + ';color:var(--ink)}',
    '.db-out:hover{background:var(--bg-wash)}',
    '.db-ways{display:grid;gap:0}',
    '.db-btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:50px;margin-bottom:8px;border-radius:999px;cursor:pointer;font:600 15.5px/1 ' + F + ';transition:background .12s,transform .12s,filter .12s}',
    '.db-btn:active{transform:scale(.985)}.db-btn:focus-visible{outline:2px solid rgb(var(--accent));outline-offset:3px}',
    '.db-btn.li{background:#0A66C2;color:#fff;border:0;box-shadow:0 10px 24px rgba(10,102,194,.28)}.db-btn.li:hover{background:#0b74dc}',
    '.db-btn.g{height:46px;background:#fff;color:#1f1f1f;border:1px solid var(--line-2);font-weight:500;font-size:15px}.db-btn.g:hover{filter:brightness(.97)}',
    '.db-btn[disabled]{opacity:.6;cursor:default}',
    '.db-ways [hidden]{display:none!important}',
    '.db-more>summary{cursor:pointer;list-style:none;text-align:center;padding:6px 0 2px;font:400 13.5px/1.4 ' + F + ';color:var(--ink-3);text-decoration:underline;text-underline-offset:3px}',
    '.db-more>summary::-webkit-details-marker{display:none}.db-more>summary:hover{color:var(--ink)}.db-more[open]>summary{margin-bottom:10px}',
    '.db-email{display:flex;gap:6px}',
    '.db-email input{flex:1;min-width:0;height:46px;border:1px solid var(--line-2);border-radius:999px;padding:0 16px;font:400 16px/1 ' + F + ';color:var(--ink);background:var(--glass)}',
    '.db-email input:focus{outline:none;border-color:rgb(var(--accent))}',
    '.db-email button{flex:none;height:46px;padding:0 16px;border-radius:999px;border:0;background:var(--bg-wash);color:var(--ink);cursor:pointer;font:500 14px/1 ' + F + '}',
    '.db-email button[disabled]{opacity:.6}',
    '.db-msg{margin-top:8px;font:400 14px/1.45 ' + F + ';color:#c0392b}.db-msg.ok{color:#1e8a4c}.db-msg:empty{display:none}',
    '.db-who{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:16px;background:var(--bg-wash)}',
    '.db-who .db-av{position:relative;flex:none;width:40px;height:40px}',
    '.db-who .db-wt{min-width:0;flex:1;font:400 14px/1.35 ' + F + ';color:var(--ink-2)}',
    '.db-who .db-wt b{display:block;color:var(--ink);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.db-who button{flex:none;background:none;border:0;padding:6px;font:500 13px/1.2 ' + F + ';color:var(--ink-3);text-decoration:underline;text-underline-offset:3px;cursor:pointer}'
  ].join('\n');

  var slot, me, secure, card, ways, user = null, via = '', level = null, listeners = [], blocks = [], prov = { google: true, email: true, apple: false, linkedin: true };
  var readyRes, ready = new Promise(function (r) { readyRes = r; });
  var EMAIL_KEY = 'db-email';

  function photo(u) {
    if (u && u.photoURL && /^https:\/\//.test(u.photoURL)) {
      var im = document.createElement('img'); im.alt = ''; im.referrerPolicy = 'no-referrer'; im.src = u.photoURL;
      im.addEventListener('error', function () { im.replaceWith(initial(u)); });
      return im;
    }
    return initial(u);
  }
  function initial(u) {
    var d = document.createElement('span'); d.className = 'db-ini';
    d.textContent = ((u && (u.displayName || u.email)) || '?').trim().charAt(0).toUpperCase();
    return d;
  }
  function tag(p) {
    if (!TAG[p]) return null;
    var t = document.createElement('span'); t.className = 'db-tag ' + p; t.innerHTML = TAG[p];
    return t;
  }
  function avatar() { var a = document.createElement('span'); a.className = 'db-av'; a.append.apply(a, [photo(user), tag(via)].filter(Boolean)); return a; }
  function leaving() { try { if (window.dbBeforeLeave) window.dbBeforeLeave(); } catch (e) {} }

  /* one sign-in block: "Continue with LinkedIn" alone at the top, solid #0A66C2; Google and email under the quiet
     "Other ways to sign in" (Victor, 3 Oct 2026), opened when LinkedIn is off. Signed in, it shows who and a way out. */
  function signInBlock() {
    var el = document.createElement('div'); el.className = 'db-ways';
    el.innerHTML = '<div class="db-out-of"><button class="db-btn li" type="button">' + LI_ICON + 'Continue with LinkedIn</button>' +
      '<details class="db-more"><summary>Other ways to sign in</summary>' +
      '<button class="db-btn g" type="button">' + G_ICON + 'Continue with Google</button>' +
      '<div class="db-email"><input type="email" placeholder="your@email.com" autocomplete="email" aria-label="Email for a sign-in link"><button type="button">Email me a link</button></div>' +
      '</details></div><div class="db-in" hidden></div><div class="db-msg" role="status"></div>';
    var msg = el.querySelector('.db-msg'), more = el.querySelector('.db-more'), outOf = el.querySelector('.db-out-of'), inn = el.querySelector('.db-in');
    var say = function (t, ok) { msg.textContent = t || ''; msg.classList.toggle('ok', !!ok); };
    el.say = say;
    var apply = function () {
      var noLi = typeof signInWithLinkedIn !== 'function' || prov.linkedin !== true;
      el.querySelector('.db-btn.li').hidden = noLi;
      more.querySelector('summary').hidden = noLi; if (noLi) more.open = true;
      el.querySelector('.db-btn.g').hidden = prov.google === false;
      el.querySelector('.db-email').hidden = prov.email === false;
      outOf.hidden = !!user; inn.hidden = !user;
      if (user) {
        var wt = document.createElement('span'); wt.className = 'db-wt';
        var b = document.createElement('b'); b.textContent = user.displayName || user.email || 'Your account';
        wt.append('Signed in' + (via ? ' with ' + NAME[via] : ''), b);
        var x = document.createElement('button'); x.type = 'button'; x.textContent = 'Not you? Sign out';
        x.addEventListener('click', function () { firebase.auth().signOut(); });
        var w = document.createElement('div'); w.className = 'db-who'; w.append(avatar(), wt, x);
        inn.replaceChildren(w);
      } else inn.replaceChildren();
    };
    el.apply = apply; apply(); blocks.push(el);
    el.querySelector('.db-btn.li').addEventListener('click', function () { say(''); leaving(); signInWithLinkedIn(); });
    el.querySelector('.db-btn.g').addEventListener('click', function () {
      say('');
      var p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
      firebase.auth().signInWithPopup(p).catch(function (e) {
        if (e && (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request')) return;
        say(e && e.code === 'auth/popup-blocked' ? 'Your browser blocked the Google window. Allow pop-ups for this site and try again.'
          : e && e.code === 'auth/unauthorized-domain' ? 'Google sign-in is not switched on for this site yet. Continue with LinkedIn instead.'
          : 'Google sign-in did not go through. Please try again.');
      });
    });
    var send = function () {
      var inp = el.querySelector('.db-email input'), btn = el.querySelector('.db-email button'), email = (inp.value || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { say('That email does not look right.'); inp.focus(); return; }
      btn.disabled = true; say('');
      leaving();
      firebase.auth().sendSignInLinkToEmail(email, { url: location.origin + location.pathname + '?signin=email', handleCodeInApp: true }).then(function () {
        try { localStorage.setItem(EMAIL_KEY, email); } catch (x) {}
        say('Link sent to ' + email + '. Open it on this device to finish. Check spam if it is not there in a minute.', true);
      }).catch(function (x) {
        say(x && (x.code === 'auth/unauthorized-continue-uri' || x.code === 'auth/unauthorized-domain') ? 'Email sign-in is not switched on for this site yet. Continue with LinkedIn instead.' : 'The link could not be sent. Please try again.');
      }).then(function () { btn.disabled = false; });
    };
    el.querySelector('.db-email button').addEventListener('click', send);
    el.querySelector('.db-email input').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); send(); } });
    return el;
  }

  function paint() {
    blocks.forEach(function (b) { if (b.isConnected && b.apply) b.apply(); });
    if (!slot) return;
    if (!user) { slot.replaceChildren(secure); if (!card.hidden && !card.dataset.signin) closeCard(); return; }
    if (card.dataset.signin) { delete card.dataset.signin; closeCard(); }
    me.replaceChildren.apply(me, [photo(user), tag(via)].filter(Boolean));
    var said = 'Your account' + (via ? ', signed in with ' + NAME[via] : '');
    me.title = said; me.setAttribute('aria-label', said);
    slot.replaceChildren(me);
  }
  function openSignIn() {
    var head = card.querySelector('.db-head');
    head.replaceChildren(); head.hidden = true;
    var intro = document.createElement('div');
    intro.innerHTML = '<p class="db-k">Secure your hub</p><h3>Make this hub yours</h3><p class="db-why">Sign in with LinkedIn or Google to tie this hub to your own fiveinnolabs account. I then lock it, so only the two of us can open it.</p>';
    var blk = signInBlock(); intro.append(blk);
    ways.hidden = true; card.querySelector('.db-out').hidden = true;
    card.querySelector('.db-signin').replaceChildren(intro); card.dataset.signin = '1';
    card.hidden = false;
  }
  function openCard() {
    if (!user) return openSignIn();
    delete card.dataset.signin; card.querySelector('.db-signin').replaceChildren();
    card.querySelector('.db-head').hidden = false; ways.hidden = false; card.querySelector('.db-out').hidden = false;
    var head = card.querySelector('.db-head'), txt = document.createElement('div');
    var b = document.createElement('b'); b.textContent = user.displayName || 'Your account';
    var s = document.createElement('small'); s.textContent = user.email || '';
    var nm = document.createElement('span'); nm.className = 'db-nm'; nm.append(b);
    var lv = document.createElement('fil-level'); lv.setAttribute('level', level || 0); nm.append(lv);
    lv.setAttribute('mine', ''); if (window.filXp && filXp.total != null) lv.setAttribute('xp', filXp.total);
    txt.append(nm, s); head.replaceChildren(avatar(), txt);
    card.hidden = false; me.setAttribute('aria-expanded', 'true');
    if (ways.isConnected && ways.refresh) ways.refresh();
  }
  function closeCard(back) {
    if (!card || card.hidden || (ways && ways.busy)) return;
    card.hidden = true; me.setAttribute('aria-expanded', 'false'); delete card.dataset.signin;
    if (back) me.focus();
  }

  // Check only the sign-in methods, without fetching badges or opening the card.
  var notice = document.querySelector('.pbar'), noticeRequest = 0;
  function showNotice(message) {
    if (!notice) return;
    notice.querySelector('button').textContent = message;
    notice.hidden = !message;
  }
  async function checkConnections() {
    var request = ++noticeRequest;
    if (!user) return showNotice('Sign in to your account');
    if (!ways.call) return;
    try {
      var data = await ways.call('/identities');
      if (request !== noticeRequest || !data.methods) return;
      var google = !!data.methods.google || data.current === 'google';
      var linkedin = !!data.methods.linkedin || data.current === 'linkedin';
      if (google && linkedin) return showNotice('');
      showNotice(google ? 'Connect LinkedIn' :
        linkedin ? 'Connect Google' : 'Connect Google or LinkedIn to your account.');
    } catch (e) {
      // Unknown connection status is not evidence that a provider is missing.
      if (request === noticeRequest) showNotice('');
    }
  }

  function mount() {
    slot = document.getElementById('acctSlot'); if (!slot) return false;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    me = document.createElement('button'); me.type = 'button'; me.className = 'db-me';
    me.setAttribute('aria-haspopup', 'dialog'); me.setAttribute('aria-expanded', 'false');
    me.addEventListener('click', function (e) { e.stopPropagation(); card.hidden ? openCard() : closeCard(true); });
    card = document.createElement('div'); card.className = 'db-card'; card.hidden = true;
    card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Your account');
    card.innerHTML = '<div class="db-signin"></div><div class="db-head"></div>';
    secure = document.createElement('button'); secure.type = 'button'; secure.className = 'db-secure';
    secure.innerHTML = '<svg viewBox="0 0 24 24"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg><span>Secure your hub</span>';
    secure.addEventListener('click', function (e) { e.stopPropagation(); card.hidden ? openSignIn() : closeCard(); });
    ways = document.createElement('fil-ways'); ways.setAttribute('auth', 'firebase'); 
    ways.idToken = function () { return user ? user.getIdToken() : Promise.resolve(null); };
    ways.connectGoogle = function () {
      return user.linkWithPopup(new firebase.auth.GoogleAuthProvider()).then(function () { return user.reload(); });
    };
    if (notice) notice.querySelector('button').addEventListener('click', function (event) {
      event.stopPropagation();
      openCard();
    });
    ways.addEventListener('fil-ways', function (e) {
      // A link can change while the account level stays the same.
      if (user && !ways.failed) checkConnections();
      var l = e.detail && e.detail.level; if (l === level) return; level = l || null;
      var lv = card.querySelector('.db-nm fil-level'); if (lv) lv.setAttribute('level', level || 0);
    });
    var out = document.createElement('button'); out.type = 'button'; out.className = 'db-out'; out.textContent = 'Sign out';
    out.addEventListener('click', function () { firebase.auth().signOut(); });
    card.append(ways, out);
    card.addEventListener('click', function (e) { e.stopPropagation(); });
    document.body.append(card);
    document.addEventListener('click', function () { closeCard(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeCard(true); });
    return true;
  }

  window.dbAuth = {
    get user() { return user; },
    ready: ready,
    idToken: function () { return user ? user.getIdToken() : Promise.resolve(null); },
    signInBlock: function () { var b = signInBlock(); return b; },
    onChange: function (fn) { listeners.push(fn); fn(user); },
    signOut: function () { return firebase.auth().signOut(); },
    openSignIn: function () { if (card) openSignIn(); }
  };

  /* which providers are on (Apple is off until it is configured), from the broker's public config */
  fetch('https://aireckon.ing/api/auth/config').then(function (r) { return r.ok ? r.json() : null; }).then(function (c) {
    if (!c || !c.providers) return; prov = c.providers; blocks.forEach(function (b) { if (b.apply) b.apply(); });
  }).catch(function () {});

  /* the email link coming back: finish the sign-in, then tidy the address */
  function finishEmailLink() {
    var a = firebase.auth(), href = location.href;
    if (!a.isSignInWithEmailLink(href)) return;
    var clean = function () {
      var u = new URL(location.href);
      ['signin', 'apiKey', 'oobCode', 'mode', 'lang', 'continueUrl', 'tenantId'].forEach(function (k) { u.searchParams.delete(k); });
      history.replaceState(null, '', u.pathname + (u.search === '?' ? '' : u.search) + u.hash);
    };
    var email = null; try { email = localStorage.getItem(EMAIL_KEY); } catch (e) {}
    if (!email) email = window.prompt('Type the email address the sign-in link was sent to');
    if (!email) { clean(); return; }
    a.signInWithEmailLink(email, href).then(function () { try { localStorage.removeItem(EMAIL_KEY); } catch (e) {} clean(); })
      .catch(function () { clean(); fail('That sign-in link has expired or was already used. Ask for a new one.'); });
  }
  function fail(text) { if (typeof window.dbSignInError === 'function') window.dbSignInError(text); else console.warn(text); }

  function boot() {
    if (!window.firebase || !firebase.auth) return setTimeout(boot, 150);
    if (typeof initFirebase === 'function') initFirebase();
    if (!mount()) return setTimeout(boot, 300);
    paint();
    /* XP on the one account (fiveinnolabs-identity/xp/XP.md): the broker decides, the photo takes the "+N XP" */
    if (window.filXp) filXp.use({ idToken: function () { return user ? user.getIdToken() : null; }, anchor: function () { return me; } });
    var first = true;
    firebase.auth().onAuthStateChanged(function (u) {
      user = u; via = '';
      showNotice('');
      checkConnections();
      if (window.filXp) { if (u) filXp.hello(u.uid); else filXp.reset(); }
      if (u) {
        u.getIdTokenResult().then(function (r) {
          var p = r.signInProvider;
          via = p === 'google.com' ? 'google' : p === 'apple.com' ? 'apple' : (p === 'custom' && r.claims.li) ? 'linkedin' : (p === 'password' || p === 'emailLink') ? 'email' : '';
          paint();
        }).catch(paint);
      }
      paint();
      if (first) { first = false; readyRes(u); }
      listeners.forEach(function (fn) { try { fn(u); } catch (e) { console.error(e); } });
    });
    finishEmailLink();
    /* back from LinkedIn: a failed sign-in shows its reason in place; a connected LinkedIn opens the card */
    if (window.linkedInSignInResult) window.linkedInSignInResult.then(function (r) {
      if (!r) return;
      if (r.mode === 'link') {
        var wait = setInterval(function () {
          if (!user) return;
          clearInterval(wait); openCard();
          if (r.success) { ways.say('good', 'LinkedIn connected. Either one now opens this account.'); if (ways.flash) ways.flash('linkedin'); }
          else ways.say('bad', (window.FIL_WAYS_ERR || {})[r.code] || r.error);
        }, 150);
        setTimeout(function () { clearInterval(wait); }, 8000);
      } else if (!r.success) { openSignIn(); var b = card.querySelector('.db-ways'); if (b && b.say) b.say(r.error); }
    });
  }
  window.dispatchEvent(new Event('db-auth'));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
