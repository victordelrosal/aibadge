/* Ask Leo: in-lesson AI helper (15 Dec 2026). Works in the main app (#/lesson/...) and the Quest skin (/g/lesson.html?id=).
   Talks to the aibadge-leo Worker with the learner's Firebase ID token. PUBLIC stays false until privacy.html lists
   Anthropic as a processor; until then only the admin accounts see the button. */
(function () {
  var PUBLIC = false;
  var API = 'https://aibadge-leo.victordelrosal.workers.dev/ask';
  var ADMINS = ['victor@fiveinnolabs.com', 'victordelrosal@gmail.com'];
  var history = [], busy = false, root = null;

  function user() { return (typeof getCurrentUser === 'function') ? getCurrentUser() : null; }
  function allowed(u) { return !!u && (PUBLIC || ADMINS.indexOf(String(u.email || '').toLowerCase()) >= 0); }

  function currentLesson() {
    var m = /#\/lesson\/[^/]+\/([^/?#]+)/.exec(location.hash || '');
    if (m && window._lmsTutorials) {
      var t = window._lmsTutorials.find(function (x) { return x.id === m[1]; });
      if (t && t.lessonPath) return { path: t.lessonPath, title: t.title };
    }
    if (/\/g\/lesson\.html$/.test(location.pathname) && window.QUEST_LESSONS) {
      var id = new URLSearchParams(location.search).get('id');
      var q = window.QUEST_LESSONS.find(function (x) { return x.id === id; });
      if (q && q.path) return { path: q.path, title: q.title };
    }
    return null;
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(s) {
    return esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/(https?:\/\/[^\s<)]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g, '<br>');
  }

  function css() {
    if (document.getElementById('leo-css')) return;
    var s = document.createElement('style'); s.id = 'leo-css';
    s.textContent =
      '#leo-btn{position:fixed;left:18px;bottom:18px;z-index:9998;display:flex;align-items:center;gap:8px;padding:10px 16px;border-radius:999px;border:0;cursor:pointer;font:600 14px/1 system-ui,-apple-system,sans-serif;color:#fff;background:linear-gradient(135deg,#1a73e8,#00c2ff);box-shadow:0 8px 24px rgba(26,115,232,.35)}' +
      '#leo-btn:hover{transform:translateY(-1px)}' +
      '#leo-card{position:fixed;left:18px;bottom:70px;z-index:9999;width:min(380px,calc(100vw - 36px));max-height:min(560px,calc(100vh - 100px));display:none;flex-direction:column;border-radius:16px;overflow:hidden;background:#0d1530;color:#e8ecf7;border:1px solid rgba(255,255,255,.12);box-shadow:0 18px 48px rgba(0,0,0,.45);font:14px/1.5 system-ui,-apple-system,sans-serif}' +
      '#leo-card.open{display:flex}' +
      '#leo-card header{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid rgba(255,255,255,.08);font-weight:600}' +
      '#leo-card header button{background:none;border:0;color:#9fb0d0;font-size:18px;cursor:pointer}' +
      '#leo-log{flex:1;overflow:auto;padding:12px 14px;display:flex;flex-direction:column;gap:10px}' +
      '.leo-m{padding:9px 12px;border-radius:12px;max-width:92%;word-wrap:break-word}' +
      '.leo-u{align-self:flex-end;background:#1a73e8;color:#fff}' +
      '.leo-a{align-self:flex-start;background:rgba(255,255,255,.06)}' +
      '.leo-a a{color:#7cc4ff}.leo-a code{background:rgba(255,255,255,.1);padding:1px 4px;border-radius:4px}' +
      '.leo-e{align-self:flex-start;color:#ffb4a8;font-size:13px}' +
      '#leo-form{display:flex;gap:8px;padding:10px 12px;border-top:1px solid rgba(255,255,255,.08)}' +
      '#leo-in{flex:1;resize:none;min-height:40px;max-height:120px;padding:9px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.15);background:#070d22;color:#e8ecf7;font:inherit}' +
      '#leo-send{border:0;border-radius:10px;padding:0 14px;font-weight:600;color:#fff;background:#1a73e8;cursor:pointer}' +
      '#leo-send:disabled{opacity:.5;cursor:default}' +
      '#leo-foot{padding:0 14px 10px;font-size:11.5px;color:#8a99bb}' +
      '.cg-lesson.light-mode~#leo-card,body.light #leo-card{background:#fff;color:#1f2937}';
    document.head.appendChild(s);
  }

  function build() {
    css();
    root = document.createElement('div');
    root.innerHTML =
      '<button id="leo-btn" type="button" aria-label="Ask Leo, the AI helper"><span aria-hidden="true">💬</span> Ask Leo</button>' +
      '<div id="leo-card" role="dialog" aria-label="Ask Leo">' +
      '<header><span>Leo · AI helper for this lesson</span><button type="button" id="leo-x" aria-label="Close">×</button></header>' +
      '<div id="leo-log"><div class="leo-m leo-a">Stuck on this lesson? Ask me where to find something, what a step means, or why something is not working.</div></div>' +
      '<form id="leo-form"><textarea id="leo-in" rows="1" placeholder="Ask about this lesson"></textarea><button id="leo-send" type="submit">Ask</button></form>' +
      '<div id="leo-foot">Leo is an AI (Claude by Anthropic) and can be wrong. Please do not share personal details.</div></div>';
    document.body.appendChild(root);
    var card = document.getElementById('leo-card'), input = document.getElementById('leo-in');
    document.getElementById('leo-btn').onclick = function () { card.classList.toggle('open'); if (card.classList.contains('open')) input.focus(); };
    document.getElementById('leo-x').onclick = function () { card.classList.remove('open'); };
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(); } });
    document.getElementById('leo-form').addEventListener('submit', function (e) { e.preventDefault(); ask(); });
  }

  function add(cls, html) {
    var log = document.getElementById('leo-log'), d = document.createElement('div');
    d.className = 'leo-m ' + cls; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
  }

  async function ask() {
    var input = document.getElementById('leo-in'), send = document.getElementById('leo-send');
    var q = input.value.trim(), L = currentLesson(), u = user();
    if (!q || busy || !L || !u) return;
    busy = true; send.disabled = true; input.value = '';
    add('leo-u', esc(q));
    var wait = add('leo-a', '…');
    try {
      var r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json', Authorization: 'Bearer ' + await u.getIdToken() },
        body: JSON.stringify({ question: q, lessonPath: L.path, lessonTitle: L.title, history: history }) });
      var d = await r.json().catch(function () { return {}; });
      if (!r.ok || !d.answer) { wait.className = 'leo-m leo-e'; wait.textContent = d.error || 'Leo could not answer just now.'; }
      else {
        wait.innerHTML = fmt(d.answer);
        history.push({ role: 'user', content: q }, { role: 'assistant', content: d.answer }); history = history.slice(-6);
        document.getElementById('leo-foot').textContent = 'Leo is an AI (Claude by Anthropic) and can be wrong. ' + d.remaining + ' questions left today.';
      }
    } catch (e) { wait.className = 'leo-m leo-e'; wait.textContent = 'Leo could not answer just now.'; }
    busy = false; send.disabled = false; input.focus();
  }

  var lastPath = null;
  function sync() {
    var u = user(), L = currentLesson(), show = allowed(u) && !!L;
    if (show && !root) build();
    if (root) root.style.display = show ? '' : 'none';
    if (L && L.path !== lastPath) { history = []; lastPath = L.path; }
  }
  window.addEventListener('hashchange', sync);
  setInterval(sync, 1500);
  sync();
})();
