/* iOS skin switch (2 Dec 2026). Off by default. ?skin=ios turns it on and remembers it on this device; ?skin=off
   turns it off. The tab bar proxies clicks to the existing top-bar controls (as topbar-tidy.js does), so every script
   anchored on them keeps working. */
(function () {
  var KEY = 'aib-skin', m = /[?&]skin=(ios|off)\b/.exec(location.search);
  try { if (m) m[1] === 'ios' ? localStorage.setItem(KEY, 'ios') : localStorage.removeItem(KEY); } catch (e) {}
  var on; try { on = localStorage.getItem(KEY) === 'ios'; } catch (e) { on = false; }

  var root = document.documentElement;
  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'assets/css/ios-skin.css?v=12';
  document.head.appendChild(css);

  // The level navbar runs for every learner, skin or not (Victor, 2 Dec 2026: logged in as an L2 learner and the bar
  // had not changed). ?navlvl=0..5 previews a level on this tab only; ?navlvl=off ends the preview.
  var pv = /[?&]navlvl=(off|[0-5])\b/.exec(location.search);
  try { if (pv) pv[1] === 'off' ? sessionStorage.removeItem('aib-navlvl') : sessionStorage.setItem('aib-navlvl', pv[1]); } catch (e) {}
  setInterval(level, 700);
  if (document.readyState !== 'loading') level(); else document.addEventListener('DOMContentLoaded', level);

  if (!on) return;
  root.classList.add('ios');
  var vp = document.querySelector('meta[name="viewport"]');
  if (vp && !/viewport-fit/.test(vp.content)) vp.content += ', viewport-fit=cover';

  var I = {
    learn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H10a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H14a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"/></svg>',
    news: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>',
    badge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 2.5 20 7v10l-8 4.5L4 17V7z"/><path d="m9 12 2 2 4-4" stroke-linecap="round"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>'
  };
  function q(s) { return document.querySelector('#view-dashboard .lms-topbar ' + s); }
  function view() { try { return Alpine.store('ui').view; } catch (e) { return ''; } }
  function toDash(then) {
    if (view() === 'dashboard') return then();
    location.hash = '#/dashboard'; setTimeout(then, 260);
  }
  var tabs = [
    { id: 'learn', label: 'Learn', run: function () { toDash(function () { window.scrollTo({ top: 0, behavior: 'smooth' }); }); } },
    { id: 'news', label: 'New', run: function () { toDash(function () { var b = q('.news-bell'); if (b) b.click(); }); } },
    { id: 'badge', label: 'Badge', run: function () { toDash(function () { var b = q('a[title="Your AI Badge certificate"]') || q('button[title="AI Badge Certificate"]'); if (b) b.click(); }); } },
    { id: 'more', label: 'More', run: function () { toDash(function () { var b = q('.tb-more-btn'); if (b) b.click(); }); } }
  ];

  function mount() {
    if (!document.body || document.querySelector('.ios-tabs')) return;
    var nav = document.createElement('nav'); nav.className = 'ios-tabs'; nav.setAttribute('aria-label', 'App');
    tabs.forEach(function (t) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ios-tab'; b.dataset.tab = t.id;
      b.innerHTML = I[t.id] + '<span>' + t.label + '</span>' + (t.id === 'news' ? '<span class="ios-dot"></span>' : '');
      b.addEventListener('click', function (e) { e.stopPropagation(); t.run(); });
      nav.appendChild(b);
    });
    document.body.appendChild(nav);
    sync(); setInterval(sync, 700);
  }
  function sync() {
    var v = view(), dash = document.getElementById('view-dashboard');
    var showBar = v === 'dashboard' || v === 'lesson';
    root.classList.toggle('ios-tabbed', showBar);
    root.classList.toggle('ios-darkbar', v === 'lesson' || !!(dash && dash.classList.contains('lms-dark')));
    var learn = document.querySelector('.ios-tab[data-tab="learn"]'); if (learn) learn.classList.toggle('on', showBar);
    var dot = document.querySelector('.ios-tab .ios-dot');
    if (dot) { var n = 0; try { n = Alpine.store('news').unseenCount || 0; } catch (e) {} dot.textContent = n > 0 ? n : ''; }
  }

  // Level navbar: the bar takes the metal of the learner's AI Badge level (ios-skin.css "Level navbar").
  function level() {
    var lv = 0, p = null;
    try { p = sessionStorage.getItem('aib-navlvl'); } catch (e) {}
    if (p !== null) lv = +p;
    else { try { var c = Alpine.store('cert'); if (c.found && c.data) lv = Math.max(0, Math.min(5, +c.data.level || 1)); } catch (e) {} }
    if (root.dataset.lvl !== String(lv)) root.dataset.lvl = String(lv);
    var bar = document.querySelector('#view-dashboard .lms-topbar');
    if (bar && !bar.querySelector(':scope > .nv-fx')) {
      var fx = document.createElement('i'); fx.className = 'nv-fx'; fx.setAttribute('aria-hidden', 'true');
      fx.innerHTML = '<i class="nv-stars"></i><i class="nv-gal"></i><i class="nv-glow"></i><i class="nv-sun"></i><i class="nv-honey"></i><i class="nv-circ"></i><i class="nv-twk"></i><i class="nv-facet"></i><i class="nv-bevel"></i><i class="nv-glint"></i><i class="nv-rim"></i>';
      bar.insertBefore(fx, bar.firstChild);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
