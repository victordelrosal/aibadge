/* AI Badge Quest (8 Dec 2026, Victor: "start with the easiest slam dunk yes/no question and earn the user 1 XP ...
   then increases complexity, maybe MCQs, until we get to the harder ones that require a laptop ... same goal: earn L1").
   Ladder: yes/no rounds (1 XP a question) -> multiple-choice rounds (2 XP) -> laptop lessons (10 XP, the desktop
   done rule). Certification still comes only from the L1 lessons and submitted work; the rounds are the on-ramp.
   Round results save to a `quest` map on users/{uid} (owner-writable under the current rules) and to localStorage. */

// Each round is a level on the map: 3 questions. Yes/no: [question, answer true|false, why].
// Multiple choice: [question, [options], index of the right one, why].
var ROUNDS = {
  'yn-1': { world: 1, title: 'First taps', kind: 'yn', qs: [
    ['Is ChatGPT a kind of AI?', true, 'Yes. ChatGPT is an AI chatbot, like Claude and Gemini.'],
    ['Can an AI chatbot make mistakes?', true, 'Yes. They can sound sure and still be wrong.'],
    ['Do you need to know how to code to chat with an AI?', false, 'No. You just type, or talk, in plain words.']
  ]},
  'yn-2': { world: 1, title: 'Everyday AI', kind: 'yn', qs: [
    ['Can you ask an AI to explain something in simpler words?', true, 'Yes. "Explain it like I am 12" works well.'],
    ['Can an AI help you write a first draft of an email?', true, 'Yes. You still read it and fix it before sending.'],
    ['Is it a good idea to paste your passwords into an AI chat?', false, 'No. Never share passwords with any chatbot.']
  ]},
  'yn-3': { world: 1, title: 'Trust but check', kind: 'yn', qs: [
    ['Is everything an AI tells you guaranteed to be true?', false, 'No. Check anything important against a trusted source.'],
    ['Can some AI tools understand photos you upload?', true, 'Yes. Many assistants can describe and read images.'],
    ['Can you ask follow-up questions in the same chat?', true, 'Yes. The chat keeps the earlier messages as context.']
  ]},
  'yn-4': { world: 1, title: 'The bigger picture', kind: 'yn', qs: [
    ['Are Claude and Gemini both AI assistants?', true, 'Yes. Claude is made by Anthropic, Gemini by Google.'],
    ['Does the European Union have a law about AI?', true, 'Yes. The EU AI Act.'],
    ['Should a person stay responsible for work they hand in, even if AI helped?', true, 'Yes. You own what you submit.']
  ]},
  'mc-1': { world: 1, title: 'Prompt basics', kind: 'mc', qs: [
    ['What is a "prompt"?', ['The message you give the AI', 'A phone battery setting', 'An app store', 'A password'], 0, 'A prompt is what you ask or tell the AI.'],
    ['Which prompt will likely get the most useful answer?', ['"photosynthesis"', '"help"', '"Explain photosynthesis to a 12-year-old in 3 sentences"', '"?"'], 2, 'Say who it is for and what shape you want.'],
    ['When an AI states a made-up fact with confidence, it is often called a...', ['Glitch', 'Hallucination', 'Cookie', 'Pop-up'], 1, 'Hallucination: fluent, confident and false.']
  ]},
  'mc-2': { world: 1, title: 'Smart habits', kind: 'mc', qs: [
    ['LLM stands for...', ['Large Language Model', 'Long Learning Machine', 'Live Link Module', 'Local Logic Map'], 0, 'Large Language Model, the engine behind chatbots.'],
    ['Best way to improve a weak answer?', ['Type the same thing in capitals', 'Add context and say what you want', 'Use fewer words', 'Close the app'], 1, 'Context plus a clear goal beats repetition.'],
    ['Which should you NOT paste into a public AI chatbot?', ['A spelling question', 'A recipe idea', "A customer's personal data", 'A public news headline'], 2, 'Personal data about other people stays out.']
  ]},
  'mc-3': { world: 1, title: 'Web and rules', kind: 'mc', qs: [
    ['HTML is used to...', ['Build the structure of web pages', 'Charge your laptop', 'Send text messages', 'Edit photos'], 0, 'HTML is the skeleton of every web page.'],
    ['GitHub is mainly a place to...', ['Watch films', 'Store and share code', 'Book flights', 'Shop online'], 1, 'GitHub stores code and can publish simple websites.'],
    ['The EU AI Act asks organisations that use AI to make sure their staff have enough...', ['Laptops', 'Wi-Fi', 'AI literacy', 'Holidays'], 2, 'Article 4: AI literacy. That is what this badge builds.']
  ]},
  'mc-4': { world: 2, title: 'Terminal warm-up', kind: 'mc', qs: [
    ['A terminal lets you...', ['Control your computer by typing commands', 'Print photos', 'Make phone calls', 'Charge devices'], 0, 'Type a command, the computer runs it.'],
    ['An AI coding agent in the terminal can...', ['Only chat, never touch files', 'Read and edit files in a project, with your permission', 'Turn off the internet', 'Buy software'], 1, 'Agents act on files; you decide what they may do.'],
    ['Before you let an agent run a command, you should...', ['Understand what it will do', 'Close your eyes', 'Restart the laptop', 'Always say yes'], 0, 'Read the command first. You stay in charge.']
  ]}
};

// Same lesson list as index.html window._lmsTutorials (8 Dec 2026). Keep in step when a lesson is added there.
var LESSONS = [
  ['what-is-html',1,'Hello World','🖥️','tutorials/hello-world/hello-world.html'],
  ['hello-world-2',1,'Hello World 2','🔄','tutorials/hello-world-2/hello-world-2.html'],
  ['ai-foundations',1,'AI Foundations 101','🧠','tutorials/ai-foundations/ai-foundations.html',1],
  ['retro-game',1,'Retro Game','🎮','tutorials/retro-game/retro-game.html'],
  ['deploy-github',1,'Deploy to GitHub','🚀','tutorials/GitHub/GitHub.html'],
  ['ai-interviews-you',1,'AI Interviews You','🎤','tutorials/ai-interviews-you/ai-interviews-you.html',1],
  ['five-innovators',1,'The Five Innovators','🐙','tutorials/five-innovators/five-innovators.html',1],
  ['thinking-partner',1,'Thinking Partner','🧭','tutorials/thinking-partner/thinking-partner.html',1],
  ['eu-ai-act',1,'The EU AI Act','⚖️','tutorials/eu-ai-act/eu-ai-act.html',1],
  ['ai-on-terminal',2,'AI on the Terminal','⌨️','tutorials/ai-on-terminal/ai-on-terminal.html',1],
  ['opencode',2,'Install OpenCode','🦊','tutorials/opencode/opencode.html'],
  ['your-ai-workspace',2,'Your AI Workspace','🗂️','tutorials/your-ai-workspace/your-ai-workspace.html',1],
  ['your-ai-team',2,'Your AI Team','👥','tutorials/your-ai-team/your-ai-team.html',1],
  ['your-first-skill',2,'Your First Skill','🧰','tutorials/your-first-skill/your-first-skill.html',1],
  ['the-harness',2,'The Harness','🐎','tutorials/the-harness/the-harness.html'],
  ['l3-keys',3,'Keys to the Agent','🔑'], ['l3-ship',3,'Ship It Hands-Free','🚀'], ['l3-backend',3,'Your First Backend','🗄️'],
  ['l3-rules',3,'Lock the Doors','🛡️'], ['l3-signin',3,'Sign In with Google','👤'], ['l3-secrets',3,'Secrets Stay Server-Side','🤫'],
  ['l3-build-waitlist',3,'Build: The Waitlist App','🧱'], ['l3-build-chat',3,'Build: Chat with Your Data','💬']
].map(function (a) { return { id: a[0], world: a[1], title: a[2], icon: a[3], path: a[4], submit: !!a[5], pending: !a[4], kind: 'lesson' }; });

// The map, easiest first: phone rounds, then laptop lessons. World 2 opens with its own warm-up round.
var MAP = ['yn-1','yn-2','yn-3','yn-4','mc-1','mc-2','mc-3'].map(function (id) { return Object.assign({ id: id }, ROUNDS[id]); })
  .concat(LESSONS.filter(function (t) { return t.world === 1; }))
  .concat([Object.assign({ id: 'mc-4' }, ROUNDS['mc-4'])])
  .concat(LESSONS.filter(function (t) { return t.world > 1; }));

var XP = { yn: 1, mc: 2, lesson: 10 };
var WORLDS = { 1: ['World 1', 'Foundations · earns your AI Badge'], 2: ['World 2', 'AI on the Terminal · bonus'], 3: ['World 3', 'Full Stack · coming soon'] };

var S = { user: null, prog: {}, subs: {}, quest: {}, demo: false };
function $(id) { return document.getElementById(id); }
function toast(msg) { var t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.k); toast.k = setTimeout(function () { t.classList.remove('on'); }, 2600); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

// Score of one level: { stars 0-3, xp, done }.
function scoreOf(L) {
  if (L.kind === 'lesson') {
    if (L.pending) return { stars: 0, xp: 0, done: false };
    var done = L.submit ? !!S.subs[L.id] : !!S.prog[L.id];          // isDone() in index.html
    var half = L.submit && !done && !!S.prog[L.id];                 // watched, work not in yet
    return { stars: done ? 3 : half ? 1 : 0, xp: done ? XP.lesson : 0, done: done };
  }
  var best = S.quest[L.id] || 0;                                     // best correct answers in this round
  return { stars: best, xp: best * XP[L.kind], done: best > 0 };
}

function rankOf() {
  var r = function (ids) { return ids.every(function (id) { return scoreOf(MAP.find(function (L) { return L.id === id; })).done; }); };
  var w1 = LESSONS.filter(function (t) { return t.world === 1; }).map(function (t) { return t.id; });
  var w2 = LESSONS.filter(function (t) { return t.world === 2; }).map(function (t) { return t.id; });
  var w1done = w1.filter(function (id) { return scoreOf(MAP.find(function (L) { return L.id === id; })).done; }).length;
  var steps = [
    ['Rookie', '🐣', true],
    ['Curious', '👀', r(['yn-1','yn-2','yn-3','yn-4'])],
    ['Explorer', '🧭', r(['mc-1','mc-2','mc-3'])],
    ['Builder', '🛠️', w1done >= 3],
    ['AI Badge holder', '🏅', w1done === w1.length],
    ['Terminal Tamer', '⌨️', r(w2.concat(['mc-4']))]
  ];
  var i = 0; while (i + 1 < steps.length && steps[i + 1][2]) i++;
  return { cur: steps[i], next: steps[i + 1] || null, w1done: w1done, w1len: w1.length };
}

function render() {
  var xp = 0, stars = 0, nextL = null;
  MAP.forEach(function (L) { var s = scoreOf(L); L.s = s; xp += s.xp; stars += s.stars; if (!nextL && !L.pending && s.stars < 3) nextL = L; });
  var rk = rankOf(), u = S.user;
  $('who').textContent = (u.displayName || u.email || 'Player').split(' ')[0];
  $('rank').textContent = rk.cur[1] + ' ' + rk.cur[0];
  if (u.photoURL) { var im = new Image(); im.alt = ''; im.src = u.photoURL; $('ava').replaceChildren(im); }
  $('sScore').textContent = xp; $('sStars').textContent = stars; $('sLevels').textContent = rk.w1done + '/' + rk.w1len;
  $('sScore').nextElementSibling.textContent = 'XP'; $('sLevels').nextElementSibling.textContent = 'BADGE';
  $('scoreTop').textContent = xp; $('scorePill').hidden = false;
  var pct = Math.round(rk.w1done / rk.w1len * 100);
  $('barTxt').textContent = rk.next ? 'Next rank: ' + rk.next[0] : 'Top rank!';
  requestAnimationFrame(function () { $('barFill').style.width = Math.max(rk.next ? (MAP.indexOf(nextL) / MAP.length * 100) : 100, 4) + '%'; });
  var cont = $('cont');
  cont.textContent = nextL ? (nextL.kind === 'lesson' ? '💻 Next lesson' : '▶ Play') : '▶ All done';
  cont.onclick = function (e) { if (nextL && nextL.kind !== 'lesson') { e.preventDefault(); openRound(nextL.id); } };
  cont.href = nextL && nextL.kind === 'lesson' ? '/' + nextL.path : '#';

  var html = '', pos = ['c','r','c','l'];
  [1,2,3].forEach(function (w) {
    var list = MAP.filter(function (L) { return L.world === w; });
    html += '<div class="world out"><h2>' + WORLDS[w][0] + '</h2><p>' + WORLDS[w][1] + '</p></div><div class="map">';
    list.forEach(function (L, i) {
      var s = L.s, isNext = nextL && L.id === nextL.id;
      var cls = (L.pending ? 'lock' : s.stars === 3 ? 'done' : isNext ? 'now' : '') + (L.kind !== 'lesson' ? ' q' : '');
      var st = ''; for (var k = 0; k < 3; k++) st += '<span class="' + (k < s.stars ? 'on' : 'off') + '">★</span>';
      var face = L.pending ? '🔒' : L.kind === 'yn' ? '👍' : L.kind === 'mc' ? 'ABC' : L.icon;
      var kindIcon = L.kind === 'lesson' ? '💻' : '📱';
      var xpTag = L.pending ? '' : '<span class="xp">' + (L.kind === 'lesson' ? '+10 XP' : '+' + XP[L.kind] + ' XP each') + '</span>';
      var inner = (isNext ? '<span class="play-tag">' + (L.kind === 'lesson' ? 'ON A LAPTOP' : 'PLAY') + '</span>' : '') +
        '<span class="bub">' + face + '</span><span class="num">' + (i + 1) + '</span><span class="kind" title="' + (L.kind === 'lesson' ? 'Needs a laptop' : 'Phone') + '">' + kindIcon + '</span>' +
        (L.pending ? '' : '<span class="stars">' + st + '</span>') + '<span class="lbl">' + esc(L.title) + '</span>' + xpTag;
      var p = pos[i % 4];
      if (L.pending) html += '<div class="node ' + cls + ' ' + p + '" aria-disabled="true">' + inner + '</div>';
      else if (L.kind === 'lesson') html += '<a class="node ' + cls + ' ' + p + '" href="/' + L.path + '">' + inner + '</a>';
      else html += '<a class="node ' + cls + ' ' + p + '" href="#" data-round="' + L.id + '">' + inner + '</a>';
    });
    html += '</div>';
  });
  $('worlds').innerHTML = html;
  $('worlds').querySelectorAll('[data-round]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); openRound(a.dataset.round); }; });
  $('gate').hidden = true; $('game').hidden = false;
  drawRoads();
  render.last = { xp: xp, rank: rk.cur[0], w1: rk.w1done + '/' + rk.w1len };
}

// Dotted candy road joining the bubbles of each world.
function drawRoads() {
  document.querySelectorAll('.map').forEach(function (m) {
    var b = m.getBoundingClientRect(), pts = [];
    m.querySelectorAll('.bub').forEach(function (n) { var r = n.getBoundingClientRect(); pts.push([r.left - b.left + r.width / 2, r.top - b.top + r.height / 2]); });
    var d = pts.map(function (p, i) {
      if (!i) return 'M' + p[0] + ' ' + p[1];
      var q = pts[i - 1], my = (q[1] + p[1]) / 2;
      return 'C' + q[0] + ' ' + my + ' ' + p[0] + ' ' + my + ' ' + p[0] + ' ' + p[1];
    }).join(' ');
    var old = m.querySelector('.road'); if (old) old.remove();
    m.insertAdjacentHTML('afterbegin', '<svg class="road" aria-hidden="true"><path d="' + d + '" fill="none" stroke="#34186B" stroke-width="20" stroke-linecap="round"/>' +
      '<path d="' + d + '" fill="none" stroke="#FFFBF2" stroke-width="13" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#FF3D6E" stroke-width="13" stroke-dasharray="10 12" stroke-linecap="butt"/></svg>');
  });
}
window.addEventListener('resize', function () { if (!$('game').hidden) drawRoads(); });

// ---- a round: three questions, one tap each, instant feedback, XP pops ----
var R = null;
function openRound(id) {
  R = { id: id, L: ROUNDS[id], i: 0, right: 0, marks: [] };
  $('sheet').hidden = false; document.body.style.overflow = 'hidden';
  showQ();
}
function closeRound() { $('sheet').hidden = true; document.body.style.overflow = ''; R = null; render(); }
$('shClose').onclick = closeRound;

function showQ() {
  var L = R.L, q = L.qs[R.i];
  $('dots').innerHTML = L.qs.map(function (_, k) { return '<i class="' + (R.marks[k] || (k === R.i ? 'cur' : '')) + '"></i>'; }).join('');
  $('qtag').textContent = (L.kind === 'yn' ? 'YES OR NO' : 'PICK ONE') + ' · +' + XP[L.kind] + ' XP';
  $('qtext').textContent = q[0];
  $('why').textContent = '';
  var ans = $('ans');
  ans.className = 'ans' + (L.kind === 'yn' ? ' two' : '');
  ans.innerHTML = L.kind === 'yn'
    ? '<button class="btn" data-v="1">Yes</button><button class="btn no-btn" data-v="0">No</button>'
    : q[1].map(function (o, k) { return '<button class="btn opt" data-v="' + k + '">' + esc(o) + '</button>'; }).join('');
  ans.querySelectorAll('button').forEach(function (b) { b.onclick = function () { pick(b); }; });
}

function pick(b) {
  var L = R.L, q = L.qs[R.i], v = +b.dataset.v;
  var correct = L.kind === 'yn' ? (v === 1) === q[1] : v === q[2];
  b.classList.add('held');                                         // the tapped answer stays pushed in
  var rightV = L.kind === 'yn' ? (q[1] ? 1 : 0) : q[2];
  $('ans').querySelectorAll('button').forEach(function (x) {
    x.disabled = true;
    if (+x.dataset.v === rightV) x.classList.add('right'); else if (x === b) x.classList.add('wrong');
  });
  R.marks[R.i] = correct ? 'ok' : 'no';
  if (correct) { R.right++; popXP('+' + XP[L.kind] + ' XP'); setTimeout(function () { haptic('good'); }, 90); }
  else setTimeout(function () { haptic('bad'); }, 90);
  $('why').textContent = (correct ? 'Right! ' : 'Not quite. ') + q[L.kind === 'yn' ? 2 : 3];
  setTimeout(function () { R.i++; if (R.i < L.qs.length) showQ(); else finish(); }, correct ? 1300 : 2600);
}

function popXP(t) { var p = $('pop'); p.textContent = t; p.classList.remove('go'); void p.offsetWidth; p.classList.add('go'); }

function finish() {
  var L = R.L, prev = S.quest[R.id] || 0;
  if (R.right > prev) { S.quest[R.id] = R.right; saveQuest(); }
  $('dots').innerHTML = L.qs.map(function (_, k) { return '<i class="' + R.marks[k] + '"></i>'; }).join('');
  $('qtag').textContent = 'ROUND DONE';
  var st = ''; for (var k = 0; k < 3; k++) st += k < R.right ? '⭐' : '☆';
  $('qtext').innerHTML = '<span class="result"><span class="big">' + st + '</span><br>' + R.right + ' of ' + L.qs.length + ' · +' + R.right * XP[L.kind] + ' XP</span>';
  $('why').textContent = R.right === L.qs.length ? 'Perfect round!' : 'Play again any time for 3 stars.';
  var ans = $('ans'); ans.className = 'ans';
  ans.innerHTML = '<button class="btn" id="goNext">Next level</button>' + (R.right < L.qs.length ? '<button class="btn gold" id="again">Try again</button>' : '');
  $('goNext').onclick = function () {
    var id = R.id; closeRound();
    var i = MAP.findIndex(function (x) { return x.id === id; }), n = MAP[i + 1];
    if (n && n.kind !== 'lesson') openRound(n.id);
  };
  if ($('again')) $('again').onclick = function () { openRound(R.id); };
}

// ---- haptics: Android buzzes through navigator.vibrate. iPhone Safari has no vibrate, but toggling a native
// <input type=checkbox switch> plays the system tick (Safari 18 and later), so a hidden switch stands in for it.
var hapSwitch = null;
function hapTick() {
  if (!hapSwitch) {
    var lb = document.createElement('label'); lb.setAttribute('aria-hidden', 'true');
    lb.style.cssText = 'position:fixed;left:0;bottom:0;width:1px;height:1px;opacity:0;overflow:hidden;pointer-events:none';
    var cb = document.createElement('input'); cb.type = 'checkbox'; cb.setAttribute('switch', ''); cb.tabIndex = -1;
    lb.appendChild(cb); document.body.appendChild(lb); hapSwitch = lb;
  }
  hapSwitch.click();
}
function haptic(kind) {
  var pat = { tap: 10, good: [14, 60, 22], bad: [40] }[kind] || 10;
  if (navigator.vibrate) { navigator.vibrate(pat); return; }
  hapTick();
  if (kind === 'good') setTimeout(hapTick, 90);
  if (kind === 'bad') { setTimeout(hapTick, 70); setTimeout(hapTick, 140); }
}

// ---- press feel: physical keys with a real spring (8 Dec 2026, v2) ----
// Every .btn gets three layers (shadow, wall, cap). A MutationObserver re-wraps a button whenever its text is replaced.
function keyify(btn) {
  if (btn.querySelector(':scope > .k-cap')) return;
  var cap = document.createElement('span'); cap.className = 'k-cap';
  while (btn.firstChild) cap.appendChild(btn.firstChild);
  var sh = document.createElement('span'); sh.className = 'k-sh';
  var wall = document.createElement('span'); wall.className = 'k-wall';
  btn.append(sh, wall, cap);
  if (btn.classList.contains('held')) pose(btn, 1, 0);
}
function keyifyAll(root) { (root.querySelectorAll ? root : document).querySelectorAll('.btn').forEach(keyify); }
new MutationObserver(function (ms) {
  ms.forEach(function (m) {
    var b = m.target.closest && m.target.closest('.btn');
    if (b && !b.querySelector(':scope > .k-cap')) keyify(b);
    m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { if (n.matches('.btn')) keyify(n); keyifyAll(n); } });
  });
}).observe(document.body, { childList: true, subtree: true, characterData: true });
keyifyAll(document);

var REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
function liftOf(btn) { return parseFloat(getComputedStyle(btn).getPropertyValue('--lift')) || 9; }
// Pose of a key at depth d (0 = rest, 1 = bottomed out) with squash q (+ squashes, - stretches).
function capT(L, d, q) { return 'translateY(' + (-L + d * (L - 1)).toFixed(2) + 'px) scale(' + (1 + q * 0.012).toFixed(4) + ',' + (1 - q * 0.03).toFixed(4) + ')'; }
function shT(d) { return 'translateY(' + (6 - d * 5).toFixed(2) + 'px) scale(' + (1 - d * 0.03).toFixed(4) + ')'; }
function pose(btn, d, q) {
  var cap = btn.querySelector(':scope > .k-cap'), sh = btn.querySelector(':scope > .k-sh'); if (!cap) return;
  var L = liftOf(btn); cap.getAnimations().forEach(function (a) { a.cancel(); }); sh.getAnimations().forEach(function (a) { a.cancel(); });
  cap.style.transform = capT(L, d, q); sh.style.transform = shT(d); sh.style.opacity = String(1 - d * 0.45);
}
// Damped spring from depth 1 back to 0: x'' = -k x - c x'. Sampled at 60 fps until it settles; squash follows the
// spring's acceleration so the cap stretches as it shoots up and squashes when it lands.
function springFrames(k, c) {
  var x = 1, v = 0, dt = 1 / 60, out = [];
  for (var i = 0; i < 90; i++) {
    var acc = -k * x - c * v; v += acc * dt; x += v * dt;
    out.push({ d: x, q: Math.max(-1, Math.min(1, acc / 900)) });
    if (i > 12 && Math.abs(x) < 0.004 && Math.abs(v) < 0.05) break;
  }
  out.push({ d: 0, q: 0 });
  return out;
}
var SPRING = springFrames(620, 15);        // ~0.45 s, overshoots about a fifth of the travel above rest, one small bounce
function press(btn) {
  var cap = btn.querySelector(':scope > .k-cap'), sh = btn.querySelector(':scope > .k-sh'); if (!cap) return;
  var L = liftOf(btn), from = getComputedStyle(cap).transform, fromSh = getComputedStyle(sh).transform;
  cap.getAnimations().forEach(function (a) { a.cancel(); }); sh.getAnimations().forEach(function (a) { a.cancel(); });
  var dur = REDUCED ? 1 : 55;
  cap.animate([{ transform: from === 'none' ? capT(L, 0, 0) : from }, { transform: capT(L, 1, 1) }], { duration: dur, easing: 'cubic-bezier(.3,.9,.4,1)', fill: 'forwards' });
  sh.animate([{ transform: fromSh === 'none' ? shT(0) : fromSh, opacity: 1 }, { transform: shT(1), opacity: .55 }], { duration: dur, easing: 'cubic-bezier(.3,.9,.4,1)', fill: 'forwards' });
}
function release(btn) {
  var cap = btn.querySelector(':scope > .k-cap'), sh = btn.querySelector(':scope > .k-sh'); if (!cap) return;
  var L = liftOf(btn);
  cap.getAnimations().forEach(function (a) { a.cancel(); }); sh.getAnimations().forEach(function (a) { a.cancel(); });
  if (REDUCED) { pose(btn, 0, 0); return; }
  cap.style.transform = ''; sh.style.transform = ''; sh.style.opacity = '';
  var dur = SPRING.length * 1000 / 60;
  cap.animate(SPRING.map(function (f) { return { transform: capT(L, f.d, f.q) }; }), { duration: dur, easing: 'linear' });
  sh.animate(SPRING.map(function (f) { var d = Math.max(-0.4, f.d); return { transform: shT(d), opacity: Math.min(1, 1 - d * 0.45) }; }), { duration: dur, easing: 'linear' });
}
// Map bubbles: a squeeze, then a springy pop back.
function bubPress(bub) { bub.getAnimations().forEach(function (a) { if (a.id === 'k') a.cancel(); }); var a = bub.animate([{ transform: 'scale(1)' }, { transform: 'translateY(4px) scale(1.04,.9)' }], { duration: 60, easing: 'ease-out', fill: 'forwards' }); a.id = 'k'; }
function bubRelease(bub) { bub.getAnimations().forEach(function (a) { if (a.id === 'k') a.cancel(); }); if (REDUCED) return;
  var a = bub.animate(SPRING.map(function (f) { return { transform: 'translateY(' + (f.d * 4).toFixed(2) + 'px) scale(' + (1 + f.d * 0.04).toFixed(3) + ',' + (1 - f.d * 0.1).toFixed(3) + ')' }; }), { duration: SPRING.length * 1000 / 60 }); a.id = 'k'; }

document.addEventListener('touchstart', function () {}, { passive: true });
document.addEventListener('pointerdown', function (e) {
  var el = e.target.closest('.btn, .x, .node');
  if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
  var t0 = performance.now(), isBtn = el.classList.contains('btn'), bub = el.classList.contains('node') ? el.querySelector('.bub') : null;
  if (isBtn) press(el); else if (bub) bubPress(bub); else el.classList.add('down');
  haptic('tap');
  function up() {
    ['pointerup', 'pointercancel'].forEach(function (n) { window.removeEventListener(n, up); });
    // a quick tap still bottoms out before it springs back; a held answer stays down
    setTimeout(function () {
      if (isBtn) { if (!el.classList.contains('held') && el.isConnected) release(el); }
      else if (bub) bubRelease(bub); else el.classList.remove('down');
    }, Math.max(0, 70 - (performance.now() - t0)));
  }
  window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
});
// Links wait for the key to come back up before they leave the page, so the press is seen and felt.
document.addEventListener('click', function (e) {
  var a = e.target.closest('a.btn, a.node'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
  var href = a.getAttribute('href'); if (!href || href === '#') return;
  e.preventDefault(); setTimeout(function () { location.href = href; }, REDUCED ? 0 : 260);
});

// ---- storage: localStorage now, the user's own doc when signed in ----
function lsKey() { return 'abquest:' + (S.demo ? 'demo' : S.user.uid); }
function saveQuest() {
  try { localStorage.setItem(lsKey(), JSON.stringify(S.quest)); } catch (e) {}
  if (!S.demo && typeof firebase !== 'undefined') {
    firebase.firestore().collection('users').doc(S.user.uid).set({ quest: S.quest, questUpdatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true })
      .catch(function (e) { console.warn('quest save', e); });
  }
}

$('share').onclick = function () {
  var s = render.last || { xp: 0, rank: 'Rookie', w1: '0/9' };
  var text = 'I am ' + (/^[AEIOU]/.test(s.rank) ? 'an ' : 'a ') + s.rank + ' on AI Badge Quest with ' + s.xp + ' XP. Can you beat me?';
  var url = 'https://aibadge.app/g/';
  if (navigator.share) navigator.share({ title: 'AI Badge Quest', text: text, url: url }).catch(function () {});
  else if (navigator.clipboard) navigator.clipboard.writeText(text + ' ' + url).then(function () { toast('Copied. Paste it anywhere.'); });
};
// One popup at a time: a second tap while Google's window opens used to raise auth/cancelled-popup-request
// (Victor's iPhone, 8 Dec). The button locks until the popup settles, and closing the popup is not an error.
var signingIn = false;
$('signin').onclick = async function () {
  if (signingIn) return;
  signingIn = true; var btn = $('signin'), label = btn.textContent; btn.disabled = true; btn.textContent = 'Opening Google...';
  try {
    initFirebase();
    var cred = await firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider());
    try { await updateLastActive(cred.user.uid); logLogin(cred.user.uid); } catch (e) {}
  } catch (e) {
    var c = e && e.code;
    if (c === 'auth/cancelled-popup-request' || c === 'auth/popup-closed-by-user') { /* user closed or double-tapped: stay quiet */ }
    else if (c === 'auth/popup-blocked') toast('Your browser blocked the Google window. Allow pop-ups for aibadge.app, then tap again.');
    else toast((e && e.message) || 'Sign-in did not finish');
  } finally { signingIn = false; btn.disabled = false; btn.textContent = label; }
};
$('signout').onclick = function (e) { e.preventDefault(); firebase.auth().signOut(); };

// ?demo shows a sample player without signing in (for previews); ?demo=new starts from zero.
var dm = location.search.match(/[?&]demo(=(\w+))?/);
if (dm) {
  S.demo = true; S.user = { displayName: 'Demo Player' };
  if (dm[2] !== 'new') {
    S.quest = { 'yn-1': 3, 'yn-2': 3, 'yn-3': 2 };
    try { S.quest = JSON.parse(localStorage.getItem('abquest:demo')) || S.quest; } catch (e) {}
  }
  render();
} else if (typeof firebase === 'undefined') {
  $('signin').disabled = true; toast('Could not reach Google sign-in. Check your connection.');
} else {
  initFirebase();
  firebase.auth().onAuthStateChanged(async function (user) {
    if (!user) { $('game').hidden = true; $('scorePill').hidden = true; $('gate').hidden = false; return; }
    S.user = user;
    var res = await Promise.all([getTutorialCompletions(user.uid), getSubmissions(user.uid), getUserProfile(user.uid)]);
    S.prog = {}; Object.keys(res[0]).forEach(function (k) { if (res[0][k] && res[0][k].completed) S.prog[k] = true; });
    S.subs = res[1];
    var local = {}; try { local = JSON.parse(localStorage.getItem(lsKey())) || {}; } catch (e) {}
    var remote = (res[2] && (res[2].quest || (res[2].data && res[2].data.quest))) || {};
    S.quest = {}; Object.keys(ROUNDS).forEach(function (id) { var b = Math.max(local[id] || 0, remote[id] || 0); if (b) S.quest[id] = b; });
    render();
  });
}
