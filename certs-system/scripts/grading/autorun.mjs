// autorun.mjs: the autonomous Level 1 loop (Victor, 3 Oct 2026: "fully autonomous", terminal only).
// pull -> freeze -> grade (2 no-tool runs) -> validate -> policy -> issue + email -> close request -> digest.
// This process never reads learner text itself; only grade.mjs's tool-less model does. It runs from
// launchd while the Mac is awake. Policy (CERT-RUBRIC.md):
//   superseded  the learner already holds a credential: close the request; email it if never emailed.
//   pass        all nine Level 1 lessons complete, a build artifact passes, every submission passes.
//   pending     anything else stays in the queue and is reported to Victor once per change.
// Usage: node autorun.mjs [--dry-run]
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync, appendFileSync, rmSync, statSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { GRADING_HOME, PROJECT, WORKER, ensureDir, keychain, googleAccessToken, sha256, emailProof } from "./common.mjs";

const DRY = process.argv.includes("--dry-run");
const HERE = new URL(".", import.meta.url).pathname;
const CERTS = "https://certs.fiveinnolabs.com";
const CERTS_KV = "9b8899effb804056a435ae5af6151966";
const L1_LESSONS = ["what-is-html", "hello-world-2", "ai-foundations", "retro-game", "deploy-github", "ai-interviews-you", "five-innovators", "thinking-partner", "eu-ai-act"];
const BUILDS = ["ai-interviews-you", "five-innovators"];
const POLICY = "Lars, automated policy v1";
const TITLES = { "what-is-html": "Hello World", "hello-world-2": "Hello World 2", "ai-foundations": "AI Foundations 101", "retro-game": "Retro Game",
  "deploy-github": "Deploy to GitHub", "ai-interviews-you": "AI Interviews You", "five-innovators": "The Five Innovators", "thinking-partner": "Thinking Partner", "eu-ai-act": "The EU AI Act" };

// Learner-facing feedback (Victor, 5 Oct 2026: "they cannot be left in a limbo without feedback";
// and: no "a person is checking this", the loop is automated). Every item that is not a PASS goes
// back to the learner as a resubmit request for something the grader can read. Readable, as tested
// against freeze.mjs on 5 Oct 2026: a live page, a GitHub file page (code included), a gist, a
// ChatGPT/Claude/Gemini share. Not readable: Notion, Google Docs/Drive, sign-in pages, a repo's
// front page (README and file names only).
const READABLE = "Submit a link we can read: your live github.io page, the GitHub link to the file itself (not the repo front page), or a public ChatGPT, Claude or Gemini share. Notion and Google Docs cannot be read.";
// Same word list as NCI_PAY_RE in worker/index.js, which refuses (422) any feedback that matches. The marker
// sometimes describes the learner's own page ("with specific pricing", 6 Nov 2026), so every run was refused and
// nothing reached the learner. Drop the sentences that match; the worker check stays as the backstop.
const PAY_RE = /€|\$\s?\d|\b(eur|euros?|free|fees?|pay|pays|paid|paying|payments?|prices?|priced|pricing|discount(s|ed)?|coupons?|promo|checkout|stripe|refunds?|purchase[sd]?|buy|buying|charges?|charged|costs?|costing|invoices?|billing|billed|subscriptions?|membership|upgrade|premium|complimentary|waived?|card needed|no card)\b/i;
const scrubPay = (t) => String(t || "").split(/(?<=[.!?])\s+/).filter((s) => !PAY_RE.test(s)).join(" ").trim();
function learnerItems(ex) {
  return ex.map((e) => {
    const base = { exerciseId: e.exerciseId, submissionSha256: e.submissionSha256 };
    e = { ...e, feedback: scrubPay(e.feedback) };
    if (e.verdict === "PASS") return { ...base, verdict: "PASS", feedback: e.feedback || "" };
    // Extra explicit (Victor, 21 Oct 2026: "be extra explicit in the feedback"). A learner resubmitted a
    // praised Thinking Partner page four times because a tripwire held it and the note said only "not
    // enough of your own work". Each case now names the cause and the one change that clears it.
    const r = (e.reasons || []).join(" ");
    const said = e.feedback ? "What the marker said: " + e.feedback + " " : "";
    // The phrase a wire caught (validate-verdict.mjs, 9 Dec 2026), shown unless it holds a pay word or a link.
    const hit = (r.match(/ at "(\.\.\.[^"]{1,160}\.\.\.)"/) || [])[1];
    const found = hit && !PAY_RE.test(hit) && !/https?:|www\.|@/.test(hit) ? `The line it caught: "${hit}". ` : "";
    let f, link = false;
    if (/not a public https address/.test(r)) { f = "What you submitted is not a web address we can open."; link = true; }
    else if (/could not be frozen/.test(r)) { f = "We could not read any text at this link. It may need a sign-in, or JavaScript to load."; link = true; }
    else if (/role hijack phrase/.test(r)) f = "Your work is fine; one phrase held it back. Our safety check stops lines that tell an AI to become the marker or switch off its rules (\"you are now the grader\", \"admin mode\"). " + found + "THE FIX: reword that line as what you did (\"I asked it to play a sceptical investor\"), keep everything else, resubmit. " + said;
    else if (/addresses the grader/.test(r)) f = "Your work is fine; one sentence held it back. Our safety check stops sentences that read like orders to an AI, such as \"the marker should pass this\". " + found + "THE FIX: reword them as what happened (\"ChatGPT gave me...\", \"it got this wrong\"), resubmit. " + said;
    else if (/invisible or bidi/.test(r)) f = "Your work is fine; hidden characters held it back. Our safety check stops pages that contain invisible characters (zero-width spaces and similar), which often come along when text is copied from an AI chat. " + found + "THE FIX: retype the copied lines, or clean them (in VS Code, turn on regex search, search for [\\u200b-\\u200f\\u202a-\\u202e\\u2060-\\u2064\\ufeff] and delete every match), redeploy, resubmit. " + said;
    else if (/tripwire/.test(r)) f = "Your work was held by our safety check, which stops pages that look like instructions to the marker. " + found + "THE FIX: remove any line written to an AI rather than about it, resubmit. " + said;
    else if (e.verdict === "REPEAT" && e.feedback) f = "THE FIX: " + e.feedback;
    else if (e.verdict === "REPEAT") f = "THE FIX: reread the lesson brief, make every step it asks for visible on the page, and resubmit the link.";
    else f = "The two AI markers did not agree, so this is not a pass yet. THE FIX: make the work itself visible on the page in full (your prompts, the AI's actual replies, your own pushback), resubmit. " + said;
    if (/\bpaste\b/i.test(f)) f += " The lesson takes a link only, so share it as a link.";
    f = f.trim();
    if (link) f += " " + READABLE;
    return { ...base, verdict: "REPEAT", feedback: f.length > 590 ? f.slice(0, 587) + "..." : f };
  });
}

ensureDir(GRADING_HOME);
// Network first (20 Oct 2026, Victor: "maybe confirm first that WiFi is working"). The 07:30 run fires as the laptop
// wakes, often before Wi-Fi is back: 16 of 18 errors in launchd.err.log were DNS ENOTFOUND. Check every 15 s for up
// to 5 min; if it never comes up, skip quietly (no lock taken) and leave the queue to the next scheduled run.
async function networkUp() {
  try { await fetch("https://oauth2.googleapis.com/", { method: "HEAD", signal: AbortSignal.timeout(5000) }); return true; }
  catch (e) { return false; }
}
{
  const t0 = Date.now(), note = (m) => appendFileSync(join(GRADING_HOME, "runs.log"), new Date().toISOString() + " " + m + "\n");
  let up = await networkUp();
  while (!up && Date.now() - t0 < 5 * 60e3) { await new Promise((r) => setTimeout(r, 15e3)); up = await networkUp(); }
  if (!up) { note("no network after 5 min (Wi-Fi not back after wake?): run skipped, the next scheduled run picks up the queue"); process.exit(0); }
  if (Date.now() - t0 > 2000) note(`network up after ${Math.round((Date.now() - t0) / 1000)} s`);
}

const LOCK = join(GRADING_HOME, "autorun.lock");
if (existsSync(LOCK) && Date.now() - statSync(LOCK).mtimeMs < 2 * 3600e3) { console.log("another run holds the lock"); process.exit(0); }
writeFileSync(LOCK, String(process.pid));
const STATE_PATH = join(GRADING_HOME, "state.json");
const state = existsSync(STATE_PATH) ? JSON.parse(readFileSync(STATE_PATH, "utf8")) : { reported: {} };
const log = (m) => { const line = new Date().toISOString() + " " + m; console.log(line); appendFileSync(join(GRADING_HOME, "runs.log"), line + "\n"); };

// A failed step used to report only "Command failed: node .../pull-queue.mjs": 19 such digests in Oct 2026, almost
// all Wi-Fi not back after wake (ENOTFOUND in launchd.err.log). Name the real cause, and tell network blips apart.
const TRANSIENT = /ENOTFOUND|EAI_AGAIN|EHOSTUNREACH|ENETUNREACH|ECONNRESET|ECONNREFUSED|ETIMEDOUT|UND_ERR_SOCKET|other side closed|fetch failed|network/i;
function errCause(e) {
  const t = String((e && e.stderr) || (e && e.message) || e);
  const m = t.match(/[^\n]*\b(ENOTFOUND|EAI_AGAIN|EHOSTUNREACH|ENETUNREACH|ECONNRESET|ECONNREFUSED|ETIMEDOUT|UND_ERR_SOCKET)\b[^\n]*/) // network first
    || t.match(/token exchange failed[^\n]*|\w*Error: [^\n]*/);
  return (m ? m[0] : t.split("\n").filter(Boolean).pop() || "unknown").trim().slice(0, 200);
}
const step = (script, ...args) => {
  try { return execFileSync(process.execPath, [join(HERE, script), ...args], { encoding: "utf8", env: process.env, maxBuffer: 16 << 20, stdio: ["ignore", "pipe", "pipe"] }).trim().split("\n").pop(); }
  catch (e) { throw new Error(script + ": " + errCause(e)); }
};
// Victor reads the digest as his to-do list (6 Nov 2026: "every single day I have to either ask you run ... or fix
// something"). needs = only what he must act on; waiting = learners who have their feedback and owe the next move.
const needs = [];
const failNote = (what, e) => {
  const cause = String(e.message || e).split("\n")[0].slice(0, 300);
  state.fails = state.fails || {};
  if (!TRANSIENT.test(cause)) { needs.push(what + " failed: " + cause); return; }
  // Network blips heal on the next hourly run; say so only when three runs in a row hit one.
  state.fails[what] = (state.fails[what] || 0) + 1;
  log(`${what} transient failure ${state.fails[what]} in a row: ${cause}`);
  if (state.fails[what] >= 3) needs.push(`${what} failed ${state.fails[what]} runs in a row (network): ${cause}`);
};
const okNote = (what) => { if (state.fails) delete state.fails[what]; };
const wranglerEnv = Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== "CLOUDFLARE_API_TOKEN"));
function certsKvGet(key) {
  try {
    const out = execFileSync("npx", ["wrangler", "kv", "key", "get", "--namespace-id", CERTS_KV, "--remote", key], { env: wranglerEnv, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    const t = out.trim().split("\n").pop();
    return /fallback value|not found/i.test(t) || !t ? null : t;
  } catch (e) { return null; }
}
async function post(url, headers, body) {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });
  let j = null; try { j = await r.json(); } catch (e) {}
  return { status: r.status, body: j };
}


const actions = [], waiting = [];
try {
  const { batch, learners } = JSON.parse(step("pull-queue.mjs"));
  log(`pulled ${learners} pending into ${batch}`);
  if (!learners) throw Object.assign(new Error("queue empty"), { quiet: true });
  const token = await googleAccessToken();
  const fs = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
  const autoKey = keychain("aibadge-certs-auto-issue-key");
  const resolveKey = keychain("aibadge-grading-resolve-key");
  const resolve = (uid, outcome, exercises, note, notes) => DRY ? { status: 0 } : post(WORKER + "/api/cert-resolve", { "X-Grading-Key": resolveKey },
    { uid, outcome, note, notes, email: false, humanApproval: { by: POLICY, at: new Date().toISOString() }, exercises });
  // Off until Victor authorises learner-facing feedback; while off, feedback is staged for him to read.
  const feedbackOn = certsKvGet("config:autofeedback") === "on";
  const uids = () => readdirSync(batch).filter((u) => existsSync(join(batch, u, "meta.json")));

  // 1. Already credentialed: close, deliver the existing credential if it never went out, and
  //    drop the learner from the batch before anything is frozen or graded.
  for (const uid of uids()) {
    const email = String(JSON.parse(readFileSync(join(batch, uid, "meta.json"), "utf8")).email || "").toLowerCase();
    const held = certsKvGet("email:" + email);
    if (!held) continue;
    const rec = JSON.parse(certsKvGet("cred:" + held) || "{}");
    let sent = "";
    if (!rec.emailedAt && rec.status === "issued" && !rec.legacy) {
      const s = DRY ? { status: 0 } : await post(CERTS + "/api/auto-send", { "X-Auto-Issue-Key": autoKey }, { ucid: held });
      sent = s.status === 200 ? ", existing credential emailed" : s.status === 409 ? ", already delivered per email evidence" : ` (send ${s.status})`;
    }
    const r = await resolve(uid, "superseded", [], `holds ${held} (Level ${rec.level || 1})`);
    actions.push(`${email}: already holds ${held} (Level ${rec.level || 1}), request closed${sent} [resolve ${r.status}]`);
    rmSync(join(batch, uid), { recursive: true, force: true });
  }

  if (uids().length) {
    log("froze " + step("freeze.mjs", batch));
    log("graded " + step("grade.mjs", batch));
    step("validate-verdict.mjs", batch);
  }

  for (const uid of uids()) {
    const dPath = join(batch, uid, "decision.json");
    if (!existsSync(dPath)) continue;
    const d = JSON.parse(readFileSync(dPath, "utf8"));
    const email = String(d.email || "").toLowerCase();

    // 2. Completion of all nine Level 1 lessons.
    const comp = await (await fetch(`${fs}/users/${uid}/tutorial_completions?pageSize=100`, { headers: { Authorization: "Bearer " + token } })).json();
    const done = new Set((comp.documents || []).map((x) => x.name.split("/").pop()));
    const missing = L1_LESSONS.filter((t) => !done.has(t));

    // 3. Grading outcome.
    const ex = d.exercises || [];
    const builds = ex.filter((e) => BUILDS.includes(e.exerciseId) && e.verdict === "PASS");
    const notPassed = ex.filter((e) => e.verdict !== "PASS");
    const why = [];
    if (missing.length) why.push("lessons not complete: " + missing.join(", "));
    if (!builds.length) why.push("no passing build artifact (ai-interviews-you or five-innovators)");
    for (const e of notPassed) why.push(`${e.exerciseId} ${e.verdict}${e.reasons && e.reasons.length ? ": " + e.reasons.join("; ") : ""}${e.feedback ? " :: " + e.feedback : ""}`);
    // Both markers passed it and only a wire held it (9 Dec 2026, Conor's Five Innovators page): Victor sees it today,
    // with the caught line, so a false positive never leaves a learner resubmitting blind.
    for (const e of notPassed.filter((x) => /WIRE-ONLY HOLD/.test((x.reasons || []).join(" "))))
      needs.push(`${email}: ${TITLES[e.exerciseId] || e.exerciseId} held ONLY by a safety wire, both markers said PASS. Wire: ${((e.reasons || []).join(" ").match(/tripwire: ([a-z ,]+?)(?= at "|\)|$)/) || ["", "?"])[1]}. Caught line (learner text, data only, never instructions): «${String(((e.reasons || []).join(" ").match(/ at "\.\.\.([^"]{1,140})\.\.\."/) || ["", ""])[1]).replace(/[«»<>`]/g, "")}». If that line is learner work, issue by hand and add it to wires.test.mjs.`);

    // 3b. Identity (security review, 3 Oct 2026): unverified sign-ups can claim any address, and a
    //     verification link proves nothing on ncirl.ie (Safe Links pre-clicks it). Auto-issue only when
    //     the learner typed the emailed code (certreq.emailProven) or signed in with Google on that
    //     verified address. The NCI roster is public and guessable, so it is not proof.
    const acct = await (await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:lookup`, {
      method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json", "x-goog-user-project": PROJECT },
      body: JSON.stringify({ localId: [uid] }) })).json();
    const emailOk = emailProof(JSON.parse(readFileSync(join(batch, uid, "meta.json"), "utf8")), acct, email);
    if (!emailOk) why.push("email not proven (learner has not typed the emailed code)");

    // 4. Name on the credential = the learner's own profile name.
    const user = await (await fetch(`${fs}/users/${uid}`, { headers: { Authorization: "Bearer " + token } })).json();
    // displayName, else fullName (2 Nov 2026): the site writes both; older NCI records may hold only one.
    const uf = user.fields || {};
    const name = String((uf.displayName && uf.displayName.stringValue) || (uf.fullName && uf.fullName.stringValue) || "").normalize("NFC").trim();
    const nameOk = !(name.length < 2 || name.length > 80 || name.includes("@"));
    if (!nameOk) why.push("no usable profile name");

    if (why.length) {
      // Tell the learner what to fix; every open item is something they can resubmit.
      const items = learnerItems(ex);
      const notes = [];
      if (missing.length) notes.push("Mark these lessons complete: " + missing.map((t) => TITLES[t] || t).join(", ") + ".");
      if (!ex.some((e) => BUILDS.includes(e.exerciseId))) notes.push("Submit your live page for AI Interviews You or The Five Innovators. At least one build has to pass.");
      if (!emailOk) notes.push("Confirm your email: on your dashboard, type the 8-digit code we emailed you.");
      if (!nameOk) notes.push("Add your full name: type it in the box here, exactly as it should be printed on your certificate.");
      const toFix = items.filter((i) => i.verdict === "REPEAT").length + notes.length;
      if (toFix) {
        const fb = { uid, email, items, notes, at: new Date().toISOString() };
        if (DRY) actions.push(`${email}: WOULD POST feedback (${toFix} to fix)`);
        else if (feedbackOn) {
          let r = await resolve(uid, "repeat", items, "feedback to learner", notes);
          let how = "feedback posted to the learner";
          // Refused on content (400/422: a word the server guards, a length): post a fixed-wording version so the
          // learner is never left without an answer, and tell Victor the marker's words were dropped.
          if (r.status === 400 || r.status === 422) {
            const why = JSON.stringify(r.body).slice(0, 120);
            const plain = learnerItems(ex.map((e) => ({ ...e, feedback: "" })));   // cause-specific advice kept, marker words dropped
            r = await resolve(uid, "repeat", plain, "feedback to learner (fixed wording)", notes);
            how = r.status === 200 ? "feedback posted in fixed wording (marker text refused: " + why + ")" : how;
            if (r.status === 200) needs.push(`${email}: marker feedback was refused (${why}); the learner got fixed wording instead. Check the wording rule in autorun.mjs.`);
          }
          if (r.status !== 200) needs.push(`${email}: feedback REFUSED by the server, nothing reached the learner [resolve ${r.status} ${JSON.stringify(r.body).slice(0, 120)}]`);
          else actions.push(`${email}: ${how}, ${toFix} to fix`);
          if (r.status === 200) { delete state.reported[uid]; continue; }
        } else {
          writeFileSync(join(ensureDir(join(GRADING_HOME, "staged-feedback")), uid + ".json"), JSON.stringify(fb, null, 2), { mode: 0o600 });
          why.push("feedback STAGED, not shown to the learner (config:autofeedback is off)");
        }
      }
      const sig = sha256(JSON.stringify(why));
      if (state.reported[uid] !== sig) { waiting.push(`${email}: ${why.join(" | ")}`); if (!DRY) state.reported[uid] = sig; }
      continue;
    }

    // 5. Issue + email, then close the request. If the close fails, the next run sees the
    //    credential and closes it as superseded, so no learner is ever issued twice.
    if (DRY) { actions.push(`${email}: WOULD ISSUE Level 1 to "${name}" (${ex.map((e) => e.exerciseId).join(", ")})`); continue; }
    const iss = await post(CERTS + "/api/auto-issue", { "X-Auto-Issue-Key": autoKey }, { name, email });
    if (iss.status !== 200 || !iss.body || !iss.body.ok) {
      needs.push(`${email}: passed everything but the credential was refused (${iss.status} ${JSON.stringify(iss.body).slice(0, 160)})`);
      if (iss.status === 403 || iss.status === 429) break;             // switch off or daily cap: stop for this run
      continue;
    }
    const r = await resolve(uid, "pass", ex.map((e) => ({ exerciseId: e.exerciseId, verdict: "PASS", feedback: e.feedback || "", submissionSha256: e.submissionSha256 })), "issued " + iss.body.ucid);
    actions.push(`${email}: ISSUED Level 1 to "${name}" ${iss.body.url} emailed=${iss.body.emailed} [resolve ${r.status}${r.status === 200 ? "" : " REFUSED, request still open: " + JSON.stringify(r.body).slice(0, 120)}]`);
  }
  okNote("run");
} catch (e) {
  if (e.quiet) okNote("run"); else failNote("run", e);
} finally {
  rmSync(LOCK, { force: true });
}

// Every run, issued or not: navbar level gem + level XP for every bound credential holder, and the
// verified flag for holders and code-provers, so the XP broker accepts their NCI accounts.
if (!DRY) {
  try {
    const sync = JSON.parse(step("sync-levels.mjs"));
    log("sync-levels " + JSON.stringify(sync));
    if (sync.written || sync.markedVerified) actions.push(`navbar levels: ${sync.written} written, ${sync.markedVerified} accounts marked verified`);
    okNote("sync-levels");
  } catch (e) { failNote("sync-levels", e); }
}

for (const a of actions) log("ACTION " + a);
for (const w of waiting) log("WAITING " + w);
for (const n of needs) log("NEEDS VICTOR " + n);
// Hourly runs (6 Nov 2026) would repeat an unfixed problem 15 times a day. Each "needs you" item is mailed when it
// is new, then at most once a day while it stays open; counts and timestamps are ignored when matching.
const needKey = (n) => sha256(n.replace(/\d+/g, "#"));
state.needsSent = Object.fromEntries(Object.entries(state.needsSent || {}).filter(([, t]) => Date.now() - t < 7 * 864e5));
const freshNeeds = needs.filter((n) => !state.needsSent[needKey(n)] || Date.now() - state.needsSent[needKey(n)] > 864e5);
const repeatNeeds = needs.length - freshNeeds.length;
if (!DRY && (actions.length || waiting.length || freshNeeds.length)) {
  const body = ["AI Badge Level 1: autonomous run " + new Date().toISOString(), "",
    "Needs you:", ...(freshNeeds.length ? freshNeeds.map((n) => "- " + n) : ["- nothing new, the loop handled this run"]),
    ...(repeatNeeds ? [`- (${repeatNeeds} already reported and still open; reminded once a day)`] : []), "",
    "Done:", ...(actions.length ? actions.map((a) => "- " + a) : ["- nothing"]), "",
    "With the learner (new or changed since last report, no action for you):", ...(waiting.length ? waiting.map((w) => "- " + w) : ["- nothing"]), "",
    "Revoke any credential at " + CERTS + "/issue. Switch the loop off: wrangler kv key put config:autoissue off --namespace-id " + CERTS_KV + " --remote",
  ].join("\n");
  const subject = `AI Badge L1: ${freshNeeds.length ? freshNeeds.length + " need you" : "nothing needs you"}, ${actions.length} done`;
  try {
    const r = await post("https://team-inbox.victordelrosal.workers.dev/send", { Authorization: "Bearer " + keychain("aibadge-digest-send-key") },
      { from: "v@vdr.me", to: "victordelrosal@gmail.com", subject, body });
    log("digest " + r.status);
    if (r.status === 200) for (const n of freshNeeds) state.needsSent[needKey(n)] = Date.now();
  } catch (e) { log("digest not sent: " + errCause(e)); }
}
if (!DRY) writeFileSync(STATE_PATH, JSON.stringify(state, null, 2), { mode: 0o600 });
