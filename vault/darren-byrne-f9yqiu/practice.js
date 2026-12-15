/* Practice between sessions (15 Dec 2026, Victor: "guided, text only with cards he can mark complete INSIDE his own page
   in parallel to aibadge ones"). Each card is one short, Windows-first exercise built on what we did in Session 1, with the
   matching AI Badge lesson alongside. Ticks are kept on this device (localStorage). */
(function () {
  'use strict';
  var KEY = 'db-practice-v1';
  var BADGE = '../../tutorials/';
  var CARDS = [
    {
      id: 'p1', tag: 'Ten minutes', title: 'Give your work a home folder',
      why: 'Last time Claude Code started in your user folder, so index.html landed there. From now on every project gets its own folder, and Claude Code only works inside the folder you start it in.',
      steps: [
        ['Open <b>Windows PowerShell</b> from the Start menu.', null],
        ['Make a folder for the programme and a first project inside it:', 'mkdir "$HOME\\Documents\\AI-Programme\\01-hello-world"'],
        ['Move into it:', 'cd "$HOME\\Documents\\AI-Programme\\01-hello-world"'],
        ['Start Claude Code there:', 'claude'],
        ['Ask for the page again, now in the right place:', 'Build a single self-contained HTML file called index.html. Show "Hello, Darren" and a button that changes the greeting. Include all CSS and JavaScript in the file. Make it work offline.']
      ],
      done: 'File Explorer shows index.html inside Documents\\AI-Programme\\01-hello-world, and double-clicking it opens your page.',
      badge: ['ai-on-terminal/ai-on-terminal.html', 'AI on the Terminal']
    },
    {
      id: 'p2', tag: 'Fifteen minutes', title: 'Three changes, one at a time',
      why: 'The habit that matters most: ask, refresh, check, then ask again. Small steps keep you in control of what changed.',
      steps: [
        ['In the same PowerShell window, with Claude Code running in 01-hello-world, ask for one visual change:', 'Change the background to a deep navy and make the greeting text gold.'],
        ['Refresh the page in your browser and check it did exactly that.', null],
        ['Ask for one change you can interact with:', 'Add a second button that shows today\'s date when I click it.'],
        ['Ask for one change of your own choosing. Keep it to one thing.', null],
        ['Ask Claude Code to explain what it changed, in plain English:', 'Explain in three short bullet points what you changed in index.html and why.']
      ],
      done: 'Your page shows all three changes after a refresh, and you could explain each one to a colleague.',
      badge: ['hello-world-2/hello-world-2.html', 'Hello World 2']
    },
    {
      id: 'p3', tag: 'For fun', title: 'Make something just for you',
      why: 'Play is how the limits become obvious. A game or a card for the family teaches you more about iterating than another work task.',
      steps: [
        ['Make a new folder and start Claude Code in it:', 'mkdir "$HOME\\Documents\\AI-Programme\\03-just-for-fun"; cd "$HOME\\Documents\\AI-Programme\\03-just-for-fun"; claude'],
        ['Ask for a game or a Christmas card. One line is enough:', 'Code a simple and fun retro game as a single HTML file called index.html, with all CSS and JavaScript inside.'],
        ['Open it, play it, then ask for two changes, one at a time.', null]
      ],
      done: 'Something in that folder makes you smile, and it has changed twice since the first version.',
      badge: ['retro-game/retro-game.html', 'Retro Game']
    },
    {
      id: 'p4', tag: 'Five minutes', title: 'Stuck? Screenshot it',
      why: 'This is how we fixed the install in Session 1. When something errors, a screenshot plus one line about what you were trying to do gets you unstuck faster than searching.',
      steps: [
        ['Press <b>Windows + Shift + S</b> and select the error on screen.', null],
        ['Open Claude.ai, paste the screenshot, and add one line:', 'I\'m on Windows PowerShell. I was trying to [what you were doing]. Here is what I see. What should I type next?'],
        ['Run only one suggested step at a time, then screenshot again if it is still not right.', null]
      ],
      done: 'You have used this once on any small problem, even one you could have solved yourself.',
      badge: null
    },
    {
      id: 'p5', tag: 'Twenty minutes', title: 'Bare brief, then rich context',
      why: 'The finance half of week one. The same question asked twice shows how much better the answer gets when the brief says what to check.',
      steps: [
        ['Download the practice pack from the top of this page (Download practice ZIP), then unpack it into its own folder:', 'Expand-Archive "$HOME\\Downloads\\Harbour-Lane-November-2026.zip" -DestinationPath "$HOME\\Documents\\AI-Programme\\02-harbour-lane"'],
        ['Move in and start Claude Code:', 'cd "$HOME\\Documents\\AI-Programme\\02-harbour-lane"; claude'],
        ['Ask the bare question first:', 'Write the variance commentary for November.'],
        ['Then ask the rich one:', 'Recalculate revenue, costs and profit from pnl_nov_2026.csv. Compare each with budget and reconcile the movement in profit. Show your arithmetic. Use ops_notes.md only to suggest explanations, and label each one as confirmed or a hypothesis.'],
        ['Compare the two answers. Note one claim the first answer made that the second one checked.', null]
      ],
      done: 'You can point to a number in the second answer and show where it came from in the CSV. Everything in the pack is fictional, so nothing real leaves your laptop.',
      badge: null
    },
    {
      id: 'p6', tag: 'Ten minutes', title: 'Your first instructions file',
      why: 'Claude Code reads a file called CLAUDE.md in your folder before every task. Three good rules there save you repeating yourself.',
      steps: [
        ['In the 02-harbour-lane folder, with Claude Code running, ask:', 'Create a CLAUDE.md in this folder with three rules: use UK English and euro; always show your arithmetic; never change the source CSV or notes. Show me the wording before you save it.'],
        ['Approve it, then ask the bare question again and see whether the rules changed the answer:', 'Write the variance commentary for November.']
      ],
      done: 'CLAUDE.md sits in the folder, and the bare question now gets arithmetic without you asking for it.',
      badge: ['your-ai-workspace/your-ai-workspace.html', 'Your AI Workspace']
    },
    {
      id: 'p7', tag: 'Optional', title: 'Put a page online (we do this together in Session 2)',
      why: 'Publishing a harmless page is the first step of Session 2. Try it now if you are curious; if it fights you, stop and we will do it together.',
      steps: [
        ['Follow the AI Badge GitHub lesson with your Hello World page only.', null],
        ['Keep this hub, reports and every finance file off GitHub.', null]
      ],
      done: 'Your Hello World page opens on a public web address, or you stopped at the first snag and noted where.',
      badge: ['GitHub/GitHub.html', 'GitHub Guide']
    }
  ];

  function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  function code(text) {
    var cmd = /^(mkdir|cd|claude|Expand-Archive)\b/.test(text);
    return '<div class="w1-code' + (cmd ? ' is-cmd' : '') + '"><div class="w1-code-bar"><span class="w1-code-lbl">' + (cmd ? 'PowerShell' : 'Ask Claude Code') + '</span>' +
      '<button type="button" class="w1-copy" data-pr-copy>Copy</button></div><pre><code>' + esc(text) + '</code></pre></div>';
  }

  function cardHtml(c, i, st) {
    var on = !!st[c.id];
    return '<article class="pr-card' + (on ? ' is-done' : '') + '" data-id="' + c.id + '">' +
      '<div class="pr-top"><span class="pr-num">' + (i + 1) + '</span><div class="pr-head"><small>' + esc(c.tag) + '</small><h3>' + esc(c.title) + '</h3></div>' +
        '<button type="button" class="pr-tick" aria-pressed="' + on + '" data-pr-tick>' + (on ? '✓ Done' : 'Mark complete') + '</button></div>' +
      '<p class="pr-why">' + esc(c.why) + '</p>' +
      '<details class="pr-steps"><summary>Show the steps</summary><ol>' +
        c.steps.map(function (s) { return '<li><p>' + s[0] + '</p>' + (s[1] ? code(s[1]) : '') + '</li>'; }).join('') +
      '</ol><div class="pr-done"><b>You\'re done when</b> ' + esc(c.done) + '</div>' +
      (c.badge ? '<a class="pr-badge" href="' + BADGE + c.badge[0] + '" target="_blank" rel="noopener">Alongside it in AI Badge: ' + esc(c.badge[1]) + ' ↗</a>' : '') +
      '</details></article>';
  }

  function render(host) {
    var st = load();
    var n = CARDS.filter(function (c) { return st[c.id]; }).length;
    var hw = document.getElementById('hwCount');
    if (hw) hw.textContent = n ? n + ' of ' + CARDS.length + ' done' : CARDS.length + ' tasks';
    host.innerHTML =
      '<p class="k">Practice between sessions</p>' +
      '<h2>Try these <em>on your own.</em></h2>' +
      '<p class="lede">Short guided exercises in plain text, in order. Each one builds on Session 1 and sits alongside a lesson in your AI Badge. Tick each one off as you go; we\'ll look at how you got on at the start of Session 2.</p>' +
      '<div class="pr-progress" role="status"><span class="pr-bar"><i style="width:' + Math.round(n / CARDS.length * 100) + '%"></i></span><b>' + n + ' of ' + CARDS.length + ' done</b></div>' +
      '<div class="pr-grid">' + CARDS.map(function (c, i) { return cardHtml(c, i, st); }).join('') + '</div>';
  }

  function boot() {
    var host = document.getElementById('practiceMount');
    if (!host) return;
    render(host);
    host.addEventListener('click', function (e) {
      var t = e.target.closest('[data-pr-tick]');
      if (t) {
        var id = t.closest('.pr-card').dataset.id, st = load();
        if (st[id]) delete st[id]; else st[id] = new Date().toISOString();
        save(st);
        var open = Array.prototype.map.call(host.querySelectorAll('.pr-steps'), function (d) { return d.open; });
        render(host);
        host.querySelectorAll('.pr-steps').forEach(function (d, i) { d.open = open[i]; });
        return;
      }
      var cp = e.target.closest('[data-pr-copy]');
      if (cp) {
        var pre = cp.closest('.w1-code').querySelector('pre');
        if (pre && navigator.clipboard) navigator.clipboard.writeText(pre.textContent).then(function () {
          cp.textContent = '✓ Copied'; cp.classList.add('copied');
          setTimeout(function () { cp.textContent = 'Copy'; cp.classList.remove('copied'); }, 1600);
        });
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
