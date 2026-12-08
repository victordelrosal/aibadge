/* AI Badge Quest: haptics and physical keys, shared by the map (g/index.html) and lessons (g/lesson.html). 8 Dec 2026. */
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

