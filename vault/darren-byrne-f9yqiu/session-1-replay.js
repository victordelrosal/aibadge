/* Separate Post-Session Recording, Transcript & Interactive Replay Infrastructure (15 Dec 2026).
   - Default before materials exist: shows ONLY working resources (no dead video player, no manufactured timestamps).
   - After the session: populated from window.DB_SESSION_1_REPLAY (or authenticated Worker endpoint via dbAuth.idToken()).
   - Supports both chaptered video segment playback (seeks to startSec and pauses cleanly at endSec without scrubbing)
     and the written replay path when recording was declined or omitted. */
(function () {
  'use strict';

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fmtSec(sec) {
    var s = Math.max(0, Math.floor(+sec || 0));
    var m = Math.floor(s / 60), r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  function isLocalPreviewHost() {
    var h = location.hostname || '';
    return location.protocol === 'file:' || h === '127.0.0.1' || h === 'localhost';
  }

  // Local-only test fixtures (never reachable on aibadge.app) for automated verification of video chapter seek & written path
  function localTestFixture(mode) {
    var chapters = [
      {
        id: 'ch-nov-review',
        title: 'November review',
        startSec: 2,
        endSec: 8,
        steps: 'Ran the short opening variance prompt, then checked arithmetic and cross-line evidence boundaries.',
        prompts: ['Write the variance commentary for November.', 'Recalculate revenue, costs and profit from the CSV. Compare each with budget and reconcile the movement in profit. Show your arithmetic.'],
        files: ['pnl_nov_2026.csv', 'ops_notes.md'],
        expected: ' CSV totals reconciled and hypotheses separated from confirmed records.',
        fix: 'Asked Claude to cite the exact CSV row and department note for every claim.',
        challenge: 'Re-run the opening prompt in a fresh folder with your one-line review rule saved in CLAUDE.md.',
        nested: [
          { title: 'Check a variance', startSec: 2, endSec: 5 },
          { title: 'Verify the evidence', startSec: 5, endSec: 8 }
        ]
      },
      {
        id: 'ch-cfo-briefing',
        title: 'Interactive CFO briefing',
        startSec: 8,
        endSec: 15,
        steps: 'Generated four-slide offline November-Briefing.html and tested euro/percentage toggles.',
        prompts: ['Build November-Briefing.html (4 landscape slides, offline, euro and percentage toggle).'],
        files: ['November-Briefing.html'],
        expected: 'Four slides open offline with keyboard navigation and click-to-reveal evidence.',
        fix: 'Kept all styling inline so zero network calls fire offline.',
        challenge: 'Rebuild November-Briefing.html from a blank folder without assistance.',
        nested: [
          { title: 'Test euro vs percentage toggle', startSec: 8, endSec: 11 },
          { title: 'Present slide 1 conclusion', startSec: 11, endSec: 15 }
        ]
      }
    ];
    return {
      status: 'published',
      actualDate: 'Tuesday 15 December 2026 (local preview fixture)',
      recordingAgreed: mode === 'video',
      videoSrc: mode === 'video' ? 'media/intro.mp4' : '',
      captionsSrc: '',
      transcript: [
        { sec: 2, speaker: 'Session', text: 'Opening the November practice files and checking the headline reconciliation.' },
        { sec: 5, speaker: 'Session', text: 'Separating reported CSV figures from questions for the controller.' },
        { sec: 8, speaker: 'Session', text: 'Building and checking the four-slide offline CFO HTML briefing.' }
      ],
      chapters: chapters
    };
  }

  function renderPreSession(host) {
    host.innerHTML = '' +
      '<p class="k">Review this session</p>' +
      '<h2>Today’s working <em>resources.</em></h2>' +
      '<p class="lede">Everything needed for Session 1 works below right now. Within 24 hours of our call, this section updates with our actual session notes, approved prompts, and (if you opt in to recording) your chaptered replay and transcript.</p>' +
      '<div class="w1-res-grid">' +
        '<a class="w1-res-card" href="#week-1">' +
          '<small>Live guide</small><b>7-step Session 1 timeline</b><span>Every command, prompt, check, and troubleshooting tip in order.</span>' +
        '</a>' +
        '<a class="w1-res-card" href="kit/Harbour-Lane-November-2026.zip" download="Harbour-Lane-November-2026.zip">' +
          '<small>Practice ZIP</small><b>Harbour-Lane-November-2026.zip</b><span>Fictional November 2026 P&amp;L CSV and operations notes in euro.</span>' +
        '</a>' +
        '<a class="w1-res-card" href="../../tutorials/hello-world/hello-world.html" target="_blank" rel="noopener">' +
          '<small>AI Badge Level 1</small><b>Lesson 1 · Hello World ↗</b><span>Self-paced video tutorial; opens in a new tab so Week 1 stays open.</span>' +
        '</a>' +
        '<a class="w1-res-card" href="https://code.claude.com/docs/en/quickstart" target="_blank" rel="noopener">' +
          '<small>Official reference</small><b>Claude Code Quickstart ↗</b><span>Anthropic’s Mac and Windows setup and sign-in documentation.</span>' +
        '</a>' +
      '</div>';
  }

  function renderPublished(host, data) {
    // Update top hero schedule badge to reflect actual session date & available review material
    var schedText = document.getElementById('w1SchedText');
    if (schedText && data.actualDate) {
      schedText.innerHTML = 'Session 1 held · <b>' + esc(data.actualDate) + '</b> · <a href="#review-s1" style="color:var(--gold)">Replay ready ↓</a>';
    }

    var hasVideo = Boolean(data.recordingAgreed && data.videoSrc);
    var chaptersHtml = (data.chapters || []).map(function (ch, idx) {
      var nestedHtml = (ch.nested || []).map(function (ns) {
        return '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">' +
          '<span style="font-size:14px;color:var(--ink)"><b>' + esc(ch.title) + ' → ' + esc(ns.title) + '</b></span>' +
          (hasVideo && ns.startSec != null ? '<button type="button" class="w1-rp-seek" data-seek-start="' + (+ns.startSec) + '" data-seek-end="' + (+ns.endSec || 0) + '">▶ Replay ' + fmtSec(ns.startSec) + (ns.endSec ? '–' + fmtSec(ns.endSec) : '') + '</button>' : '') +
        '</div>';
      }).join('');

      var promptsHtml = (ch.prompts || []).map(function (pr) {
        return '<div class="w1-code" style="margin-top:8px"><div class="w1-code-bar"><span class="w1-code-lbl">Approved prompt</span><button type="button" class="w1-copy" data-rp-copy>Copy</button></div><pre><code>' + esc(pr) + '</code></pre></div>';
      }).join('');

      return '<details class="w1-rp-ch"' + (idx === 0 ? ' open' : '') + '>' +
        '<summary><span>' + (idx + 1) + ' · ' + esc(ch.title) + '</span>' +
          (hasVideo && ch.startSec != null ? '<button type="button" class="w1-rp-seek" data-seek-start="' + (+ch.startSec) + '" data-seek-end="' + (+ch.endSec || 0) + '">▶ ' + fmtSec(ch.startSec) + (ch.endSec ? '–' + fmtSec(ch.endSec) : '') + '</button>' : '<span style="font:500 11px var(--mono);color:var(--gold2)">Written guide</span>') +
        '</summary>' +
        (nestedHtml ? '<div class="w1-rp-nested">' + nestedHtml + '</div>' : '') +
        '<div class="w1-rp-meta">' +
          (ch.steps ? '<div><b>Actual steps:</b> ' + esc(ch.steps) + '</div>' : '') +
          (ch.files && ch.files.length ? '<div><b>Files used:</b> <code>' + ch.files.map(esc).join('</code>, <code>') + '</code></div>' : '') +
          (ch.expected ? '<div><b>Expected result:</b> ' + esc(ch.expected) + '</div>' : '') +
          (ch.fix ? '<div><b>Fix applied:</b> ' + esc(ch.fix) + '</div>' : '') +
          (ch.challenge ? '<div><b>Try it yourself:</b> ' + esc(ch.challenge) + '</div>' : '') +
        '</div>' +
        promptsHtml +
      '</details>';
    }).join('');

    var transcriptHtml = (data.transcript || []).length ? (
      '<details class="w1-rp-ch" style="margin-top:12px"><summary><span>Accessible transcript</span><span style="font:500 11px var(--mono);color:var(--ink3)">' + data.transcript.length + ' segments</span></summary>' +
      '<div class="w1-rp-transcript" role="region" aria-label="Session 1 transcript">' +
      data.transcript.map(function (line) {
        return '<button type="button" class="w1-rp-line" data-seek-start="' + (+line.sec || 0) + '" data-seek-end="0">' +
          '<b style="font-family:var(--mono);color:var(--gold)">[' + fmtSec(line.sec) + ']</b> ' +
          (line.speaker ? '<b>' + esc(line.speaker) + ':</b> ' : '') + esc(line.text) +
        '</button>';
      }).join('') +
      '</div></details>'
    ) : '';

    if (hasVideo) {
      host.innerHTML = '' +
        '<p class="k">Review this session · ' + esc(data.actualDate || 'Session 1') + '</p>' +
        '<h2>Interactive replay <em>and chapters.</em></h2>' +
        '<p class="lede">Select any chapter or nested step to play just that clip without scrubbing, or play the full recording.</p>' +
        '<div class="w1-rp-layout">' +
          '<div class="w1-rp-player-box">' +
            '<video id="w1ReplayVideo" controls preload="metadata" crossorigin="anonymous" controlslist="nodownload"' + (data.posterSrc ? ' poster="' + esc(data.posterSrc) + '"' : '') + ' src="' + esc(data.videoSrc) + '">' +
              (data.captionsSrc ? '<track kind="captions" srclang="en" label="English" src="' + esc(data.captionsSrc) + '" default>' : '') +
            '</video>' +
            '<div class="w1-rp-controls">' +
              '<span class="w1-rp-status" id="w1ReplayClipState">Full session mode</span>' +
              '<button type="button" class="w1-rp-seek" id="w1PlayFull">Play full session</button>' +
            '</div>' +
            transcriptHtml +
          '</div>' +
          '<div class="w1-rp-chapters">' + chaptersHtml + '</div>' +
        '</div>';
    } else {
      // Written path without a dead player when recording was declined or omitted
      host.innerHTML = '' +
        '<p class="k">Review this session · ' + esc(data.actualDate || 'Session 1') + '</p>' +
        '<h2>Session walkthrough <em>and prompts.</em></h2>' +
        '<p class="lede">Written recap, exact prompts used, fixes, and self-paced challenges from Session 1 (no video recording attached).</p>' +
        '<div class="w1-rp-chapters" style="margin-top:24px">' + chaptersHtml + transcriptHtml + '</div>';
    }

    var heroImg = document.getElementById('rpHeroPoster'), heroLen = document.getElementById('rpHeroLen');
    if (heroImg && data.posterSrc) { heroImg.src = data.posterSrc; heroImg.hidden = false; }
    if (heroLen) heroLen.textContent = '52 min · ' + (data.chapters || []).length + ' chapters · watch now';

    var vid = document.getElementById('w1ReplayVideo');
    var clipState = document.getElementById('w1ReplayClipState');
    var stopAt = 0;

    if (vid) {
      vid.addEventListener('timeupdate', function () {
        if (stopAt > 0 && vid.currentTime >= stopAt) {
          vid.pause();
          if (clipState) clipState.textContent = 'Clip finished at ' + fmtSec(stopAt) + ' (press Play full session to continue)';
          stopAt = 0;
        }
      });
      var fullBtn = document.getElementById('w1PlayFull');
      if (fullBtn) {
        fullBtn.addEventListener('click', function () {
          stopAt = 0;
          if (clipState) clipState.textContent = 'Playing full session';
          vid.play().catch(function () {});
        });
      }
    }

    host.addEventListener('click', function (e) {
      var seek = e.target.closest('[data-seek-start]');
      if (seek && vid) {
        e.preventDefault();
        e.stopPropagation();
        var s = +seek.dataset.seekStart || 0;
        var end = +seek.dataset.seekEnd || 0;
        stopAt = end > s ? end : 0;
        vid.currentTime = s;
        if (clipState) {
          clipState.textContent = stopAt ? ('Playing clip ' + fmtSec(s) + '–' + fmtSec(stopAt)) : ('Jumped to ' + fmtSec(s));
        }
        vid.play().catch(function () {});
        return;
      }
      var cp = e.target.closest('[data-rp-copy]');
      if (cp) {
        var pre = cp.closest('.w1-code').querySelector('pre');
        if (pre && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(pre.textContent).then(function () {
            cp.textContent = '✓ Copied';
            setTimeout(function () { cp.textContent = 'Copy'; }, 1600);
          });
        }
      }
    });
  }

  function boot() {
    var host = document.getElementById('w1ReplayMount');
    if (!host) return;
    var data = window.DB_SESSION_1_REPLAY || { status: 'upcoming' };
    if (isLocalPreviewHost()) {
      var q = new URLSearchParams(location.search).get('preview_replay');
      if (q === 'video' || q === 'written') data = localTestFixture(q);
    }
    if (data && data.status === 'published') { renderPublished(host, data); return; }
    host.textContent = "";
    // The recording and notes sit behind book.vdr.me; only Darren's (or Victor's) signed-in account opens them.
    var done = false;
    var note = document.createElement('p');
    note.className = 'lede'; note.style.marginTop = '18px';
    note.innerHTML = '<b>Your Session 1 recording is ready.</b> It is private to you: <button type="button" class="w1-rp-seek" id="w1ReplaySignIn">Sign in to watch the replay</button>';
    function load(user) {
      if (!window.dbAuth) return;
      if (!user) {
        done=false;host.replaceChildren(note);
        window.dispatchEvent(new CustomEvent('hubRecordings',{detail:[]}));
        var btn = document.getElementById('w1ReplaySignIn');
        if (btn) btn.onclick = function (e) { e.stopPropagation(); window.dbAuth.openSignIn(); };
        return;
      }
      if (done) return; host.textContent="Loading your private recording…";
      window.dbAuth.idToken().then(function (t) {
        if (!t) return;
        return fetch('https://book.vdr.me/api/replay/darren-byrne-f9yqiu', { headers: { Authorization: 'Bearer ' + t }, cache: 'no-store' })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (j) {
            if(window.dbAuth.user !== user)return;
            if(!j)throw Error('unavailable');
            window.dispatchEvent(new CustomEvent('hubRecordings',{detail:j.sessions||[]}));
            var s1 = j && (j.sessions || []).filter(function (s) { return s.id === 'session-1'; })[0];
            if (!s1) throw Error('missing');
            if (s1 && s1.status === 'published' && !done) { done = true; renderPublished(host, s1); }
          });
       }).catch(function () {
        if(window.dbAuth.user!==user)return;
        host.textContent='I couldn’t open the replay. ';
        var retry=document.createElement('button');retry.textContent='Try again';retry.onclick=function(){load(user)};host.append(retry);
      });
    }
    (function wait(n) {
      if (window.dbAuth) window.dbAuth.ready.then(function () { window.dbAuth.onChange(load); });
      else if (n < 50) setTimeout(function () { wait(n + 1); }, 200);
    })(0);
  }

  function watch(e) {
    e.preventDefault();
    var v = document.getElementById('w1ReplayVideo');
    if (!v && window.dbAuth && !window.dbAuth.user) { e.stopPropagation(); window.dbAuth.openSignIn(); return; }
    var sec = document.getElementById('review-s1');
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (v) { v.play().catch(function () {}); var st = document.getElementById('w1ReplayClipState'); if (st) st.textContent = 'Playing full session'; }
  }
  ['rpHero', 'w1ReplayBtn'].forEach(function (id) { var el = document.getElementById(id); if (el) el.addEventListener('click', watch); });

  window.renderSession1Replay = renderPublished;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
