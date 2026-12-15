// Cosmetic only. Match the effective account, including read-only admin previews.
function dashboardEdition() {
  return {
    darkMode: localStorage.getItem('dashboard-theme') === 'dark',
    editionUid: null,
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
      this.classic = false;
      if (!uid || !window.crypto?.subtle) return;
      const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(uid));
      const key = Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, '0')).join('');
      if (key === '42ae729690fdf7b5218df951db3254eb25c935e0e4ec769db8e0612a35046a77'
          && uid === this.$store.auth.user?.uid) this.editionUid = uid;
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
