(() => {
  const status = document.getElementById('lessonStatus');
  const links = document.getElementById('lessonLinks');
  const access = document.getElementById('lessonAccess');
  const labels = links.querySelectorAll('span');
  const auth = window.dbAuth;
  let generation = 0;
  async function refresh() {
    const request = ++generation;
    const user = auth?.user;
    links.hidden = true;
    labels.forEach(label => label.textContent = '');
    access.hidden = !!user;
    if (!user) {
      status.textContent = auth ? '' : 'Sign-in unavailable';
      access.hidden = !auth;
      access.textContent = 'Sign in to see your progress';
      access.onclick = event => { event.stopPropagation(); auth.openSignIn(); };
      return;
    }
    status.textContent = 'Checking lessons…';
    try {
      const token = await auth.idToken();
      if (request !== generation) return;
      if (!token) throw Error('signin');
      const response = await fetch('https://book.vdr.me/api/replay/darren-byrne-f9yqiu?lessons=1', {
        headers: { Authorization: 'Bearer ' + token }, cache: 'no-store', signal: AbortSignal.timeout(12000)
      });
      if (!response.ok) throw Error('unavailable');
      const {completed} = await response.json();
      if (!Array.isArray(completed) || completed.length !== labels.length ||
          !completed.every(flag => typeof flag === 'boolean')) throw Error('invalid');
      if (request !== generation || auth.user !== user) return;
      const next = completed.indexOf(false);
      status.textContent = completed.filter(Boolean).length + ' of ' + labels.length + ' complete';
      labels.forEach((label, i) => {
        label.textContent = completed[i] ? '✓ Complete' : i === next ? 'Next ↗' : 'Open ↗';
      });
      links.hidden = false;
    } catch {
      if (request !== generation || auth.user !== user) return;
      status.textContent = 'Progress unavailable';
      access.textContent = 'Try again';
      access.onclick = refresh;
      access.hidden = false;
    }
  }
  if (!auth) return refresh();
  auth.ready.then(() => auth.onChange(refresh));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && auth.user) refresh();
  });
})();
