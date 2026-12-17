// Only mounted inside the admin route. Keep the roster out of the event log.
function badgePreviewReport() {
  let unsubscribe;
  const clock = new Intl.DateTimeFormat('en-IE', {
    timeZone:'Europe/Dublin', day:'2-digit', month:'short', year:'numeric',
    hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23', timeZoneName:'short'
  });
  return {
    report:{rows:[],totals:[]}, events: [], status:'Loading preview clicks…', query:'', level:'', period:'', sortBy:'latest',
    init() {
      unsubscribe = db.collection('badge_preview_clicks').orderBy('at','desc').onSnapshot(snapshot => {
        this.events = snapshot.docs.map(doc => {
          const e = doc.data();
          return {id:doc.id, uid:e.uid, level:e.level, action:e.action, ms:e.at?.toMillis()};
        }).filter(e => Number.isFinite(e.ms));
        this.status = '';
      }, () => { this.events = []; this.status = 'Could not load preview clicks. Reload to retry.'; });
    },
    destroy() { unsubscribe?.(); },
    stamp(ms) { return clock.format(ms); },
    summarize(roster) {
      const byId = new Map(roster.map(u => [u.id,u]));
      const groups = new Map(), levels = [0,0,0,0];
      const term = this.query.trim().toLowerCase();
      const cutoff = this.period ? Date.now() - Number(this.period)*86400000 : 0;
      let clicks = 0, opens = 0;
      for (const e of this.events) {
        if (e.ms < cutoff || (this.level && e.level !== Number(this.level))) continue;
        const u = byId.get(e.uid) || {};
        const name = u.fullName || u.displayName || [u.firstName,u.lastName].filter(Boolean).join(' ') || u.email || e.uid;
        if (term && ![name,u.email,u.studentId,e.uid].join(' ').toLowerCase().includes(term)) continue;
        if (!groups.has(e.uid)) groups.set(e.uid,{
          uid:e.uid, name, email:u.email === name ? '' : u.email, history:[], levels:[0,0,0,0]
        });
        const row = groups.get(e.uid);
        row.history.push(e);
        row.levels[e.level-1]++;
        levels[e.level-1]++;
        clicks++;
        if (e.action === 'open') opens++;
      }
      const rows = [...groups.values()];
      if (this.sortBy === 'count') rows.sort((a,b) => b.history.length-a.history.length);
      return {rows, totals:[rows.length,clicks,opens,...levels]};
    }
  };
}
