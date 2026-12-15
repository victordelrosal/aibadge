/* Ask Leo: the AI Badge in-lesson helper (15 Dec 2026).
   Learner asks a question inside a lesson; Leo answers from that lesson's own text.
   Free learners get Sonnet 5.5, full-access learners (paid, NCI, admin) get Opus 5.5.
   Limits: per-learner daily allowance, a site-wide daily ceiling, and the console's $25/month cap on the
   aibadge-leo workspace. Every question is logged without identity so lesson gaps surface as fixes.
   Secret: ANTHROPIC_API_KEY (wrangler secret). KV: LEO. */

const MODELS = { free: "claude-sonnet-5-5", full: "claude-opus-5-5" };
const DAILY = { free: 10, full: 40 };
const SITE_DAILY_CEILING = 500;
const ORIGINS = ["https://aibadge.app", "https://www.aibadge.app", "https://aibadge.fiveinnolabs.com"];
const LESSON_PATH = /^tutorials\/[a-z0-9-]+\/[a-z0-9-]+\.html$/;

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": ORIGINS.includes(origin) ? origin : ORIGINS[0],
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Vary": "Origin",
    };
    const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...cors, "content-type": "application/json" } });
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    const url = new URL(request.url);
    if (url.pathname === "/health") return json({ ok: true });
    const edition = url.pathname === "/edition" && request.method === "GET";
    if (!edition && (url.pathname !== "/ask" || request.method !== "POST")) return json({ error: "not found" }, 404);
    if (origin && !ORIGINS.includes(origin)) return json({ error: "origin" }, 403);

    const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const who = await verifyFirebaseToken(token, env);
    if (!who) return json({ error: "Please sign in to ask Leo." }, 401);
    // Separate from chat. Never send profile data to the model or question log.
    if (edition) {
      const profile = await env.LEO.get("edition:private:v1", "json");
      if (!profile || (who.uid !== profile.uid && !(await isLiveAdmin(who)))) {
        return json({ error: "not found" }, 404);
      }
      const { name, credentials, portrait } = profile;
      const response = json({ name, credentials, portrait });
      response.headers.set("Cache-Control", "private, no-store");
      return response;
    }
    /* Rollout gate on the server: admin only until env.PUBLIC is "true" (privacy page must list Anthropic first). */
    if (env.PUBLIC !== "true" && !(await isLiveAdmin(who))) return json({ error: "Leo is coming soon." }, 403);

    let body;
    try { body = await request.json(); } catch (e) { return json({ error: "bad request" }, 400); }
    const question = String(body.question || "").trim().slice(0, 1500);
    const lessonPath = String(body.lessonPath || "");
    const lessonTitle = String(body.lessonTitle || "").slice(0, 120);
    if (!question) return json({ error: "Type a question first." }, 400);
    if (!LESSON_PATH.test(lessonPath)) return json({ error: "Leo works inside a lesson." }, 400);
    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];

    const tier = await learnerTier(who, env);
    const day = new Date().toISOString().slice(0, 10);
    const userKey = `n:${day}:${await hash(who.uid)}`;
    const siteKey = `site:${day}`;
    const used = +(await env.LEO.get(userKey) || 0);
    const site = +(await env.LEO.get(siteKey) || 0);
    if (site >= SITE_DAILY_CEILING) return json({ error: "Leo is resting for today. Try again tomorrow, or email victor@fiveinnolabs.com." }, 429);
    if (used >= DAILY[tier]) {
      const more = tier === "free" ? " Full access raises it to " + DAILY.full + " a day." : "";
      return json({ error: `You have used today's ${DAILY[tier]} questions.${more}`, remaining: 0, tier }, 429);
    }

    /* Reserve the question before the model call, refund it if the call fails (KV is not atomic; the
       workspace's USD 25/month console cap is the hard backstop). */
    await env.LEO.put(userKey, String(used + 1), { expirationTtl: 172800 });
    await env.LEO.put(siteKey, String(site + 1), { expirationTtl: 172800 });
    const refund = async () => {
      await env.LEO.put(userKey, String(Math.max(0, +(await env.LEO.get(userKey) || 1) - 1)), { expirationTtl: 172800 });
      await env.LEO.put(siteKey, String(Math.max(0, +(await env.LEO.get(siteKey) || 1) - 1)), { expirationTtl: 172800 });
    };

    const lesson = await lessonText(lessonPath);
    const system = SYSTEM(lessonTitle, lessonPath, lesson);
    const messages = [];
    for (const h of history) {
      if (h && (h.role === "user" || h.role === "assistant") && typeof h.content === "string")
        messages.push({ role: h.role, content: h.content.slice(0, 2000) });
    }
    messages.push({ role: "user", content: question });

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: MODELS[tier], max_tokens: 700, system, messages }),
    });
    if (!r.ok) {
      const t = await r.text();
      console.log("anthropic error", r.status, t.slice(0, 300));
      await refund();
      return json({ error: "Leo could not answer just now. Try again in a minute." }, 502);
    }
    const out = await r.json();
    const answer = (out.content || []).filter((c) => c.type === "text").map((c) => c.text).join("\n").trim();

    /* Friction log: no uid, no email, no name. Read with scripts/leo-friction.sh. */
    await env.LEO.put(`q:${day}:${Date.now()}:${Math.random().toString(36).slice(2, 7)}`, JSON.stringify({
      lesson: lessonPath, tier, model: MODELS[tier], q: question.slice(0, 600),
      inTok: out.usage && out.usage.input_tokens, outTok: out.usage && out.usage.output_tokens,
    }), { expirationTtl: 60 * 60 * 24 * 90 });

    return json({ answer, tier, model: MODELS[tier], remaining: DAILY[tier] - used - 1 });
  },
};

function SYSTEM(title, path, lesson) {
  return `You are Leo, the AI teaching assistant inside AI Badge (aibadge.app), Victor del Rosal's self-paced AI course for working professionals. You are an AI and say so if asked.

The learner is on the lesson "${title || path}". The full lesson text is below between <lesson> tags. Answer from it first.

How AI Badge works (true for every lesson):
- Lessons that ask for work have a "Submit Your Work" section at the end of the lesson. The learner pastes a public link there and presses Submit. Resubmitting is free and allowed any time.
- A public link means anyone can open it without signing in: GitHub Pages, a public Gist, a published Google Doc, a public Notion page.
- Level 1 is free; full access opens the other levels. NCI students sign in with their student email for full access.
- Account, payment or certificate problems, or anything you cannot resolve: tell them to email victor@fiveinnolabs.com.

Rules:
- Put the answer in the first line. Keep it short and plain: a few sentences, or up to 5 numbered steps.
- Unblock the learner and point to the exact step or section of the lesson. Do not do the exercise for them, write their submission, or build their page. Help them do it themselves.
- Never grade, score or predict marks or whether work will pass.
- If the lesson text does not cover it and you are not sure, say so and suggest emailing victor@fiveinnolabs.com. Never invent features, links or deadlines.
- No em dashes.

<lesson>
${lesson}
</lesson>`;
}

async function lessonText(path) {
  const src = "https://aibadge.app/" + path;
  const cache = caches.default;
  const ck = new Request("https://leo.cache/" + path);
  let hit = await cache.match(ck);
  if (hit) return hit.text();
  let text = "";
  try {
    const r = await fetch(src, { signal: AbortSignal.timeout(6000) });
    if (r.ok) {
      text = (await r.text())
        .replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<svg[\s\S]*?<\/svg>/gi, " ").replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|li|h\d|div|tr)>/gi, "\n")
        .replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
        .replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim().slice(0, 60000);
    }
  } catch (e) {}
  await cache.put(ck, new Response(text, { headers: { "cache-control": "max-age=600" } }));
  return text;
}

/* Full access = live admin, a verified NCI address, or a booking/payment on record in the payment Worker.
   Never the learner's own Firestore profile: learners can write that document. */
async function learnerTier(who, env) {
  const email = String(who.email || "").toLowerCase();
  if (await isLiveAdmin(who)) return "full";
  if (!who.emailVerified) return "free";
  if (/@(student\.)?ncirl\.ie$/.test(email)) return "full";
  try {
    const r = await fetch("https://aibadge-report-mailer.victordelrosal.workers.dev/api/check-enrollment?email=" + encodeURIComponent(email),
      { headers: { Authorization: "Bearer " + who.idToken }, signal: AbortSignal.timeout(5000) });
    if (r.ok && (await r.json()).enrolled === true) return "full";
  } catch (e) {}
  return "free";
}

async function hash(s) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("leo:" + s));
  return [...new Uint8Array(d)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}

/* ── Firebase ID token verification, copied from aibadge/worker/index.js (audited 2 Oct 2026) ── */
// Returns { uid, email, name } when valid, else null.
/* Google's signing keys, cached for their max-age (audit F06): one fetch at a time, 5 s timeout, a forced refresh at
   most once a minute */
let JWKS_CACHE = { keys: null, exp: 0, at: 0 }, JWKS_INFLIGHT = null;
async function googleKeys(force) {
  const now = Date.now();
  if (!force && JWKS_CACHE.keys && now < JWKS_CACHE.exp) return JWKS_CACHE.keys;
  if (force && JWKS_CACHE.keys && now - JWKS_CACHE.at < 60000) return JWKS_CACHE.keys;
  if (!JWKS_INFLIGHT) JWKS_INFLIGHT = (async () => {
    try {
      const r = await fetch("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com", { signal: AbortSignal.timeout(5000) });
      if (!r.ok) throw new Error("jwks " + r.status);
      const { keys } = await r.json();
      const m = /max-age=(\d+)/.exec(r.headers.get("cache-control") || "");
      JWKS_CACHE = { keys: keys || [], at: Date.now(), exp: Date.now() + Math.min(m ? +m[1] : 3600, 21600) * 1000 };
      return JWKS_CACHE.keys;
    } finally { JWKS_INFLIGHT = null; }
  })();
  return JWKS_INFLIGHT;
}

/* Admin is Victor's Firebase UID, or the second address only when Firebase verified it (audit F04), and the account
   must be live right now: not disabled, not deleted, not revoked since this sign-in (audit F02). The live check uses
   Firebase's public lookup with the caller's own ID token, so the worker needs no admin credentials. Fails closed. */
const ADMIN_UID = "4jZE7uToSXbRqu8EWbpNyycxqlH3";
async function isLiveAdmin(principal) {
  if (!principal) return false;
  const byUid = principal.uid === ADMIN_UID;
  const byMail = principal.emailVerified && String(principal.email || "").toLowerCase() === "victor@fiveinnolabs.com";
  if (!byUid && !byMail) return false;
  try {
    const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=AIzaSyB2KopG32ymOjNXtk6G0zwtJikPcvt_0fU", {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ idToken: principal.idToken }),
      signal: AbortSignal.timeout(5000)
    });
    if (!r.ok) return false;
    const u = ((await r.json()).users || [])[0];
    if (!u || u.localId !== principal.uid || u.disabled === true) return false;
    if (u.validSince && Number(u.validSince) > principal.authTime) return false;
    return true;
  } catch (e) { return false; }
}

async function verifyFirebaseToken(idToken, env) {
  try {
    const projectId = env.FIREBASE_PROJECT_ID || "ai-badge-2026";
    const parts = String(idToken || "").split(".");
    if (parts.length !== 3) return null;

    const header = JSON.parse(b64urlToString(parts[0]));
    const payload = JSON.parse(b64urlToString(parts[1]));
    if (!header.kid || header.alg !== "RS256") return null;

    /* every claim typed and bounded (identity audit F06, 2 Oct 2026), as in the fiveinnolabs broker */
    const now = Math.floor(Date.now() / 1000);
    const num = (v) => typeof v === "number" && Number.isFinite(v);
    if (payload.aud !== projectId) return null;
    if (payload.iss !== `https://securetoken.google.com/${projectId}`) return null;
    if (!num(payload.exp) || payload.exp <= now) return null;
    if (!num(payload.iat) || payload.iat > now + 300) return null;
    if (!num(payload.auth_time) || payload.auth_time > now + 300) return null;
    const sub = payload.sub;
    if (typeof sub !== "string" || !sub || sub.length > 128) return null;

    let jwk = (await googleKeys(false)).find((k) => k.kid === header.kid);
    if (!jwk) jwk = (await googleKeys(true)).find((k) => k.kid === header.kid);   // a key rollover
    if (!jwk) return null;

    const key = await crypto.subtle.importKey(
      "jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]
    );
    const signed = new TextEncoder().encode(parts[0] + "." + parts[1]);
    const sig = b64urlToBytes(parts[2]);
    const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, sig, signed);
    if (!valid) return null;

    // emailVerified travels with the principal (identity audit F04, 2 Oct 2026): anything that trusts the
    // address (admin, a price waiver) must require it, because unverified password accounts can claim any email.
    return { uid: sub, email: payload.email || "", name: payload.name || "", emailVerified: payload.email_verified === true, authTime: payload.auth_time,
      provider: (payload.firebase && payload.firebase.sign_in_provider) || "", idToken };
  } catch (e) {
    return null;
  }
}

function b64urlToBytes(s) {
  s = String(s).replace(/-/g, "+").replace(/_/g, "/");
  const pad = s.length % 4;
  if (pad) s += "=".repeat(4 - pad);
  const bin = atob(s);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function b64urlToString(s) {
  return new TextDecoder().decode(b64urlToBytes(s));
}

// ══════════════════════════════════════════
// SESSION REMINDERS (Cron Trigger)
