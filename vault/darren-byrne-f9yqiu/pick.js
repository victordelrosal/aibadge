// Victor, 14 Dec 2026: Darren has paid; his first-session times sit at the top. A choice opens an email to Victor with the time filled in.
(() => {
  const box = document.querySelector('#pick-times'), state = document.querySelector('#pick-state');
  if (!box) return;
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
