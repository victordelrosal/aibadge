// A confirmed calendar booking unlocks payment. Signing back in restores it on another device.
(() => {
  const api = 'https://book.vdr.me/api/setup-hub';
  const select = document.querySelector('#setup-time');
  const confirm = document.querySelector('#setup-confirm');
  const status = document.querySelector('#setup-status');
  const payments = document.querySelector('#payment-options');
  const display = new Intl.DateTimeFormat('en-IE', {
    timeZone: 'Europe/Dublin', weekday: 'short', day: 'numeric', month: 'short',
    hour: '2-digit', minute: '2-digit', hour12: false
  });
  let revision = 0;
  async function update(book = false) {
    const current = ++revision;
    const selected = select.value;
    payments.disabled = true;
    select.disabled = confirm.disabled = true;
    confirm.hidden = false;
    status.textContent = book ? 'Confirming your time…' : 'Checking my calendar…';
    try {
      const token = await window.dbAuth?.idToken();
      const headers = token ? { Authorization: 'Bearer ' + token } : {};
      const request = { headers, cache: 'no-store' };
      if (book) {
        headers['Content-Type'] = 'application/json';
        request.method = 'POST';
        request.body = JSON.stringify({ start: selected, type: 'talk' });
      }
      const response = await fetch(api, request);
      const data = await response.json();
      if (current !== revision) return;
      if (response.status === 409 && book) {
        await update();
        if (!payments.disabled) return;
        status.textContent = 'That time was taken. Please choose another.';
        return;
      }
      if (!response.ok) throw new Error(data.message || 'Please try again.');
      if (data.booking) {
        const when = display.format(new Date(data.booking.start));
        select.replaceChildren(new Option(when, data.booking.start));
        confirm.hidden = true;
        status.textContent = 'Booked for ' + when + ' Dublin time. You can now choose how to pay.';
        payments.disabled = false;
        return;
      }
      select.replaceChildren(new Option('Choose a time', ''));
      for (const time of data.slots) select.add(new Option(display.format(new Date(time)), time));
      if (data.slots.includes(selected)) select.value = selected;
      select.disabled = !data.slots.length;
      confirm.textContent = 'Confirm my time';
      confirm.disabled = !select.value;
      status.textContent = data.slots.length ? '' : 'No slots available. Email victor@fiveinnolabs.com to arrange a time.';
    } catch (error) {
      if (current !== revision) return;
      select.replaceChildren(new Option('Calendar unavailable', ''));
      status.textContent = error.message === 'Failed to fetch' ? 'Couldn’t reach my calendar. Please try again.' : error.message;
      confirm.disabled = false;
      confirm.textContent = 'Check again';
    }
  }
  select.addEventListener('change', () => { confirm.disabled = !select.value; });
  confirm.addEventListener('click', event => {
    event.stopPropagation();
    if (!select.value) return update();
    if (!window.dbAuth?.user) {
      status.textContent = 'Sign in with your Azurity email to confirm your time.';
      window.dbAuth?.openSignIn();
      return;
    }
    update(true);
  });
  if (window.dbAuth) window.dbAuth.onChange(() => update());
  else status.textContent = 'Please reload to connect to my calendar.';
})();
