/* Tidy dashboard top bar (14 Oct 2026, Victor: "this has gone waaay too busy tidy it up please").
   The bar keeps Invite, the bell, the certificate, XP and the account photo. Explorer, Your Tree, the Campus,
   the theme switch, Admin, Membership and Sign Out move into one "More" menu at the far right.
   The original controls stay in the page, hidden, and the menu clicks them, so every script that anchors on
   them (account-card.js on Sign Out, campus-bridge.js on the theme switch) keeps working unchanged. */
(function () {
  var CSS = [
    '#view-dashboard .lms-topbar a[href="explore.html"],#view-dashboard .lms-topbar a[href="#/admin"],',
    '#view-dashboard .lms-topbar button[title="Your Tree"],#view-dashboard .lms-topbar .cb-oct,',
    '#view-dashboard .lms-topbar .lms-theme-toggle,#view-dashboard .lms-topbar .lms-signout-btn,',
    '#view-dashboard .lms-topbar .lms-invite-input{display:none !important}',
    '#view-dashboard .lms-topbar .lms-invite-btn{border-radius:999px}',
    '.tb-more{position:relative;flex:0 0 auto}',
    '.tb-more-btn{width:40px;height:40px;border-radius:50%;border:1px solid rgba(60,60,67,.14);background:#fff;color:#3c3c43;display:grid;place-items:center;cursor:pointer;box-shadow:0 1px 2px rgba(0,0,0,.05);transition:border-color .2s,transform .12s}',
    '.tb-more-btn:hover{border-color:rgba(0,122,255,.45)}.tb-more-btn:active{transform:scale(.94)}.tb-more-btn:focus-visible{outline:2px solid #007AFF;outline-offset:2px}',
    '.tb-more-btn svg{width:18px;height:18px}',
    /* More menu, sexified (2 Dec 2026, Victor: "/sexify"): a glass drawer from the badge, navy in both themes, a gold
       line on top, one family of line icons instead of emoji, rows that rise in one after another, a sliding arrow. */
    '.tb-menu{position:absolute;top:52px;right:0;z-index:300;min-width:276px;padding:8px;white-space:nowrap;border-radius:20px;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",sans-serif;',
    '  background:radial-gradient(90% 70% at 100% 0%,rgba(79,139,255,.28),transparent 60%),radial-gradient(80% 60% at 0% 100%,rgba(227,200,120,.12),transparent 65%),linear-gradient(180deg,#141e78,#06093a);isolation:isolate;',
    '  border:1px solid rgba(255,255,255,.12);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 28px 70px -18px rgba(0,0,40,.7),0 0 0 1px rgba(0,0,30,.25);transform-origin:top right;animation:tb-in .2s cubic-bezier(.2,1.2,.4,1)}',
    '.tb-menu::before{content:"";position:absolute;left:18px;right:18px;top:0;height:2px;background:linear-gradient(90deg,transparent,#E3C878 30%,#fff4d6 50%,#E3C878 70%,transparent);box-shadow:0 0 12px rgba(227,200,120,.6)}',
    '@keyframes tb-in{from{opacity:0;transform:translateY(-6px) scale(.96)}to{opacity:1;transform:none}}',
    '@keyframes tb-row{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
    '.tb-menu[hidden]{display:none}',
    '.tb-item{position:relative;display:flex;align-items:center;gap:13px;width:100%;min-height:46px;padding:8px 12px 8px 8px;border:none;border-radius:13px;background:none;color:#fff;font:500 15px/1.2 -apple-system,sans-serif;text-align:left;text-decoration:none;cursor:pointer;animation:tb-row .26s cubic-bezier(.2,.9,.3,1) both;transition:background .12s}',
    '.tb-item:nth-child(2){animation-delay:.03s}.tb-item:nth-child(3){animation-delay:.06s}.tb-item:nth-child(4){animation-delay:.09s}.tb-item:nth-child(5){animation-delay:.12s}.tb-item:nth-child(n+6){animation-delay:.15s}',
    '.tb-item:hover{background:rgba(255,255,255,.09);outline:none}',
    '.tb-item:focus-visible{outline:none;box-shadow:inset 0 0 0 1.5px rgba(227,200,120,.55)}.tb-menu:hover .tb-item:focus-visible:not(:hover){box-shadow:none}',
    '.tb-item:active{background:rgba(255,255,255,.14);transition:none}',
    '.tb-item .tb-ic{flex:0 0 auto;width:32px;height:32px;border-radius:10px;display:grid;place-items:center;color:#E3C878;background:radial-gradient(120% 100% at 50% 0%,rgba(255,255,255,.18),rgba(255,255,255,.05));box-shadow:inset 0 1px 0 rgba(255,255,255,.22),inset 0 0 0 1px rgba(255,255,255,.08)}',
    '.tb-item .tb-ic svg{width:17px;height:17px}',
    '.tb-item .tb-go{margin-left:auto;padding-left:10px;color:rgba(255,255,255,.3);font-size:15px;transition:transform .18s cubic-bezier(.2,1.4,.4,1),color .18s}',
    '.tb-item:hover .tb-go{transform:translateX(3px);color:#E3C878}',
    '.tb-item.gold{color:#F5E7A0;font-weight:600}',
    '.tb-item.red{color:#ff8a80}.tb-item.red .tb-ic{color:#ff8a80}',
    '.tb-sep{height:1px;margin:6px 10px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.16),transparent)}',
    '@media (prefers-reduced-motion:reduce){.tb-menu,.tb-item{animation:none}}',
    '.lms-dark .tb-more-btn{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.14);color:#f5f5f5}'
  ].join('\n');

  var SV = {
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.5 6.5l2.5 2.5M15 15l2.5 2.5M17.5 6.5 15 9M9 15l-2.5 2.5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    tree: '<path d="M12 21v-6"/><path d="M12 15a5 5 0 0 0 4.6-7A5 5 0 0 0 7.4 8 5 5 0 0 0 12 15z"/><path d="M9 21h6"/>',
    campus: '<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8z"/><path d="M9 15V10l3-2 3 2v5"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    out: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/>'
  };
  function icon(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (SV[k] || '') + '</svg>'; }

  var DOTS = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';

  function bar() { return document.querySelector('#view-dashboard .lms-topbar'); }
  function q(sel) { var b = bar(); return b && b.querySelector(sel); }
  function isDark() { var v = document.getElementById('view-dashboard'); return !!(v && v.classList.contains('lms-dark')); }

  function items() {
    var list = [];
    var fair = window.__fairMenu && window.__fairMenu();
    if (fair) list.push({ ic: 'spark', label: fair.label, cls: 'gold', run: fair.run }, 'sep');
    list.push({ ic: 'compass', label: 'Explorer', run: function () { window.open('explore.html', '_blank'); } });
    if (q('button[title="Your Tree"]')) list.push({ ic: 'tree', label: 'Your Tree', run: function () { q('button[title="Your Tree"]').click(); } });
    if (q('.cb-oct')) list.push({ ic: 'campus', label: 'Campus on aireckon.ing', run: function () { q('.cb-oct').click(); } });
    if (q('.lms-theme-toggle')) list.push({ ic: isDark() ? 'sun' : 'moon', label: isDark() ? 'Light mode' : 'Dark mode', run: function () { q('.lms-theme-toggle').click(); } });
    if (q('a[href="#/admin"]')) list.push({ ic: 'gear', label: 'Admin', run: function () { location.hash = '#/admin'; } });
    list.push('sep', { ic: 'out', label: 'Sign out', cls: 'red', run: function () { q('.lms-signout-btn').click(); } });
    return list;
  }

  function mount() {
    var out = q('.lms-signout-btn');
    if (!out || q('.tb-more')) return !!q('.tb-more');
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var wrap = document.createElement('div'); wrap.className = 'tb-more';
    wrap.innerHTML = '<button type="button" class="tb-more-btn" aria-haspopup="menu" aria-expanded="false" aria-label="More" title="More">' + DOTS + '</button><div class="tb-menu" role="menu" hidden></div>';
    out.after(wrap);   // always last on the bar, after the photo
    var btn = wrap.querySelector('.tb-more-btn'), menu = wrap.querySelector('.tb-menu');
    function close() { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    function open() {
      menu.innerHTML = '';
      items().forEach(function (it) {
        if (it === 'sep') { var s = document.createElement('div'); s.className = 'tb-sep'; menu.appendChild(s); return; }
        var b = document.createElement('button'); b.type = 'button'; b.className = 'tb-item' + (it.cls ? ' ' + it.cls : ''); b.setAttribute('role', 'menuitem');
        var ic = document.createElement('span'); ic.className = 'tb-ic'; ic.innerHTML = icon(it.ic);
        var lb = document.createElement('span'); lb.textContent = it.label;
        b.append(ic, lb);
        if (it.cls !== 'red') { var go = document.createElement('span'); go.className = 'tb-go'; go.setAttribute('aria-hidden', 'true'); go.textContent = '\u2192'; b.append(go); }
        b.onclick = function () { close(); it.run(); };
        menu.appendChild(b);
      });
      menu.hidden = false; btn.setAttribute('aria-expanded', 'true');
      var first = menu.querySelector('.tb-item'); if (first) first.focus({ preventScroll: true });
    }
    btn.onclick = function (e) { e.stopPropagation(); menu.hidden ? open() : close(); };
    document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { close(); btn.focus(); } });
    return true;
  }

  var tries = 0;
  (function wait() { if (mount() || ++tries > 60) return; setTimeout(wait, 250); })();
})();
