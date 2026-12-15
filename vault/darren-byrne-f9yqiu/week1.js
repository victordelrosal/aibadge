/* Darren Byrne · Week 1 Live Session Timeline & Controls (15 Dec 2026).
   Learner-only client code: contains zero facilitator notes, model answers or financial verification keys.
   Opening or completing UI steps here never awards programme credit or alters 0/8 completion state. */
(function () {
  'use strict';

  var L1_FIRST_URL = '../../tutorials/hello-world/hello-world.html';
  var L1_GITHUB_URL = '../../tutorials/GitHub/GitHub.html';
  var L1_CURRICULUM_URL = '../../#curriculum';
  var ZIP_URL = 'kit/Harbour-Lane-November-2026.zip';
  var CSV_URL = 'kit/pnl_nov_2026.csv';
  var NOTES_URL = 'kit/ops_notes.md';
  var QUICKSTART_URL = 'https://code.claude.com/docs/en/quickstart';
  var TROUBLESHOOT_URL = 'https://code.claude.com/docs/en/troubleshooting';

  var STEPS = [
    {
      n: 1,
      time: '14:00–14:05',
      mins: 5,
      title: 'Welcome and AI Badge',
      result: 'Hub secured and first Level 1 tutorial open',
      render: function () {
        return '' +
          '<p>Connect your Google or LinkedIn account so this private hub and your self-paced tutorials stay tied to you, then open the first Level 1 lesson in a new tab.</p>' +
          '<div class="w1-auth-card" id="w1AuthMount">' +
            '<p id="w1AuthStatus">Checking your sign-in status…</p>' +
            '<div id="w1AuthActions" class="w1-dl-row"></div>' +
          '</div>' +
          '<div class="w1-note-pill"><b>Tutorials vs credentials:</b> Signing in gives you immediate access to the self-paced Level 1 and Level 2 tutorial library. Your formal AI Badge Levels 1 and 2 certificates are awarded on completion of our eight-week programme.</div>' +
          '<div class="w1-see"><strong>What you should see</strong>Your account avatar replaces "Secure your hub" in the top bar, and Lesson 1 (<em>Hello World</em>) opens in a separate browser tab so you can return to this Week 1 tab in one click.</div>' +
          '<details class="w1-stuck"><summary>If you get stuck</summary><div class="w1-stuck-body">' +
            '<ul>' +
              '<li>If Google sign-in does not appear, check whether your browser blocked the pop-up window and allow pop-ups for <code>aibadge.app</code>.</li>' +
              '<li>Both LinkedIn and Google sign-in connect to the same fiveinnolabs account when they share your email address.</li>' +
              '<li>You can also open <a href="' + L1_FIRST_URL + '" target="_blank" rel="noopener">Level 1 · Lesson 1 (Hello World)</a> directly in a new tab at any time and come straight back to this tab.</li>' +
            '</ul>' +
          '</div></details>';
      }
    },
    {
      n: 2,
      time: '14:05–14:15',
      mins: 10,
      title: 'Start Claude Code and build Hello World',
      result: 'Installation started and first browser page visible',
      render: function () {
        return '' +
          '<p>We run this on your own personal laptop (Mac or Windows) with an active Claude plan such as Pro, using fictional practice data only. Your files stay in a local folder you control; when you ask Claude Code to work on them, relevant file content is sent to Anthropic\'s AI service to generate the response.</p>' +
          '<p>Start the official installer below (<a href="' + QUICKSTART_URL + '" target="_blank" rel="noopener">Anthropic official quickstart ↗</a>). The download can look quiet for a minute while it finishes.</p>' +
          osSwitcherHtml('install') +
          '<div class="w1-os-panels" data-os-group="install">' +
            '<div class="w1-os-panel" data-os-panel="mac">' +
              '<h4>Mac · Terminal</h4>' +
              '<p style="margin:0 0 8px">Press <b>Command (⌘) + Space</b> to open Spotlight, type <b>Terminal</b>, and press Return. Run:</p>' +
              codeBlock('Mac · Terminal', 'curl -fsSL https://claude.ai/install.sh | bash', true) +
            '</div>' +
            '<div class="w1-os-panel" data-os-panel="win">' +
              '<h4>Windows · PowerShell</h4>' +
              '<p style="margin:0 0 8px">Press the <b>Start</b> key, type <b>PowerShell</b>, and open <b>Windows PowerShell</b>. Run:</p>' +
              codeBlock('Windows · PowerShell', 'winget install Anthropic.ClaudeCode', true) +
              '<p style="margin:8px 0 0">If asked to accept the source agreements, type <b>Y</b> and press Enter.</p>' +
            '</div>' +
          '</div>' +
          '<p>Once the installer finishes, <b>close and reopen</b> your Terminal or PowerShell window, then check the version:</p>' +
          codeBlock('Check installation', 'claude --version', true) +
          '<p>Seeing a version number (such as <code>1.x.x</code> or <code>2.x.x</code>) confirms your system can find <code>claude</code>. Use normal Claude account sign-in when prompted, and leave permission prompts switched on so you see and approve every action.</p>' +
          '<p><b>While installation runs:</b> open <a href="https://claude.ai" target="_blank" rel="noopener">claude.ai ↗</a> in your browser and send this prompt:</p>' +
          codeBlock('Prompt for Claude.ai · Hello World', 'Build a single self-contained HTML file called index.html. Show “Hello, Darren” and a button that changes the greeting. Include all CSS and JavaScript in the file. Make it work offline. Tell me how to save it and open it in my browser.', false) +
          '<p>Ask Claude.ai for <b>two quick changes</b>: one visual and one interactive. Save the finished <code>index.html</code> file.</p>' +
          '<div class="w1-see"><strong>What you should see</strong><code>claude --version</code> prints a version number in a fresh terminal window, and opening your saved <code>index.html</code> in your browser shows "Hello, Darren" with your custom visual and interactive updates working offline.</div>' +
          '<details class="w1-stuck"><summary>If you get stuck</summary><div class="w1-stuck-body">' +
            '<ul>' +
              '<li><b>Command not found / not recognised:</b> close the Terminal or PowerShell window completely and open a brand-new window so your system reloads its <code>PATH</code>.</li>' +
              '<li><b>On Windows, still not recognised after reopening:</b> launch it directly with <code>&amp; "$env:USERPROFILE\\.local\\bin\\claude.exe"</code>. If that works, the install is fine and only Windows <code>PATH</code> needs a restart or sign-out.</li>' +
              '<li>Official guide: <a href="' + TROUBLESHOOT_URL + '" target="_blank" rel="noopener">Claude Code troubleshooting documentation ↗</a>.</li>' +
            '</ul>' +
          '</div></details>';
      }
    },
    {
      n: 3,
      time: '14:15–14:22',
      mins: 7,
      title: 'Change a file on your laptop',
      result: 'A saved page responds to Darren’s edits',
      render: function () {
        return '' +
          '<p>Inside your personal <b>Documents</b> folder, create a folder named <b>AI Projects</b> with three subfolders inside it:</p>' +
          '<ul>' +
            '<li><code>01 Hello World</code> (move your saved <code>index.html</code> into here)</li>' +
            '<li><code>02 November Finance</code></li>' +
            '<li><code>03 Automations</code></li>' +
          '</ul>' +
          osSwitcherHtml('folder') +
          '<div class="w1-os-panels" data-os-group="folder">' +
            '<div class="w1-os-panel" data-os-panel="mac">' +
              '<h4>Open Terminal in 01 Hello World · Mac</h4>' +
              '<p style="margin:0 0 8px">In Finder, right-click (or Control-click) <b>01 Hello World</b> and choose <b>New Terminal at Folder</b>. Fallback using your actual folder path in quotes (or type <code>cd </code> and drag the folder into Terminal):</p>' +
              codeBlock('Mac · cd fallback', 'cd "/path/to/Documents/AI Projects/01 Hello World"', true) +
            '</div>' +
            '<div class="w1-os-panel" data-os-panel="win">' +
              '<h4>Open PowerShell in 01 Hello World · Windows</h4>' +
              '<p style="margin:0 0 8px">Open <b>01 Hello World</b> in File Explorer, right-click empty space, and choose <b>Open in Terminal</b>. Fallback using your actual folder path in quotes:</p>' +
              codeBlock('Windows · cd fallback', 'cd "C:\\path\\to\\Documents\\AI Projects\\01 Hello World"', true) +
            '</div>' +
          '</div>' +
          '<p>Start Claude Code in that folder and complete browser sign-in if prompted:</p>' +
          codeBlock('Launch Claude Code', 'claude', true) +
          '<p>Check the working folder shown at startup, then ask:</p>' +
          codeBlock('Check visible files', 'Which files can you see in this folder?', false) +
          '<p>Now ask Claude Code to edit your local file directly:</p>' +
          codeBlock('Edit index.html locally', 'Edit index.html in this folder. Add a button labelled “Show today’s date” that displays the date in Irish English. Keep the existing greeting. Tell me which file you changed and how to check it.', false) +
          '<p>Approve the change when prompted, refresh <code>index.html</code> in your browser, and test the new button. Claude.ai created the first version in the browser; Claude Code just edited the saved copy directly on your machine.</p>' +
          '<div class="w1-see"><strong>What you should see</strong>Claude Code reports editing <code>index.html</code>, and refreshing the file in your browser reveals a working "Show today’s date" button formatted in Irish English alongside your original greeting.</div>' +
          '<details class="w1-stuck"><summary>If you get stuck</summary><div class="w1-stuck-body">' +
            '<ul>' +
              '<li>If Claude Code cannot see <code>index.html</code>, check that the file was moved out of <code>Downloads</code> into <code>01 Hello World</code>.</li>' +
              '<li>If local installation still needs attention, we continue smoothly in <a href="https://claude.ai" target="_blank" rel="noopener">claude.ai</a> with the exact same files and finish the local install in a short follow-up.</li>' +
            '</ul>' +
          '</div></details>';
      }
    },
    {
      n: 4,
      time: '14:22–14:28',
      mins: 6,
      title: 'Open the November practice pack',
      result: 'Two files visible in the correct folder',
      render: function () {
        return '' +
          '<p>Download the November practice archive for <b>Harbour Lane Distribution Ltd</b> (a fictional distributor; all figures in euro across budget, actuals, and prior month):</p>' +
          '<div class="w1-dl-row">' +
            '<a class="w1-dl" href="' + ZIP_URL + '" download="Harbour-Lane-November-2026.zip">' +
              '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>' +
              'Download Harbour-Lane-November-2026.zip' +
            '</a>' +
            '<span class="w1-dl-fb">Individual files fallback: <a href="' + CSV_URL + '" download="pnl_nov_2026.csv">pnl_nov_2026.csv</a> · <a href="' + NOTES_URL + '" download="ops_notes.md">ops_notes.md</a></span>' +
          '</div>' +
          '<ol>' +
            '<li>Unzip <code>pnl_nov_2026.csv</code> and <code>ops_notes.md</code> directly into <b>02 November Finance</b>.</li>' +
            '<li>Open <b>02 November Finance</b> in a new Claude Code session (<code>claude</code>).</li>' +
            '<li>Verify that Claude Code sees both files before starting the analysis (and keep the presentation you build in Step 6 in this same folder):</li>' +
          '</ol>' +
          codeBlock('Verify practice pack files', 'Which files can you see in this folder?', false) +
          '<div class="w1-see"><strong>What you should see</strong>Both <code>pnl_nov_2026.csv</code> (13-line November 2026 P&amp;L in euro) and <code>ops_notes.md</code> (notes from department heads) appear directly inside <code>02 November Finance</code>.</div>' +
          '<details class="w1-stuck"><summary>If you get stuck</summary><div class="w1-stuck-body">' +
            '<ul>' +
              '<li>On Windows, right-click the downloaded ZIP and choose <b>Extract All…</b> rather than opening a preview inside the compressed archive.</li>' +
              '<li>If using the browser fallback in <code>claude.ai</code>, start a new chat and attach <code>pnl_nov_2026.csv</code> and <code>ops_notes.md</code> directly.</li>' +
            '</ul>' +
          '</div></details>';
      }
    },
    {
      n: 5,
      time: '14:28–14:41',
      mins: 13,
      title: 'Explain the numbers',
      result: 'Darren separates evidence from assumptions',
      render: function () {
        return '' +
          '<p>Start with one deliberately short prompt:</p>' +
          codeBlock('Opening prompt', 'Write the variance commentary for November.', false) +
          '<p>Read the response with a finance leader\'s eye first: <b>Would you send this to your CFO? Which statement would you challenge first?</b></p>' +
          '<p>Use these follow-up prompts one at a time to test the arithmetic, cross-line links, and evidence boundaries:</p>' +
          codeBlock('Follow-up 1 · Reconcile arithmetic', 'Recalculate revenue, costs and profit from the CSV. Compare each with budget and reconcile the movement in profit. Show your arithmetic.', false) +
          codeBlock('Follow-up 2 · Cross-line checks & missing evidence', 'Which movements may be related? Check for possible miscoding across lines before suggesting adjustments. Separate facts, plausible explanations and missing evidence. What would you ask the controller to verify?', false) +
          codeBlock('Follow-up 3 · One-offs, timing & December outlook', 'Which items look one-off, timing-related or likely to recur in December? Explain your confidence in each material finding. Where evidence runs out, tell me which record you need.', false) +
          '<details class="w1-sub"><summary>Use my review standards again</summary><div class="w1-stuck-body">' +
            '<p style="margin-top:4px">Choose one review rule you want Claude to follow every time in this folder, for example: <em>"Flag a suspected misposting and ask for ledger evidence before suggesting an adjustment."</em></p>' +
            codeBlock('Save your approved rule to CLAUDE.md', 'Save my approved review rule to CLAUDE.md in this folder: "Flag a suspected misposting and ask for ledger evidence before suggesting an adjustment." Show me the exact file wording first and write it only when I confirm.', false) +
            '<p>Keep your first output, start a fresh <code>claude</code> session in <code>02 November Finance</code>, and run <code>Write the variance commentary for November.</code> again with the same model to see how your rule changed the output. If you prefer to try this after today\'s call, it stays right here for your follow-up practice.</p>' +
          '</div></details>' +
          '<div class="w1-see"><strong>What you should see</strong>Totals reconciled directly to the CSV, reported facts cleanly separated from plausible explanations, and explicit questions where controller or ledger records are needed.</div>' +
          '<details class="w1-stuck"><summary>If you get stuck</summary><div class="w1-stuck-body">' +
            '<ul><li>If any explanation feels speculative, ask: <em>"Which exact row of pnl_nov_2026.csv and which bullet of ops_notes.md proves that?"</em></li></ul>' +
          '</div></details>';
      }
    },
    {
      n: 6,
      time: '14:41–14:52',
      mins: 11,
      title: 'Build and present the CFO briefing',
      result: 'One working offline HTML file',
      render: function () {
        var cfoPrompt = [
          'Use the November P&L, the operations notes and our reviewed findings to build a presentation for a CFO with three minutes to spare. Save it as November-Briefing.html. Use one self-contained file with inline HTML, CSS and JavaScript. It must open offline in a browser with no external assets, libraries or network calls.',
          '',
          'Design four clear landscape slides. Lead with the business conclusion. Show the bridge from budgeted to actual profit. Explain the material movements and what might carry into December. Finish with the evidence we need, the owner of each question if known and the decisions we can responsibly take now.',
          '',
          'Use large type, concise takeaway headlines, restrained colour and clear euro labels. Include a budget versus actual chart, a click-to-reveal evidence panel and a toggle between euro and percentage variances. Add keyboard arrows, touch-friendly navigation, slide numbers and a print layout. Give tables and charts accessible labels. Avoid animation that distracts from the figures.',
          '',
          'Reconcile every total against the CSV. Distinguish reported results from hypotheses. Flag possible miscoding without treating it as proven. Do not invent missing costs, assume a margin on a one-off order or change the source data. If a number cannot be verified, say what is missing. Test the file if you can and tell me what I should check in my browser.'
        ].join('\n');
        return '' +
          '<p>Turn your verified findings into a standalone four-slide executive briefing inside <code>02 November Finance</code>:</p>' +
          codeBlock('Build November-Briefing.html', cfoPrompt, false) +
          '<p>Open <code>November-Briefing.html</code> locally in your browser, test the keyboard arrows, the <b>€ / %</b> toggle, and the evidence panel, walk through one slide as if presenting to your CFO, and ask Claude for one refinement. Keep this briefing local on your laptop (no public publishing in Session 1).</p>' +
          '<div class="w1-see"><strong>What you should see</strong>A single file named <code>November-Briefing.html</code> in <code>02 November Finance</code> that opens offline with four landscape slides, reconciled figures, working arrow-key navigation, a euro/percentage switch, and an evidence drawer.</div>' +
          '<details class="w1-stuck"><summary>If you get stuck</summary><div class="w1-stuck-body">' +
            '<ul><li>If running in <code>claude.ai</code> in the browser, ask Claude to give you the complete standalone <code>November-Briefing.html</code> file to download, save it into <code>02 November Finance</code>, and open it from disk to verify it runs offline.</li></ul>' +
          '</div></details>';
      }
    },
    {
      n: 7,
      time: '14:52–15:00',
      mins: 8,
      title: 'Plan your next role and next session',
      result: 'Three priorities, practice plan and January date discussed',
      render: function () {
        return '' +
          '<p>Jot down the three recurring month-end tasks you most want AI to take off your plate in your next role, approximate monthly hours, and which one would make the strongest interview demonstration (saved locally in this browser only; describe task types only, never employer records):</p>' +
          '<div class="w1-ws" id="w1Worksheet" aria-label="Your three automation priorities">' +
            wsRowHtml(1, 'e.g. Multi-account bank reconciliation & exception pack') +
            wsRowHtml(2, 'e.g. Supplier PDF invoice matching & FX checks') +
            wsRowHtml(3, 'e.g. Month-end variance bridge & board commentary') +
            '<div class="w1-dl-row">' +
              '<button type="button" class="w1-mini-btn" id="w1CopyPriorities">Copy priorities for Hub Messages</button>' +
              '<span class="w1-dl-fb" id="w1WsSaved" role="status">Saved locally in your browser as you type.</span>' +
            '</div>' +
          '</div>' +
          '<h4 style="margin:22px 0 8px;font:700 17px/1.3 var(--disp);color:var(--navy)">Where we go next</h4>' +
          '<div class="w1-road">' +
            '<div class="w1-road-item"><b>Weeks 2–3 · Automation 1</b>Bank reconciliation, independent control totals, RPA flow map, and adapting solo to a second bank format.</div>' +
            '<div class="w1-road-item"><b>Week 4 · Automation 2</b>Supplier PDF invoice checks, duplicates, credit notes, FX, and safety controls.</div>' +
            '<div class="w1-road-item"><b>Weeks 5–6 · Automation 3</b>Reusable skill + judgement task with attached evidence and line-by-line human review.</div>' +
            '<div class="w1-road-item"><b>Week 7 · Swap test</b>All three automations tested cold on an unseen month with planted exceptions.</div>' +
            '<div class="w1-road-item"><b>Week 8 · Demo day</b>Two-minute recorded demo, decision log, first 90 days plan, and AI Badge Levels 1 &amp; 2.</div>' +
            '<div class="w1-road-item"><b>Transfers anywhere</b>Clear specs, arithmetic tie-outs, evidence separation, and reusable rules carry across Claude, ChatGPT, Copilot, and future agents.</div>' +
          '</div>' +
          '<div class="w1-before-next">' +
            '<h4>Before we meet again</h4>' +
            '<p>Work through <a href="' + L1_CURRICULUM_URL + '" target="_blank" rel="noopener">AI Badge Level 1</a>, including the <a href="' + L1_GITHUB_URL + '" target="_blank" rel="noopener">GitHub Pages tutorial</a>. Rebuild the briefing from the practice files without my help. Bring your three automation priorities and estimated hours. Refine the review rule you chose, or bring one you’d like us to set up together.</p>' +
            '<p>We’ll aim to meet again in the week beginning 4 January 2027, after the Christmas break. We’ll start by checking that you can publish a harmless sample page with GitHub Pages, then build your first bank reconciliation. Use the Hello World page for publishing. Keep the hub, reports and finance files private.</p>' +
            '<p>Send questions through <a href="#thread">Hub Messages</a>. I’ll reply within two working days.</p>' +
          '</div>' +
          '<div class="w1-note-pill"><b>Week 2 finance pack:</b> Separate from today\'s Harbour Lane ZIP, your custom practice finance pack (bank statements, ledger extract, supplier invoices, FX, and planted exceptions) goes up on the Week 2 card before Session 2.</div>' +
          '<div class="w1-see"><strong>What you should see</strong>Three candidate priorities captured with monthly hours, your Christmas-break practice plan clear, and Hub Messages ready whenever a question comes up.</div>';
      }
    }
  ];

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function codeBlock(label, text, isCmd) {
    return '<div class="w1-code' + (isCmd ? ' is-cmd' : '') + '">' +
      '<div class="w1-code-bar"><span class="w1-code-lbl">' + esc(label) + '</span>' +
      '<button type="button" class="w1-copy" data-copy-code>Copy</button></div>' +
      '<pre><code>' + esc(text) + '</code></pre></div>';
  }

  function osSwitcherHtml(group) {
    return '<div class="w1-os-bar" role="tablist" aria-label="Choose operating system" data-os-bar="' + esc(group) + '">' +
      '<button type="button" role="tab" class="w1-os-tab" data-os="mac" aria-selected="true">Mac · Terminal</button>' +
      '<button type="button" role="tab" class="w1-os-tab" data-os="win" aria-selected="false">Windows · PowerShell</button>' +
      '<button type="button" role="tab" class="w1-os-tab" data-os="both" aria-selected="false">Show both</button>' +
    '</div>';
  }

  function wsRowHtml(i, ph) {
    return '<div class="w1-ws-row" data-ws-row="' + i + '">' +
      '<span class="w1-ws-idx">#' + i + '</span>' +
      '<input type="text" data-ws="task" placeholder="' + esc(ph) + '" aria-label="Priority ' + i + ' month-end task">' +
      '<input type="number" min="0" max="200" step="0.5" data-ws="hours" placeholder="Hours / mo" aria-label="Priority ' + i + ' monthly hours">' +
      '<label class="w1-ws-demo"><input type="radio" name="w1InterviewDemo" value="' + i + '"> Best interview demo</label>' +
    '</div>';
  }

  function detectDefaultOs() {
    try {
      var saved = localStorage.getItem('db-w1-os');
      if (saved === 'mac' || saved === 'win' || saved === 'both') return saved;
    } catch (e) {}
    var ua = (navigator.userAgent || '') + ' ' + (navigator.platform || '');
    if (/Win/i.test(ua)) return 'win';
    return 'mac';
  }

  function applyOs(os) {
    try { localStorage.setItem('db-w1-os', os); } catch (e) {}
    document.querySelectorAll('.w1-os-bar').forEach(function (bar) {
      bar.querySelectorAll('.w1-os-tab').forEach(function (tab) {
        tab.setAttribute('aria-selected', String(tab.dataset.os === os));
      });
    });
    document.querySelectorAll('.w1-os-panels').forEach(function (wrap) {
      wrap.classList.toggle('both', os === 'both');
      wrap.querySelectorAll('[data-os-panel]').forEach(function (p) {
        p.hidden = (os !== 'both' && p.dataset.osPanel !== os);
      });
    });
  }

  function copyWithFallback(pre, btn) {
    var code = pre ? pre.textContent : '';
    var done = function () {
      btn.textContent = '✓ Copied';
      btn.classList.add('copied');
      clearTimeout(btn._t);
      btn._t = setTimeout(function () {
        btn.textContent = 'Copy';
        btn.classList.remove('copied');
      }, 1800);
    };
    var selectPre = function () {
      try {
        var r = document.createRange();
        r.selectNodeContents(pre);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(r);
      } catch (e) {}
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(done).catch(function () {
        selectPre();
        try { if (document.execCommand('copy')) return done(); } catch (e) {}
        btn.textContent = 'Selected (⌘C / Ctrl+C)';
      });
    } else {
      selectPre();
      try { if (document.execCommand('copy')) return done(); } catch (e) {}
      btn.textContent = 'Selected (⌘C / Ctrl+C)';
    }
  }

  function setStepOpen(n, open, opts) {
    var card = document.getElementById('s1-step-' + n);
    if (!card) return;
    var btn = card.querySelector('.w1-step-btn');
    var body = document.getElementById('s1-body-' + n);
    card.setAttribute('data-open', open ? 'true' : 'false');
    if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (body) body.hidden = !open;
    syncRail(open ? n : getFirstOpenStep());
    if (opts && opts.scroll) {
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (opts && opts.focus && btn) {
      btn.focus({ preventScroll: true });
    }
    if (opts && opts.hash) {
      try { history.replaceState(null, '', '#s1-step-' + n); } catch (e) {}
    }
  }

  function getFirstOpenStep() {
    for (var i = 1; i <= STEPS.length; i++) {
      var c = document.getElementById('s1-step-' + i);
      if (c && c.getAttribute('data-open') === 'true') return i;
    }
    return 1;
  }

  function syncRail(activeN) {
    document.querySelectorAll('.w1-rail-link').forEach(function (b) {
      b.classList.toggle('is-active', +b.dataset.stepJump === activeN);
    });
  }

  function syncAuthUi(user) {
    var status = document.getElementById('w1AuthStatus');
    var actions = document.getElementById('w1AuthActions');
    if (!status || !actions) return;
    actions.innerHTML = '';
    if (user) {
      var who = user.displayName || user.email || 'your account';
      status.textContent = 'Signed in as ' + who + '. Your hub is connected and Level 1 tutorials are ready.';
      var a = document.createElement('a');
      a.className = 'w1-dl';
      a.href = L1_FIRST_URL;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = 'Open Level 1 · Lesson 1 (Hello World) ↗';
      actions.appendChild(a);
    } else {
      status.textContent = 'Sign in with LinkedIn or Google (both verified on aibadge.app) to connect your hub, then open Lesson 1 in a new tab.';
      if (window.dbAuth && typeof window.dbAuth.signInBlock === 'function') {
        var blk = window.dbAuth.signInBlock();
        blk.style.width = '100%';
        blk.style.maxWidth = '380px';
        actions.appendChild(blk);
      } else {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'w1-dl';
        btn.textContent = 'Secure your hub';
        btn.addEventListener('click', function () {
          if (window.dbAuth && window.dbAuth.openSignIn) window.dbAuth.openSignIn();
        });
        actions.appendChild(btn);
      }
      var l1 = document.createElement('a');
      l1.href = L1_FIRST_URL;
      l1.target = '_blank';
      l1.rel = 'noopener';
      l1.style.color = '#f4e2a6';
      l1.style.fontSize = '14px';
      l1.textContent = 'Open Lesson 1 (Hello World) in a new tab ↗';
      actions.appendChild(l1);
    }
  }

  function initWorksheet() {
    var ws = document.getElementById('w1Worksheet');
    if (!ws) return;
    var KEY = 'db-w1-priorities';
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && Array.isArray(saved.rows)) {
        saved.rows.forEach(function (r, idx) {
          var row = ws.querySelector('[data-ws-row="' + (idx + 1) + '"]');
          if (!row) return;
          if (r.task) row.querySelector('[data-ws="task"]').value = r.task;
          if (r.hours) row.querySelector('[data-ws="hours"]').value = r.hours;
        });
        if (saved.demo) {
          var rad = ws.querySelector('input[name="w1InterviewDemo"][value="' + saved.demo + '"]');
          if (rad) rad.checked = true;
        }
      }
    } catch (e) {}

    var persist = function () {
      var rows = [1, 2, 3].map(function (i) {
        var row = ws.querySelector('[data-ws-row="' + i + '"]');
        return {
          task: (row.querySelector('[data-ws="task"]').value || '').trim(),
          hours: (row.querySelector('[data-ws="hours"]').value || '').trim()
        };
      });
      var checked = ws.querySelector('input[name="w1InterviewDemo"]:checked');
      var payload = { rows: rows, demo: checked ? checked.value : '' };
      try { localStorage.setItem(KEY, JSON.stringify(payload)); } catch (e) {}
      return payload;
    };

    ws.addEventListener('input', persist);
    ws.addEventListener('change', persist);

    var copyBtn = document.getElementById('w1CopyPriorities');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var d = persist();
        var lines = ['My 3 month-end automation priorities:'];
        d.rows.forEach(function (r, idx) {
          var n = idx + 1;
          var tag = String(d.demo) === String(n) ? ' [Best interview demo]' : '';
          lines.push(n + '. ' + (r.task || '(not filled yet)') + (r.hours ? ' (' + r.hours + ' h/month)' : '') + tag);
        });
        var txt = lines.join('\n');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () {
            copyBtn.textContent = '✓ Copied priorities';
            setTimeout(function () { copyBtn.textContent = 'Copy priorities for Hub Messages'; }, 1800);
          });
        }
      });
    }
  }

  function mount() {
    var host = document.getElementById('w1Mount');
    if (!host) return;

    var railItems = STEPS.map(function (s) {
      return '<li><button type="button" class="w1-rail-link' + (s.n === 1 ? ' is-active' : '') + '" data-step-jump="' + s.n + '">' +
        '<span class="w1-rail-num">' + s.n + '</span>' +
        '<span>' + esc(s.title) + '</span>' +
        '<span class="w1-rail-min">' + s.mins + 'm</span>' +
      '</button></li>';
    }).join('');

    var stepCards = STEPS.map(function (s, idx) {
      var isFirst = idx === 0;
      var nextN = idx < STEPS.length - 1 ? STEPS[idx + 1].n : 0;
      var nextTitle = nextN ? STEPS[idx + 1].title : '';
      return '<article class="w1-step" id="s1-step-' + s.n + '" data-open="' + (isFirst ? 'true' : 'false') + '">' +
        '<button type="button" class="w1-step-btn" aria-expanded="' + (isFirst ? 'true' : 'false') + '" aria-controls="s1-body-' + s.n + '" data-step-toggle="' + s.n + '">' +
          '<span class="w1-num">' + s.n + '</span>' +
          '<div class="w1-step-summary">' +
            '<div class="w1-step-top"><span class="w1-step-time">' + esc(s.time) + ' · ' + s.mins + ' min</span></div>' +
            '<h3 class="w1-step-title">' + esc(s.title) + '</h3>' +
            '<p class="w1-step-res"><b>Result</b>' + esc(s.result) + '</p>' +
          '</div>' +
          '<svg class="w1-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>' +
        '</button>' +
        '<div class="w1-step-body" id="s1-body-' + s.n + '"' + (isFirst ? '' : ' hidden') + '>' +
          s.render() +
          '<div class="w1-step-foot">' +
            '<span style="font:500 12px/1 var(--mono);color:#6b6d80">Step ' + s.n + ' of ' + STEPS.length + ' · Dublin time</span>' +
            (nextN ? '<button type="button" class="w1-next" data-step-next="' + nextN + '">Next step: ' + esc(nextTitle) + ' →</button>'
                   : '<a class="w1-next" href="#review-s1" style="text-decoration:none;color:#fff">Review this session ↓</a>') +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');

    host.innerHTML = '' +
      '<div class="w1-head">' +
        '<div>' +
          '<p class="k">Session 1 of 8 · Live workspace</p>' +
          '<h2>From Hello World <em>to the boardroom.</em></h2>' +
        '</div>' +
        '<div class="w1-head-actions">' +
          '<button type="button" class="w1-mini-btn" id="w1ExpandAll">Expand all 7 steps</button>' +
          '<button type="button" class="w1-mini-btn" id="w1CollapseAll">Collapse all</button>' +
        '</div>' +
      '</div>' +
      '<div class="w1-grid">' +
        '<aside class="w1-rail" aria-label="Session 1 steps">' +
          '<p class="w1-rail-title">60-minute timeline</p>' +
          '<ol class="w1-rail-list">' + railItems + '</ol>' +
        '</aside>' +
        '<div class="w1-timeline">' + stepCards + '</div>' +
      '</div>';

    applyOs(detectDefaultOs());
    initWorksheet();

    if (window.dbAuth && typeof window.dbAuth.onChange === 'function') {
      window.dbAuth.onChange(syncAuthUi);
    } else {
      syncAuthUi(null);
      window.addEventListener('db-auth', function () {
        if (window.dbAuth && window.dbAuth.onChange) window.dbAuth.onChange(syncAuthUi);
      });
    }

    host.addEventListener('click', function (e) {
      var tog = e.target.closest('[data-step-toggle]');
      if (tog) {
        var n = +tog.dataset.stepToggle;
        var card = document.getElementById('s1-step-' + n);
        var open = card && card.getAttribute('data-open') === 'true';
        setStepOpen(n, !open, { hash: !open });
        return;
      }
      var jump = e.target.closest('[data-step-jump]');
      if (jump) {
        setStepOpen(+jump.dataset.stepJump, true, { scroll: true, focus: true, hash: true });
        return;
      }
      var nxt = e.target.closest('[data-step-next]');
      if (nxt) {
        setStepOpen(+nxt.dataset.stepNext, true, { scroll: true, focus: true, hash: true });
        return;
      }
      var osTab = e.target.closest('.w1-os-tab');
      if (osTab) {
        applyOs(osTab.dataset.os);
        return;
      }
      var cp = e.target.closest('[data-copy-code]');
      if (cp) {
        var wrap = cp.closest('.w1-code');
        var pre = wrap ? wrap.querySelector('pre') : null;
        copyWithFallback(pre, cp);
        return;
      }
    });

    document.getElementById('w1ExpandAll').addEventListener('click', function () {
      STEPS.forEach(function (s) { setStepOpen(s.n, true); });
    });
    document.getElementById('w1CollapseAll').addEventListener('click', function () {
      STEPS.forEach(function (s) { setStepOpen(s.n, false); });
    });

    // Hero actions & shortcuts
    var startBtn = document.getElementById('w1StartBtn');
    if (startBtn) {
      startBtn.addEventListener('click', function (e) {
        e.preventDefault();
        setStepOpen(1, true, { scroll: true, focus: true, hash: true });
      });
    }
    var scSetup = document.getElementById('w1ScSetup');
    if (scSetup) {
      scSetup.addEventListener('click', function (e) {
        e.preventDefault();
        setStepOpen(2, true, { scroll: true, focus: true, hash: true });
      });
    }
    var scL1 = document.getElementById('w1ScL1');
    if (scL1) {
      scL1.addEventListener('click', function (e) {
        if (window.dbAuth && window.dbAuth.user) {
          // Signed in: follow href straight to first Level 1 lesson in new tab
          return;
        }
        e.preventDefault();
        setStepOpen(1, true, { scroll: true, focus: true, hash: true });
        if (window.dbAuth && window.dbAuth.openSignIn) window.dbAuth.openSignIn();
      });
    }

    // Deep-link hash support (#s1-step-1 .. #s1-step-7)
    function checkHash() {
      var m = (location.hash || '').match(/^#s1-step-([1-7])$/);
      if (m) {
        var targetN = +m[1];
        STEPS.forEach(function (s) { setStepOpen(s.n, s.n === targetN); });
        setTimeout(function () {
          var el = document.getElementById('s1-step-' + targetN);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 40);
      }
    }
    window.addEventListener('hashchange', checkHash);
    checkHash();
  }

  // Expose helper so clicking Week 1 card in the 8-week overview can jump cleanly to #week-1
  window.openWeek1Workspace = function (stepN) {
    var n = stepN || 1;
    setStepOpen(n, true, { scroll: true, focus: true, hash: true });
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
