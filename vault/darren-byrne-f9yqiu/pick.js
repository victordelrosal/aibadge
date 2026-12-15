// Victor, 14 Dec 2026: Darren has paid; his first-session times sit at the top. A choice opens an email to Victor with the time filled in.
(() => {
  const box = document.querySelector('#pick-times'), state = document.querySelector('#pick-state');
  if (!box) return;
  // Darren chose Tue 15 Dec 14:00 by email (14 Dec 2026, 10:56). If BOOKED is cleared for rescheduling, #first-pick un-hides.
  const BOOKED = window.DB_SESSION_1_BOOKED !== undefined ? window.DB_SESSION_1_BOOKED : 'Tuesday 15 December 2026, 14:00–15:00 Europe/Dublin';
  const pickSec = document.querySelector('#first-pick');
  const schedEl = document.querySelector('#w1SchedText');
  if (BOOKED) {
    if (schedEl && !(window.DB_SESSION_1_REPLAY && window.DB_SESSION_1_REPLAY.status === 'published')) {
      schedEl.textContent = 'Scheduled · ' + BOOKED;
    }
    if (pickSec) pickSec.hidden = true;
    document.querySelector('#pick-heading').innerHTML = 'Your first session is <em>booked.</em>';
    state.textContent = BOOKED + '. One hour, online, on Microsoft Teams.';
    const TEAMS = 'https://teams.live.com/meet/9318955308856?p=ff059q2Knug1Zjx32v';
    box.outerHTML = '<div class="tjoin-wrap"><a class="gbtn tjoin" href="' + TEAMS + '" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="12" height="12" rx="2.5"/><path d="M15 10.5l6-3.5v10l-6-3.5"/></svg>Join on Microsoft Teams</a>' +
      '<small>The same link for all eight sessions. It\u2019s also in your calendar invitation and at the top of this page.</small></div>';
    return;
  }
  if (pickSec) pickSec.hidden = false;
  if (!document.querySelector('#paid-welcome')?.hidden) { document.querySelector('#first-pick').hidden = true; return; }
  const fmt = o => new Intl.DateTimeFormat('en-IE', { timeZone: 'Europe/Dublin', ...o });
  const day = fmt({ weekday: 'short', day: 'numeric', month: 'short' }), time = fmt({ hour: '2-digit', minute: '2-digit', hour12: false });
  fetch('https://book.vdr.me/api/setup-hub/darren-byrne-f9yqiu', { cache: 'no-store' })
    .then(r => r.ok ? r.json() : Promise.reject())
    .then(data => {
      const slots = data.slots.filter(s => !window.DB_HELD?.has(s));
      box.replaceChildren();
      if (!slots.length) { box.textContent = 'Email me at victor@fiveinnolabs.com and we’ll find a time.'; return; }
      for (const s of slots) {
        const at = new Date(s), label = day.format(at) + ' · ' + time.format(at);
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = label; b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => {
          box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          state.textContent = 'Your email is opening with ' + label + ' Dublin time. Send it and I’ll confirm with a calendar invitation.';
          location.href = 'mailto:victor@fiveinnolabs.com?subject=' + encodeURIComponent('First session: ' + label + ' (Dublin)') +
            '&body=' + encodeURIComponent('Hi Victor,\n\n' + label + ' Dublin time works for our first session.\n\nDarren');
        });
        box.append(b);
      }
    })
    .catch(() => { box.textContent = 'Email me at victor@fiveinnolabs.com and we’ll find a time.'; });
})();
