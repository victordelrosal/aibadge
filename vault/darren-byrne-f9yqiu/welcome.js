(() => {
  const supplied = new URLSearchParams(location.hash.slice(1)).get('welcome');
  let key = supplied;
  try { key ||= localStorage.getItem('db-paid-booking'); } catch {}
  if (!key) return;
  const panel = document.querySelector('#paid-welcome');
  const status = document.querySelector('#welcome-state');
  const times = document.querySelector('#welcome-times');
  const endpoint = 'https://book.vdr.me/api/setup-hub/darren-byrne-f9yqiu';
  const day = new Intl.DateTimeFormat('en-IE',{timeZone:'Europe/Dublin',weekday:'long',day:'numeric',month:'long'});
  const time = new Intl.DateTimeFormat('en-IE',{timeZone:'Europe/Dublin',hour:'2-digit',minute:'2-digit',hour12:false});
  panel.hidden = false;
  if (supplied) panel.scrollIntoView({block:'start'});
  let pending = false, booked = false, attempts = 0;
  async function refresh(start) {
    if (pending || booked) return;
    pending = true;
    const headers = {Authorization:'Bearer '+key};
    const request = {headers,cache:'no-store'};
    if (start) {
      headers['Content-Type']='application/json';
      request.method='POST';
      request.body=JSON.stringify({start});
      status.textContent='Reserving your time…';
    }
    try {
      const response = await fetch(endpoint,request);
      const data = await response.json();
      if (response.status===403) {
        status.textContent='Waiting for payment confirmation. If you’ve just paid, keep this page open.';
        if (++attempts<=10) setTimeout(()=>refresh(),3000);
        else status.textContent='Your booking link is awaiting payment confirmation. If you need a hand, email victor@fiveinnolabs.com.';
        return;
      }
      if (response.status===409) {
        status.textContent='That time has just gone. Please choose another.';
        setTimeout(()=>refresh(),1000);
        return;
      }
      if (!response.ok) throw new Error();
      document.body.classList.add('coaching-paid');
      document.querySelector('#locked')?.classList.add('open');
      try { localStorage.setItem('db-paid-booking',key); } catch {}
      times.replaceChildren();
      if (data.booking) {
        booked=true;
        const at=new Date(data.booking.start);
        status.textContent='Your one-hour session is booked for '+day.format(at)+' at '+time.format(at)+' Dublin time. Your calendar invitation has the joining details.';
        const join=document.querySelector('#welcome-meet');
        if (data.booking.meet?.startsWith('https://meet.google.com/')) {join.href=data.booking.meet;join.hidden=false;}
        return;
      }
      data.slots=data.slots.filter(slot=>!window.DB_HELD?.has(slot));
      status.textContent=data.slots.length?'Welcome, Darren. Choose a time for our first one-hour session. All times are in Dublin time.':'My listed times are taken. Email victor@fiveinnolabs.com and we’ll arrange a time.';
      let group, previous;
      for (const slot of data.slots) {
        const at=new Date(slot), label=day.format(at);
        if (label!==previous) {
          group=document.createElement('fieldset');
          const legend=document.createElement('legend');legend.textContent=label;
          group.append(legend);times.append(group);previous=label;
        }
        const button=document.createElement('button');button.type='button';
        button.textContent=time.format(at);button.setAttribute('aria-label',label+' at '+button.textContent);
        button.addEventListener('click',()=>refresh(slot));group.append(button);
      }
    } catch {
      status.textContent='My calendar is unavailable. Please reopen this link in a moment.';
    } finally {pending=false;}
  }
  refresh();
  setInterval(()=>{if(!document.hidden && !times.contains(document.activeElement))refresh();},60000);
})();
