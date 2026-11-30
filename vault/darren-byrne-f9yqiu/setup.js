// The private hub accepts a guest booking. A browser receipt restores its Meet link.
(() => {
  const api = 'https://book.vdr.me/api/setup-hub/darren-byrne-f9yqiu';
  const select = document.querySelector('#setup-time');
  const retry = document.querySelector('#setup-retry');
  const status = document.querySelector('#setup-status');
  const payments = document.querySelector('#payment-options');
  const display = new Intl.DateTimeFormat('en-IE', {
    timeZone: 'Europe/Dublin', weekday: 'short', day: 'numeric', month: 'short',
    hour: '2-digit', minute: '2-digit', hour12: false
  });
  let receipt = crypto.randomUUID();
  try {
    receipt = localStorage.getItem('darren-setup-receipt') || receipt;
    localStorage.setItem('darren-setup-receipt', receipt);
  } catch { /* Booking also works with browser storage disabled. */ }

  async function load(start) {
    payments.disabled = select.disabled = true;
    retry.hidden = true;
    status.textContent = start ? 'Booking your time…' : 'Checking my calendar…';
    try {
      const headers = { 'X-Setup-Receipt': receipt };
      const request = { headers, cache: 'no-store' };
      if (start) {
        headers['Content-Type'] = 'application/json';
        Object.assign(request, { method: 'POST', body: JSON.stringify({ start }) });
      }
      const response = await fetch(api, request);
      const data = await response.json();
      if (response.status === 409 && start) {
        await load();
        if (!select.disabled) status.textContent = 'That time has gone. Please pick another.';
        return;
      }
      if (!response.ok) throw new Error(data.message || 'Couldn’t reach my calendar.');
      if (data.booking) {
        const when = display.format(new Date(data.booking.start));
        select.replaceChildren(new Option(when, data.booking.start));
        status.textContent = 'Booked for ' + when + ' Dublin time. Choose how to pay below.';
        if (data.booking.meet?.startsWith('https://meet.google.com/')) {
          const link = document.createElement('a');
          link.href = data.booking.meet;
          link.textContent = 'Join Google Meet';
          status.append(' ', link);
        }
        payments.disabled = false;
        return;
      }
      select.replaceChildren(new Option('Choose a time', ''));
      for (const time of data.slots) select.add(new Option(display.format(new Date(time)), time));
      select.disabled = !data.slots.length;
      status.textContent = data.slots.length ? '' : 'Email victor@fiveinnolabs.com to arrange a time.';
    } catch (error) {
      select.replaceChildren(new Option('Calendar unavailable', ''));
      status.textContent = error.message;
      retry.hidden = false;
    }
  }
  select.addEventListener('change', () => { if (select.value) load(select.value); });
  retry.addEventListener('click', () => load());
  load();
})();
