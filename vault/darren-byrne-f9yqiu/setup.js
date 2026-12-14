// Opening the availability preview reads the calendar. Payment is independent.
// Times Victor has withdrawn from this offer: shown struck out here and never offered for booking (welcome.js).
// Victor, 14 Dec 2026: offer only Tue 15 Dec 11:00 and 14:00, and Wed 16 Dec 11:00 (2-hour buffer around his calendar).
window.DB_HELD = new Set([
  '2026-12-14T11:00:00.000Z', '2026-12-14T11:30:00.000Z', '2026-12-14T14:00:00.000Z', '2026-12-14T14:30:00.000Z', '2026-12-15T11:30:00.000Z', '2026-12-15T14:30:00.000Z',
  '2026-12-16T11:30:00.000Z', '2026-12-16T14:00:00.000Z', '2026-12-16T14:30:00.000Z', '2026-12-17T11:00:00.000Z', '2026-12-17T11:30:00.000Z', '2026-12-17T14:00:00.000Z',
  '2026-12-17T14:30:00.000Z', '2026-12-18T11:00:00.000Z', '2026-12-18T11:30:00.000Z', '2026-12-18T14:00:00.000Z', '2026-12-18T14:30:00.000Z', '2027-01-04T11:00:00.000Z',
  '2027-01-04T11:30:00.000Z', '2027-01-04T14:00:00.000Z', '2027-01-04T14:30:00.000Z', '2027-01-05T11:00:00.000Z', '2027-01-05T11:30:00.000Z', '2027-01-05T14:00:00.000Z',
  '2027-01-05T14:30:00.000Z', '2027-01-06T11:00:00.000Z', '2027-01-06T11:30:00.000Z', '2027-01-06T14:00:00.000Z', '2027-01-06T14:30:00.000Z', '2027-01-07T11:00:00.000Z',
  '2027-01-07T11:30:00.000Z', '2027-01-07T14:00:00.000Z', '2027-01-07T14:30:00.000Z', '2027-01-08T11:00:00.000Z', '2027-01-08T11:30:00.000Z', '2027-01-08T14:00:00.000Z',
  '2027-01-08T14:30:00.000Z'
]);
(() => {
  const details = document.querySelector('#availability');
  const list = document.querySelector('#available-times');
  if (!details || !list) return;
  const format = options => new Intl.DateTimeFormat('en-IE', { timeZone: 'Europe/Dublin', ...options });
  const day = format({ weekday: 'short', day: 'numeric', month: 'short' });
  const time = format({ hour: '2-digit', minute: '2-digit', hour12: false });
  let loading = false;
  async function refresh() {
    if (document.hidden || loading) return;
    loading = true;
    try {
      const response = await fetch('https://book.vdr.me/api/setup-hub/darren-byrne-f9yqiu', { cache: 'no-store' });
      if (!response.ok) throw new Error();
      const free = (await response.json()).slots;
      const slots = free.filter(slot => !window.DB_HELD.has(slot));
      // Full grid: every weekday in a week that has an opening, at every listed time. Missing or withdrawn times are struck out.
      const open = new Set(slots), clocks = [...new Set(free.map(slot => time.format(new Date(slot))))].sort();
      const weeks = new Set(free.map(slot => { const d = new Date(slot); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); }));
      const days = new Map();
      for (const week of [...weeks].sort()) for (let i = 0; i < 5; i++) {
        const base = new Date(week + 'T00:00:00Z'); base.setUTCDate(base.getUTCDate() + i);
        const entries = free.filter(slot => slot.slice(0, 10) === base.toISOString().slice(0, 10));
        const key = day.format(new Date(base.getTime() + 12 * 3600e3));
        days.set(key, clocks.map(clock => {
          const hit = entries.find(slot => time.format(new Date(slot)) === clock);
          return { clock, open: Boolean(hit && open.has(hit)) };
        }));
      }
      const first = slots.length ? new Date(slots[0]) : null;
      details.querySelector('summary').textContent = first
        ? 'Next opening · ' + day.format(first) + ' at ' + time.format(first) + ' Dublin time · View all'
        : 'One-hour session availability';
      list.replaceChildren();
      for (const [date, times] of days) {
        const row = document.createElement('p');
        row.append(date + ' · ');
        times.forEach((t, i) => {
          if (i) row.append(', ');
          if (t.open) { row.append(t.clock); return; }
          const gone = document.createElement('s');
          gone.textContent = t.clock; gone.title = 'No longer available';
          row.append(gone);
        });
        list.append(row);
      }
      if (days.size) {
        const key = document.createElement('p');
        key.className = 'key'; key.textContent = 'Times crossed out in red are no longer available.';
        list.prepend(key);
      }
      if (!days.size) list.textContent = 'Email me to arrange a time.';
    } catch {
      details.querySelector('summary').textContent = 'One-hour session availability';
      list.textContent = 'My calendar is unavailable. Email me for times.';
    } finally {
      loading = false;
    }
  }
  document.querySelector('#availRibbon')?.addEventListener('click', event => {
    event.preventDefault();
    details.open = true;
    details.closest('.availability').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  details.addEventListener('toggle', refresh);
  document.addEventListener('visibilitychange', refresh);
  refresh();
  setInterval(refresh, 60000);
})();
