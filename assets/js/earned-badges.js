// Display state only. The certificate store remains the sole source of earned levels.
function badgeDashboard() {
  const dashboard = dashboardEdition();
  dashboard.trying = 0;
  const identify = dashboard.identify;
  let activeUid;
  dashboard.identify = function(uid) {
    if (uid === activeUid) return;
    activeUid = uid;
    this.trying = 0;
    return identify.call(this, uid);
  };
  Object.defineProperties(dashboard, {
    canTry: { get() {
      const auth = this.$store.auth;
      return auth.isLoggedIn && !auth.loading && this.$store.ui.view === 'dashboard';
    }},
    certificate: { get() {
      const cert = this.$store.cert;
      return cert.found && cert.owner === this.$store.auth.user?.uid ? cert.data : null;
    }},
    earned: { get() { return Number(this.certificate?.level || (this.certificate ? 1 : 0)); }},
    suggestion: { get() { return Math.min(4, this.earned + 1); }},
    personal: { get() { return !this.trying && this.editionAvailable && !this.classic; }},
    shownLevel: { get() {
      if (!this.canTry) return 0;
      if (this.trying) return this.trying;
      return !this.editionAvailable && [1, 2].includes(this.earned) ? this.earned : 0;
    }},
    badgeName: { get() {
      const auth = this.$store.auth;
      const name = [this.identity?.name, this.certificate?.name, auth.certNameDraft,
        auth.firstName, auth.viewingAs?.name].find(n => typeof n === 'string' && n.trim() && !n.includes('@'));
      return name?.trim().replace(/\s+/g,' ') || 'Learner';
    }}
  });
  dashboard.tryLevel = function(level) {
    if (!this.canTry || ![1,2,3,4].includes(level)) return;
    const action = this.trying ? 'select' : 'open';
    this.trying = level;
    const auth = this.$store.auth;
    if (!auth.viewingAs && auth.user?.uid && window.db && window.firebase?.auth().currentUser?.uid === auth.user.uid) {
      db.collection('badge_preview_clicks').add({
        uid:auth.user.uid, level, action, at:firebase.firestore.FieldValue.serverTimestamp()
      }).catch(e => console.warn('Preview click unavailable', e.code));
    }
    this.$nextTick(() => {
      document.querySelector('#view-dashboard .badge-options [aria-pressed=true]')?.focus({preventScroll:true});
      const header = document.querySelector('#view-dashboard .lms-topbar');
      const card = document.querySelector('#view-dashboard .edition-cover');
      if (card.getBoundingClientRect().top < header.getBoundingClientRect().bottom)
        window.scrollTo({top:0,behavior:'instant'});
    });
  };
  dashboard.finishPreview = function() {
    this.trying = 0;
    this.$nextTick(() => this.$refs.badgeStart?.focus({preventScroll:true}));
  };
  return dashboard;
}

function paintBadge(art, level, full, preview, first) {
  if (!level) return;
  const words = full.split(' ');
  const initials = (words.length > 1 ? [Array.from(words[0])[0],Array.from(words.at(-1))[0]] :
    Array.from(full).slice(0,2)).join('').toUpperCase();
  const badge = 'L' + level;
  const title = art.querySelector('.edition-person em');
  title.textContent = full;
  title.title = full;
  art.querySelector('.edition-seal span').textContent = initials;
  art.querySelector('.edition-label').textContent = 'Level ' + level + (preview ? ' preview' : ' earned');
  art.querySelector('.edition-title > span').textContent = first ? 'Welcome,' : 'Welcome back,';
  const pill = art.querySelector('.edition-person small');
  pill.textContent = badge;
  pill.toggleAttribute('data-preview', !!preview);
  art.querySelector('.edition-title').setAttribute('aria-label',
    full + ', level ' + level + (preview ? ' preview' : ' earned'));
}

function earnedDock() {
  let dispose, frame;
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  function stop() { cancelAnimationFrame(frame); }
  return {
    init() {
      const art = this.$el;
      art.classList.add('earned-art');
      createEdition(art);
      art.querySelector('.edition-photo').remove();
      const path = art.querySelector('.edition-lines path');

      const start = performance.now();
      function swim(now) {
        const t = (now - start) * Math.PI / 9000;
        const x = 40*Math.sin(t) + 6*Math.sin(2*t-.5);
        const bend = 13*Math.sin(t-1.6);
        let d = '';
        for (let i=0; i<32; i++) {
          const edge = i/15.5-1;
          d += 'M-10 '+(90+i*4+10*Math.sin(t+.8))+' C'+(280+x)+' '+
            (380-i*6+28*Math.sin(t-.6)+edge*bend)+' '+(610+x)+' '+
            (230-i*9+32*Math.sin(t-2.2)-edge*bend)+' 1010 '+(12+i*6+16*Math.sin(t-3.8));
        }
        path.setAttribute('d',d);
        frame = requestAnimationFrame(swim);
      }
      function motion() {
        stop();
        if (quiet.matches) engrave(path,false);
        else if (!document.hidden) frame = requestAnimationFrame(swim);
      }
      this.$nextTick(() => {
        if (!art.isConnected) return;
        const unmount = mountEditionDock(art);
        quiet.addEventListener('change', motion);
        document.addEventListener('visibilitychange', motion);
        motion();
        dispose = () => {
          stop();
          quiet.removeEventListener('change', motion);
          document.removeEventListener('visibilitychange', motion);
          unmount();
        };
      });
    },
    destroy() { dispose?.(); }
  };
}
