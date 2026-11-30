// Opening the availability preview reads the calendar. Payment is independent.
(() => {
  const details = document.querySelector('#availability');
  const list = document.querySelector('#available-times');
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
      const { slots } = await response.json();
      const days = new Map();
      for (const slot of slots) {
        const date = new Date(slot), key = day.format(date);
        if (!days.has(key)) days.set(key, []);
        days.get(key).push(time.format(date));
      }
      const first = slots.length ? new Date(slots[0]) : null;
      details.querySelector('summary').textContent = first
        ? 'Next opening · ' + day.format(first) + ' at ' + time.format(first) + ' Dublin time · View all'
        : 'One-hour session availability';
      list.replaceChildren();
      for (const [date, times] of days) {
        const row = document.createElement('p');
        row.textContent = date + ' · ' + times.join(', ');
        list.append(row);
      }
      if (!days.size) list.textContent = 'Email me to arrange a time.';
    } catch {
      details.querySelector('summary').textContent = 'One-hour session availability';
      list.textContent = 'My calendar is unavailable. Email me for times.';
    } finally {
      loading = false;
    }
  }
  details.addEventListener('toggle', refresh);
  document.addEventListener('visibilitychange', refresh);
  refresh();
  setInterval(refresh, 60000);
})();
