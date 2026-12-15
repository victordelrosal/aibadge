// Cosmetic only. Match the effective account, including read-only admin previews.
function dashboardEdition() {
  return {
    darkMode: localStorage.getItem('dashboard-theme') === 'dark',
    editionUid: null,
    identity: null,
    get editionInitials() {
      const account = this.$store.auth;
      return (this.identity?.name || account.user?.email?.split('@')[0] || '')
        .split(/[. ]+/).slice(0,2).map(part => part.charAt(0)).join('').toUpperCase();
    },
    classic: false,
    get editionAvailable() {
      return !!this.editionUid && this.editionUid === this.$store.auth.user?.uid;
    },
    get personal() { return this.editionAvailable && !this.classic; },
    get givenName() {
      const account = this.$store.auth;
      const name = account.firstName || account.user?.email?.split(/[.@]/)[0] || '';
      return name.charAt(0).toUpperCase() + name.slice(1);
    },
    async identify(uid) {
      this.editionUid = null;
      this.identity = null;
      this.classic = false;
      if (!uid || !window.crypto?.subtle) return;
      const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(uid));
      const key = Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, '0')).join('');
      if (key === '42ae729690fdf7b5218df951db3254eb25c935e0e4ec769db8e0612a35046a77'
          && uid === this.$store.auth.user?.uid) {
        this.editionUid = uid;
        try {
          const token = await firebase.auth().currentUser.getIdToken();
          const response = await fetch('https://aibadge-leo.victordelrosal.workers.dev/edition', {
            headers: { Authorization: 'Bearer ' + token }, cache: 'no-store'
          });
          if (!response.ok) return;
          const profile = await response.json();
          if (this.editionUid === uid && this.editionAvailable) this.identity = profile;
        } catch { /* Keep the original greeting if the private profile is unavailable. */ }
      }
    }
  };
}

// Draw the guilloche directly in SVG so every line stays crisp at high zoom.
function engrave(node, seal) {
  if (!seal) {
    node.setAttribute('d', Array.from({length:32}, (_, i) =>
      `M-10 ${90+i*4} C280 ${380-i*6} 610 ${230-i*9} 1010 ${12+i*6}`).join(' '));
    return;
  }
  for (let i = 0; i < 36; i++) {
    const oval = document.createElementNS(node.namespaceURI, 'ellipse');
    oval.setAttribute('rx', '65');
    oval.setAttribute('ry', '81');
    oval.setAttribute('transform', 'rotate(' + i*5 + ')');
    node.appendChild(oval);
  }
}

// Live only while Alpine has mounted the personal artwork.
function editionDock() {
  let dispose;
  return {
    init() {
      const art = this.$el;
      this.$nextTick(() => {
        if (art.isConnected) dispose = mountEditionDock(art);
      });
    },
    destroy() { dispose?.(); }
  };
}

function mountEditionDock(art) {
  const cover = art.parentElement, track = cover.parentElement;
  const bar = track.parentElement.querySelector('.lms-topbar');
  const logo = bar.querySelector('.lms-topbar-logo'), tools = logo.nextElementSibling;
  const plate = art.querySelector('.edition-plate'), seal = art.querySelector('.edition-seal');
  const name = art.querySelector('.edition-person'), button = cover.querySelector('button');
  const details = [art.querySelector('.edition-label'), art.querySelector('h1 span'), button];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => x*x*(3-2*x);
  let frame = 0, last = -1, lastTime = 0;
  let glint;
  const shine = document.createElement('i');
  shine.className = 'edition-reflection';
  seal.appendChild(shine);
  track.classList.add('edition-track');

  function render(now = performance.now()) {
    frame = 0;
    const rect = cover.getBoundingClientRect();
    if (!rect.width) return;
    const nav = bar.getBoundingClientRect();
    const scroll = nav.bottom - track.getBoundingClientRect().top;
    const inset = parseFloat(getComputedStyle(track).paddingTop);
    const target = reduced.matches ? Number(scroll >= inset + rect.height) : clamp(scroll / rect.height);
    if (target === last) return;
    // Soften coarse wheel steps without taking control of native scrolling.
    const dt = Math.min(20, Math.max(1, now-lastTime));
    lastTime = now;
    const instant = reduced.matches || last < 0;
    const t = instant || Math.abs(target-last) < .002 ? target :
      target + (last-target)*Math.exp(-dt/24);
    if (target !== t) schedule();
    const arrived = t === 1 && !instant;
    last = t;
    const brand = logo.getBoundingClientRect(), left = brand.right + 8;
    const right = tools.getBoundingClientRect().left - 8;
    const gap = right - left;
    const compact = gap < 320;
    const width = Math.min(390, compact ? nav.width-12 : gap);
    const center = compact ? nav.width/2 :
      Math.max(left + width/2, Math.min(nav.width/2, right - width/2));
    const dockHeight = compact ? nav.height+48 : nav.height;
    const middle = compact ? nav.height+22 : nav.height/2;
    // Fit the identity between controls while the artwork fills the entire bar.
    const q = ease(clamp(t / .94)), p = ease(t);
    // The top edge crosses the bar just as the frame reaches both sides.
    const spread = ease(clamp(t/.49));
    const travel = (nav.height+inset)*p;
    const rise = clamp((travel-inset)/nav.height);
    const top = reduced.matches && !t ? 0 :
      nav.bottom + inset - travel - (reduced.matches ? 0 : rect.top);
    const h = rect.height + (dockHeight-rect.height)*p;
    const dx = (center - rect.left - width/2)*q;
    const size = seal.offsetWidth;
    const sx = seal.offsetLeft + size/2;
    const nx = name.offsetLeft, ny = name.offsetTop + name.offsetHeight/2;
    const scale = Math.min(21/parseFloat(getComputedStyle(name.querySelector('em')).fontSize),
      (width-56)/name.offsetWidth, 38/name.offsetHeight);
    const fade = 1-ease(clamp(t*2.7));
    const end = width-24;
    const tx = (width-44-name.offsetWidth*scale)/2;
    const move = (x,y,k) => `translate(${x}px,${y}px) scale(${k})`;
    cover.classList.toggle('edition-static', reduced.matches && !t);
    plate.style.width = (rect.width + (nav.width-rect.width)*spread)+'px';
    plate.style.borderRadius = (20-13*p)+'px';
    plate.style.setProperty('--frame-radius', (15-12*p)+'px');
    bar.style.setProperty('--edition-reveal', (-100*rise)+'%');
    plate.style.height = h+'px';
    plate.style.transform = move((nav.left-rect.left)*spread,top,1);
    const sealY = seal.offsetTop;
    seal.style.transform = 'translateY(-50%) '+move(dx+(end-sx)*q,top+(middle-sealY)*p,1+(40/size-1)*q);
    name.style.transform = move(dx+(tx-nx)*q,top+(middle-ny)*p,1+(scale-1)*q);
    for (const el of details) {
      el.style.opacity = fade;
      el.style.transform = move(dx,top,1-q);
    }
    button.style.pointerEvents = fade < .5 ? 'none' : '';
    button.style.visibility = fade === 0 ? 'hidden' : '';
    if (t < .88 || reduced.matches) glint?.cancel();
    if (arrived && shine.animate) {
      glint = shine.animate([
        {transform:'translateX(-70%)',opacity:0},
        {opacity:.85,offset:.46},
        {transform:'translateX(70%)',opacity:0}
      ], {duration:420,easing:'cubic-bezier(.22,.6,.35,1)'});
    }
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(render); }
  function resize() { last = -1; schedule(); }
  const observer = new ResizeObserver(resize);
  for (const el of [cover, bar, logo, tools, name]) observer.observe(el);
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', resize);
  reduced.addEventListener('change', resize);
  render();
  return () => {
    observer.disconnect();
    glint?.cancel();
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', resize);
    reduced.removeEventListener('change', resize);
    track.classList.remove('edition-track');
    bar.style.removeProperty('--edition-reveal');
    cover.classList.remove('edition-static');
    for (const key of ['pointer-events','visibility','transform','opacity']) button.style.removeProperty(key);
  };
}
