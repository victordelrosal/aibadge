(()=>{
const el=id=>document.getElementById(id),book=el('bookTop'),library=el('libToggle'),picker=el('picker'),shelf=el('shelf'),rows=[...shelf.querySelectorAll('details')],fold=el('fold'),msg=el('jmsg'),grid=el('jd'),bar=el('studioBar')
const nav=document.querySelector('.edition-vault')
function measure(){
 const h=nav?.offsetHeight||0
 document.documentElement.style.setProperty('--navH',h+'px')
 document.documentElement.style.setProperty('--offset',h+bar.offsetHeight+6+'px')
}
new ResizeObserver(measure).observe(bar);if(nav)new ResizeObserver(measure).observe(nav);measure()
function pause(root){root.querySelectorAll('video').forEach(v=>v.pause())}
function panel(which){
 for(const [button,area] of [[book,picker],[library,shelf]]){
 area.hidden=area!==which;button.setAttribute('aria-expanded',String(!area.hidden))
 }
 if(shelf.hidden)pause(shelf)
 if(which && scrollY>80 && (bar.getBoundingClientRect().bottom>innerHeight*.6||bar.getBoundingClientRect().top<=Number(nav?.offsetHeight||0)+1))which.scrollIntoView({block:'start',behavior:'instant'})
}
function sync(){fold.textContent=rows.every(r=>r.open)?'Collapse all':'Expand all'}
rows.forEach(r=>r.ontoggle=()=>{if(!r.open)pause(r);sync()})
fold.onclick=()=>{const open=!rows.every(r=>r.open);rows.forEach(r=>r.open=open);sync()}
library.onclick=()=>panel(shelf.hidden?shelf:null)
book.onclick=()=>{panel(picker.hidden?picker:null);if(!picker.hidden&&!busy&&!grid.children.length&&!confirmed)load()}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&(bar.contains(e.target)||picker.contains(e.target)||shelf.contains(e.target))){
 const target=picker.hidden?library:book;panel(null);target.focus({preventScroll:true})}
})
function jump(hash){
 if(hash==='#review-s1'||hash==='#recordings'){
 panel(shelf);if(hash==='#review-s1')rows[0].open=true
 shelf.scrollIntoView({behavior:'instant'})
 }else if(/^#session-[2-8]$/.test(hash)){panel(picker)}
}
document.addEventListener('click',e=>{let a=e.target.closest('a[href="#review-s1"],a[href="#recordings"]');if(a){document.querySelector('.edition-tools details')?.removeAttribute('open');jump(a.hash)}},true)
window.addEventListener('hashchange',()=>jump(location.hash))
jump(location.hash)
window.addEventListener('hubRecordings',e=>{
 let total=1
 for(let i=2;i<=8;i++){
 const m=e.detail.find(x=>x.id==='session-'+i&&x.status==='published'&&x.videoSrc)
 const row=rows[i-1],label=row.querySelector('summary span:last-child'),box=row.querySelector('div')
 pause(box);box.textContent='The recording will appear here after this session.';label.textContent='Upcoming';label.className=''
 if(!m)continue
 total++;label.textContent='Watch replay';label.className='ready'
 const video=document.createElement('video');video.controls=true;video.preload='none';video.crossOrigin='anonymous';video.src=m.videoSrc
 if(m.captionsSrc){const t=document.createElement('track');t.kind='captions';t.srclang='en';t.src=m.captionsSrc;video.append(t)}
 video.onerror=()=>{box.textContent='Please reload the page to refresh your private link.'}
 box.replaceChildren(video)
 }
 el('count').textContent=total+' / 8'
})
let busy=false,confirmed=false,n=2
const date=s=>new Date(s).toLocaleDateString('en-IE',{timeZone:'Europe/Dublin',weekday:'short',day:'numeric',month:'short'})
const hour=s=>new Date(s).toLocaleTimeString('en-GB',{timeZone:'Europe/Dublin',hour:'2-digit',minute:'2-digit'})
const label=s=>date(s)+' · '+hour(s)
function show(t){msg.textContent=t;grid.replaceChildren()}
function add(t,f,yes=false){let b=document.createElement('button');b.textContent=t;b.onclick=f;if(yes)b.className='yes';grid.append(b)}
function choose(slots,focus){
 show('Choose a time for Session '+n+' · Dublin time · 60 minutes')
 slots.forEach(s=>add(label(s),()=>{
 show('Book Session '+n+' for '+label(s)+' Dublin time?')
 add('Confirm booking',()=>load(s),true);add('Change date',()=>choose(slots,s));grid.firstChild.focus()
 }))
 if(focus)grid.children[slots.indexOf(focus)]?.focus()
}
function state(num,booking){
 n=num;confirmed=!!booking
 el('positionText').textContent='SESSION '+n+' OF 8'
 el('lessonTitle').innerHTML=confirmed?'Session '+n+' <em>booked</em>':'Your next session'
 el('timeText').textContent=(confirmed?label(booking.start)+' · ':'')+'Dublin time · 60 minutes on Teams'
 book.querySelector('span').textContent=confirmed?'View booking':'Book next session'
 el('track').innerHTML=Array.from({length:8},(_,i)=>'<i class="'+(i+1<n?'held':i+1===n?'next':'')+'"></i>').join('')
}
async function load(start){
 if(busy)return
 busy=true;show(start?'Confirming your booking…':'Checking times…')
 try{
 const d=await getData(start)
 document.dispatchEvent(new CustomEvent('sessions-held',{detail:d.complete?8:(d.session||n)-1}))
 if(d.complete){el('positionText').textContent='DARREN BYRNE  /  8 OF 8';el('lessonTitle').textContent='Programme complete';el('timeText').textContent='Revisit your sessions below.';book.style.display='none';panel(shelf);return}
 state(d.session||n,d.booking)
 if(confirmed){show('Session '+n+' booked for '+label(d.booking.start)+' Dublin time. Your calendar invitation includes the Teams link.')}
 else if(d.slots?.length)choose(d.slots)
 else {show('I haven’t added new times yet. Email me to arrange Session '+n+'.');let a=document.createElement('a');a.href='mailto:victor@fiveinnolabs.com?subject=Session%20'+n;a.textContent='Email Victor';grid.append(a)}
 }catch(e){
 const sign=e.message==='signin'
 show(sign?'Sign in with your AI Badge account to book.':e.message==='taken'?'That time is no longer available. Please choose another.':'I couldn’t check your booking. Refresh the times to see whether it went through.')
 add(sign?'Sign in':'Refresh times',event=>{if(sign){event.stopPropagation();window.dbAuth.openSignIn()}else load()},true)
 }finally{busy=false;if(start&&!picker.hidden)msg.focus()}
}
async function getData(start){
 const token=await window.dbAuth.idToken()
 if(!token)throw Error('signin')
 const r=await fetch('https://book.vdr.me/api/setup-hub/darren-byrne-f9yqiu',{cache:'no-store',signal:AbortSignal.timeout(15000),headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},...(start?{method:'POST',body:JSON.stringify({start,session:n})}:{})})
 if(!r.ok)throw Error([401,403].includes(r.status)?'signin':r.status===409?'taken':'retry')
 return r.json()
}
if(window.dbAuth)window.dbAuth.ready.then(()=>window.dbAuth.onChange(()=>load()))
else load()
})()
