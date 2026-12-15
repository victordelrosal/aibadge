/* Lesson helpers copied verbatim from index.html lines 7732-8121 (8 Dec 2026, commit 8a2ca7e) so lessons
   opened in the game skin keep copy buttons, submit, edit and delete. Keep in step when index.html changes. */
(function(){

  /* --------------------------------------------------------------------------
     Delegated copy-to-clipboard for any [data-copy-btn] inside a .cg-code-block.
     Works for lesson content injected via x-html (inline scripts don't run there).
     -------------------------------------------------------------------------- */
  if (!window.__aibadgeCopyHandlerBound) {
    window.__aibadgeCopyHandlerBound = true;
    document.addEventListener('click', function(ev){
      var btn = ev.target.closest && ev.target.closest('[data-copy-btn]');
      if (!btn) return;
      ev.stopPropagation();
      var block = btn.closest('.cg-code-block');
      var pre = block && block.querySelector('pre');
      if (!pre) return;
      var label = btn.querySelector('.cg-btn-text');
      if (label && !label.dataset.orig) label.dataset.orig = label.textContent;
      var text = pre.innerText;
      var restore = function(ok){
        if (label) {
          label.textContent = ok ? 'Copied!' : 'Press Ctrl/Cmd+C';
        }
        if (ok) { btn.classList.add('copied'); }
        setTimeout(function(){
          if (label) { label.textContent = label.dataset.orig || 'Copy prompt'; }
          btn.classList.remove('copied');
        }, 2000);
      };
      var fallback = function(){
        try {
          var ta = document.createElement('textarea');
          ta.value = text; ta.style.position='fixed'; ta.style.left='-9999px';
          document.body.appendChild(ta); ta.select();
          var ok = document.execCommand('copy');
          document.body.removeChild(ta);
          restore(ok);
        } catch(e2) { restore(false); }
      };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function(){ restore(true); }, fallback);
        } else { fallback(); }
      } catch(e) { fallback(); }
    }, true);
  }

  /* --------------------------------------------------------------------------
     Generic exercise URL submission (reusable across lessons)
     Usage from lesson HTML (inline onclick):
       submitExerciseUrl({ exerciseId: 'ai-interviews-you',
                           inputId: 'aiyInput', statusId: 'aiyStatus', btnId: 'aiyBtn',
                           validate: 'github.io' })
     -------------------------------------------------------------------------- */
  function __findSubmitBox(exerciseId) {
    return document.querySelector('[data-exercise-submission="' + exerciseId + '"]');
  }
  function __fmtDate(ts) {
    try {
      var d = ts && ts.toDate ? ts.toDate() : (ts ? new Date(ts) : null);
      if (!d || isNaN(d.getTime())) return '';
      return d.toLocaleString(undefined, { year:'numeric', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' });
    } catch(e) { return ''; }
  }
  function __renderSubmitted(exerciseId, data) {
    var box = __findSubmitBox(exerciseId);
    if (!box) return;
    var cardId = box.getAttribute('data-submission-card');
    var urlId  = box.getAttribute('data-submission-card-url');
    var metaId = box.getAttribute('data-submission-card-meta');
    var formId = box.getAttribute('data-submission-form');
    var fabId  = box.getAttribute('data-submission-fab');
    var statusId = box.getAttribute('data-submission-status');
    var card = cardId && document.getElementById(cardId);
    var urlA = urlId  && document.getElementById(urlId);
    var meta = metaId && document.getElementById(metaId);
    var form = formId && document.getElementById(formId);
    var fab  = fabId  && document.getElementById(fabId);
    var status = statusId && document.getElementById(statusId);
    if (card && urlA) {
      urlA.textContent = data.value;
      urlA.href = data.value;
      if (meta) meta.textContent = data.submittedAt ? ('Submitted ' + __fmtDate(data.submittedAt)) : 'Submitted';
      card.classList.add('visible');
    }
    if (form) form.style.display = 'none';
    if (fab) fab.classList.remove('visible');
    if (status) { status.style.display = 'none'; status.innerHTML = ''; }
  }
  function __renderEditing(exerciseId) {
    var box = __findSubmitBox(exerciseId);
    if (!box) return;
    var cardId = box.getAttribute('data-submission-card');
    var formId = box.getAttribute('data-submission-form');
    var fabId  = box.getAttribute('data-submission-fab');
    var card = cardId && document.getElementById(cardId);
    var form = formId && document.getElementById(formId);
    var fab  = fabId  && document.getElementById(fabId);
    if (card) card.classList.remove('visible');
    if (form) form.style.display = '';
    if (fab)  fab.classList.add('visible');
  }
  function __updateFab(exerciseId, hasSubmission) {
    var box = __findSubmitBox(exerciseId);
    if (!box) return;
    var fabId = box.getAttribute('data-submission-fab');
    var fab = fabId && document.getElementById(fabId);
    if (!fab) return;
    if (hasSubmission) fab.classList.remove('visible');
    else fab.classList.add('visible');
  }
  window.__aiyScrollToSubmit = function() {
    var box = __findSubmitBox('ai-interviews-you');
    if (!box) return;
    var session = box.closest('.cg-session');
    if (session && !session.classList.contains('open')) session.classList.add('open');
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    var input = document.getElementById('aiyInput');
    if (input) setTimeout(function(){ input.focus(); }, 400);
  };
  window.__aiyEditSubmission = function() {
    __renderEditing('ai-interviews-you');
    var input = document.getElementById('aiyInput');
    if (input) { input.focus(); input.select && input.select(); }
  };
  window.__aiyDeleteSubmission = async function() {
    if (!confirm('Delete your submission? The record is archived (not lost), but the tutorial will no longer show it as submitted.')) return;
    var user = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
    if (!user || typeof deleteSubmission !== 'function') { alert('Please sign in first.'); return; }
    var btn = document.getElementById('aiyDeleteBtn');
    if (btn) { btn.disabled = true; btn.dataset._label = btn.textContent; btn.textContent = 'Deleting...'; }
    try {
      var out = await deleteSubmission(user.uid, 'ai-interviews-you');
      if (out && out.success) {
        var input = document.getElementById('aiyInput');
        if (input) input.value = '';
        __renderEditing('ai-interviews-you');
        var status = document.getElementById('aiyStatus');
        if (status) { status.style.display = 'block'; status.className = 'cg-submit-status ok'; status.innerHTML = 'Submission deleted. You can submit a new URL any time.'; }
        if (typeof saveTutorialCompletion === 'function') {
          try { await saveTutorialCompletion(user.uid, 'ai-interviews-you', false); } catch (e) {}
        }
      } else {
        alert('Could not delete: ' + (out && out.error ? out.error : 'unknown error'));
      }
    } catch (e) {
      alert('Could not delete: ' + (e.message || 'unknown error'));
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = btn.dataset._label || 'Delete'; }
    }
  };

  // Five Innovators submission handlers (mirrors aiy* pattern; SPA-loaded lessons need globals)
  window.__fivScrollToSubmit = function() {
    var box = __findSubmitBox('five-innovators');
    if (!box) return;
    var session = box.closest('.cg-session');
    if (session && !session.classList.contains('open')) session.classList.add('open');
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    var input = document.getElementById('fivInput');
    if (input) setTimeout(function(){ input.focus(); }, 400);
  };
  window.__fivEditSubmission = function() {
    __renderEditing('five-innovators');
    var input = document.getElementById('fivInput');
    if (input) { input.focus(); input.select && input.select(); }
  };
  window.__fivDeleteSubmission = async function() {
    if (!confirm('Delete your submission? The record is archived (not lost), but the tutorial will no longer show it as submitted.')) return;
    var user = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
    if (!user || typeof deleteSubmission !== 'function') { alert('Please sign in first.'); return; }
    var btn = document.getElementById('fivDeleteBtn');
    if (btn) { btn.disabled = true; btn.dataset._label = btn.textContent; btn.textContent = 'Deleting...'; }
    try {
      var out = await deleteSubmission(user.uid, 'five-innovators');
      if (out && out.success) {
        var input = document.getElementById('fivInput');
        if (input) input.value = '';
        __renderEditing('five-innovators');
        var status = document.getElementById('fivStatus');
        if (status) { status.style.display = 'block'; status.className = 'cg-submit-status ok'; status.innerHTML = 'Submission deleted. You can submit a new URL any time.'; }
        if (typeof saveTutorialCompletion === 'function') {
          try { await saveTutorialCompletion(user.uid, 'five-innovators', false); } catch (e) {}
        }
      } else {
        alert('Could not delete: ' + (out && out.error ? out.error : 'unknown error'));
      }
    } catch (e) {
      alert('Could not delete: ' + (e.message || 'unknown error'));
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = btn.dataset._label || 'Delete'; }
    }
  };

  // AI on the Terminal submission handlers (mirrors aiy* pattern; SPA-loaded lessons need globals)
  window.__aotScrollToSubmit = function() {
    var box = __findSubmitBox('ai-on-terminal');
    if (!box) return;
    var session = box.closest('.cg-session');
    if (session && !session.classList.contains('open')) session.classList.add('open');
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    var input = document.getElementById('aotInput');
    if (input) setTimeout(function(){ input.focus(); }, 400);
  };
  window.__aotEditSubmission = function() {
    __renderEditing('ai-on-terminal');
    var input = document.getElementById('aotInput');
    if (input) { input.focus(); input.select && input.select(); }
  };
  window.__aotDeleteSubmission = async function() {
    if (!confirm('Delete your submission? The record is archived (not lost), but the tutorial will no longer show it as submitted.')) return;
    var user = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
    if (!user || typeof deleteSubmission !== 'function') { alert('Please sign in first.'); return; }
    var btn = document.getElementById('aotDeleteBtn');
    if (btn) { btn.disabled = true; btn.dataset._label = btn.textContent; btn.textContent = 'Deleting...'; }
    try {
      var out = await deleteSubmission(user.uid, 'ai-on-terminal');
      if (out && out.success) {
        var input = document.getElementById('aotInput');
        if (input) input.value = '';
        __renderEditing('ai-on-terminal');
        var status = document.getElementById('aotStatus');
        if (status) { status.style.display = 'block'; status.className = 'cg-submit-status ok'; status.innerHTML = 'Submission deleted. You can submit a new URL any time.'; }
        if (typeof saveTutorialCompletion === 'function') {
          try { await saveTutorialCompletion(user.uid, 'ai-on-terminal', false); } catch (e) {}
        }
      } else {
        alert('Could not delete: ' + (out && out.error ? out.error : 'unknown error'));
      }
    } catch (e) {
      alert('Could not delete: ' + (e.message || 'unknown error'));
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = btn.dataset._label || 'Delete'; }
    }
  };

  // 5 Oct 2026: six lessons defined Edit/Delete only in their own inline script, which x-html never
  // runs, so a submitted link could not be changed. One generic pair, driven by the box's data-* ids.
  async function __genericDeleteSubmission(exerciseId) {
    if (!confirm('Delete your submission? The record is archived (not lost), but the tutorial will no longer show it as submitted.')) return;
    var user = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
    if (!user || typeof deleteSubmission !== 'function') { alert('Please sign in first.'); return; }
    var box = __findSubmitBox(exerciseId);
    try {
      var out = await deleteSubmission(user.uid, exerciseId);
      if (!out || !out.success) { alert('Could not delete: ' + (out && out.error ? out.error : 'unknown error')); return; }
      var input = box && document.getElementById(box.getAttribute('data-submission-input'));
      if (input) input.value = '';
      __renderEditing(exerciseId);
      var status = box && document.getElementById(box.getAttribute('data-submission-status'));
      if (status) { status.style.display = 'block'; status.className = 'cg-submit-status ok'; status.innerHTML = 'Submission deleted. You can submit a new URL any time.'; }
      if (typeof saveTutorialCompletion === 'function') { try { await saveTutorialCompletion(user.uid, exerciseId, false); } catch (e) {} }
    } catch (e) { alert('Could not delete: ' + (e.message || 'unknown error')); }
  }
  [['af', 'ai-foundations'], ['euaa', 'eu-ai-act'], ['tp', 'thinking-partner'], ['yat', 'your-ai-team'], ['ywk', 'your-ai-workspace'], ['yfs', 'your-first-skill'], ['hrn', 'the-harness']].forEach(function(p) {
    window['__' + p[0] + 'EditSubmission'] = function() {
      __renderEditing(p[1]);
      var box = __findSubmitBox(p[1]);
      var input = box && document.getElementById(box.getAttribute('data-submission-input'));
      if (input) { input.focus(); input.select && input.select(); }
    };
    window['__' + p[0] + 'DeleteSubmission'] = function() { return __genericDeleteSubmission(p[1]); };
  });

  // Feedback for this exercise from the latest certificate review, shown above its submit box.
  window.__renderReviewNote = function(exerciseId) {
    var box = __findSubmitBox(exerciseId);
    if (!box || !window.Alpine) return;
    var old = box.querySelector('.review-note'); if (old) old.remove();
    var e = Alpine.store('review').item(exerciseId);
    if (!Alpine.store('review').needsAction || !e || e.fixed || e.verdict === 'PASS') return;
    var d = document.createElement('div'); d.className = 'review-note';
    var h = document.createElement('strong'); h.textContent = 'Feedback on your submission: please fix and resubmit';
    var t = document.createElement('span'); t.textContent = e.feedback || '';
    var tl = document.createElement('a'); tl.href = '#'; tl.className = 'tips-link'; tl.style.margin = '10px 0 0';
    tl.innerHTML = '<span class="tips-link-mark" aria-hidden="true">!</span> Please read before you resubmit';
    tl.addEventListener('click', function(ev){ ev.preventDefault(); Alpine.store('ui').showModal('tips'); });
    d.appendChild(h); d.appendChild(t); d.appendChild(tl);
    box.insertBefore(d, box.firstChild);
    __renderEditing(exerciseId);
  };

  // Under every submit box: what the AI marker can read (5 Oct 2026, Victor: "be extra clear throughout").
  window.__renderReadableHint = function(exerciseId) {
    var box = __findSubmitBox(exerciseId);
    if (!box || box.querySelector('.readable-hint')) return;
    var d = document.createElement('div'); d.className = 'readable-hint';
    d.innerHTML = '<strong>Your link must be one the AI marker can read.</strong> A page you built: its live <code>github.io</code> link. '
      + 'Files you wrote: the GitHub link to the file itself (several files? put them in one file, such as README.md). '
      + 'An AI conversation: a public ChatGPT, Claude or Gemini share link. Notion, Google Docs, sign-in pages and a repo\u2019s front page cannot be read.';
    box.appendChild(d);
  };
  // Links the marker cannot read, refused before they are saved.
  function __unreadableReason(url) {
    var u; try { u = new URL(url); } catch (e) { return ''; }
    var h = u.hostname.toLowerCase(), parts = u.pathname.split('/').filter(Boolean);
    if (/(^|\.)notion\.(so|site)$/.test(h)) return 'Notion pages need JavaScript to load, so the AI marker cannot read them.';
    if (h === 'docs.google.com' || h === 'drive.google.com') return 'Google Docs and Drive links need a sign-in, so the AI marker cannot read them.';
    if (h === 'github.com' && parts.length <= 2) return 'A repo\u2019s front page shows only file names. Open the file itself on GitHub and paste that link (it contains <code>/blob/</code>).';
    return '';
  }

  window.submitExerciseUrl = async function(opts) {
    opts = opts || {};
    var input  = document.getElementById(opts.inputId);
    var status = document.getElementById(opts.statusId);
    var btn    = document.getElementById(opts.btnId);
    var setStatus = function(kind, html) {
      if (!status) return;
      status.style.display = 'block';
      status.className = 'cg-submit-status ' + (kind === 'ok' ? 'ok' : kind === 'err' ? 'err' : '');
      status.innerHTML = html;
    };
    var openDeployLesson = function(text) {
      return '<a href="#" onclick="event.preventDefault();var el=document.querySelector(\'[x-data*=lmsDashboard]\'); if(window.Alpine){Alpine.evaluate(el, \'loadLesson(\\\'deploy-github\\\')\');window.scrollTo({top:0,behavior:\'smooth\'});}">' + text + '</a>';
    };

    var url = (input && input.value || '').trim();
    if (!url) { setStatus('err', 'Please paste your URL.'); return; }

    if (opts.validate === 'github.io') {
      if (/^https?:\/\/(www\.)?github\.com\//i.test(url)) {
        setStatus('err', 'That looks like a <code>github.com</code> repo link, not a live page. Enable GitHub Pages for that repo, then paste the URL that ends in <code>.github.io</code>. Need a refresher? Open ' + openDeployLesson('Deploy to GitHub') + '.');
        return;
      }
      if (!/^https?:\/\//i.test(url)) { setStatus('err', 'URL must start with <code>https://</code>.'); return; }
      if (!/^https?:\/\/[a-z0-9]([a-z0-9-]*[a-z0-9])?\.github\.io(\/[^\s]*)?$/i.test(url)) {
        setStatus('err', 'We only accept live <code>.github.io</code> URLs. Revisit ' + openDeployLesson('Deploy to GitHub') + ' if you need to deploy.');
        return;
      }
    }

    // Every exercise is a public web page or share link (5 Oct 2026: text like "user/gist" got through).
    if (opts.validate !== 'github.io' && !/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+([\/?#]\S*)?$/i.test(url)) {
      setStatus('err', 'Paste the full public link to your page or shared chat. It starts with <code>https://</code>.');
      return;
    }
    var unreadable = __unreadableReason(url);
    if (unreadable) { setStatus('err', unreadable + ' Use your live <code>github.io</code> page, the GitHub link to the file, or a ChatGPT, Claude or Gemini share link.'); return; }

    var user = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
    if (!user) { setStatus('err', 'Please sign in first, then submit again.'); return; }
    if (typeof saveSubmission !== 'function') { setStatus('err', 'Submission system not loaded. Refresh and try again.'); return; }

    if (btn) { btn.disabled = true; btn.dataset._label = btn.textContent; btn.textContent = 'Submitting...'; }
    try {
      var out = await saveSubmission(user.uid, opts.exerciseId, { type: 'url', value: url, status: 'submitted' });
      if (out && out.success) {
        setStatus('ok', 'Submitted! Your page: <a href="' + url + '" target="_blank" rel="noopener">' + url + '</a>');
        try { __renderSubmitted(opts.exerciseId, { value: url, submittedAt: new Date() }); } catch(e) {}
        try { window.dispatchEvent(new CustomEvent('aibadge:submitted', { detail: { id: opts.exerciseId, value: url } })); } catch(e) {}
        if (typeof saveTutorialCompletion === 'function') {
          try { await saveTutorialCompletion(user.uid, opts.exerciseId, true); } catch (e) {}
        }
        try {
          var rv = Alpine.store('review');
          if (rv.needsAction) {
            await rv.afterResubmit();
            window.__renderReviewNote(opts.exerciseId);
            if (rv.status === 'pending') setStatus('ok', 'Submitted! Everything you were asked to fix is in, so your work goes back to be marked again.');
            else if (rv.toFix) setStatus('ok', 'Submitted! ' + rv.toFix + ' more to fix before your work is marked again. See Certificate feedback in the top bar.');
          }
        } catch (e) {}
      } else {
        setStatus('err', 'Could not save: ' + (out && out.error ? out.error : 'unknown error'));
      }
    } catch (e) {
      setStatus('err', 'Could not save: ' + (e.message || 'unknown error'));
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = btn.dataset._label || 'Submit'; }
    }
  };

  /* Prefill submission input with any previous submission, once user is signed in. */
  window.prefillExerciseUrl = async function(opts) {
    opts = opts || {};
    try {
      var user = (typeof getCurrentUser === 'function') ? getCurrentUser() : null;
      if (!user || typeof getSubmission !== 'function') return;
      var existing = await getSubmission(user.uid, opts.exerciseId);
      var input = document.getElementById(opts.inputId);
      if (existing && existing.value) {
        if (input) input.value = existing.value;
        __renderSubmitted(opts.exerciseId, existing);
        __updateFab(opts.exerciseId, true);
      } else {
        __updateFab(opts.exerciseId, false);
      }
      window.__renderReviewNote(opts.exerciseId);
      window.__renderReadableHint(opts.exerciseId);
    } catch (e) { /* silent */ }
  };
})();
