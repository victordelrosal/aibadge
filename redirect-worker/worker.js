// aibadge.fiveinnolabs.com moved to aibadge.app on 30 Nov 2026. Every old link keeps working:
// same path and query, permanent redirect. Browsers carry the #fragment (the SPA routes) across by themselves.
// MODE "proxy" serves the site in place while GitHub issues the aibadge.app certificate (a few minutes, once).
export default {
  async fetch(request, env) {
    const u = new URL(request.url);
    if (env.MODE === 'proxy') return fetch('http://aibadge.app' + u.pathname + u.search, request);
    return Response.redirect('https://aibadge.app' + u.pathname + u.search, 301);
  },
};
