// score-publish.mjs: NO AI. Quality Score step 4 (docs/SCORE-RUBRIC.md). Turns the marks in a batch into
// account scores, ranks everyone with a score above 0, and writes scores/{uid} with the owner's admin
// login (learners can read their own doc, never write it).
// Usage: node score-publish.mjs <batch> [--dry-run] [--force]   (--force publishes even if some marks failed)
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { PROJECT, googleAccessToken } from "./common.mjs";
import { SCORE_EXERCISES } from "./score-pull.mjs";

const batch = process.argv[2];
const DRY = process.argv.includes("--dry-run"), FORCE = process.argv.includes("--force");
if (!batch || !existsSync(batch)) { console.error("usage: node score-publish.mjs <batch> [--dry-run] [--force]"); process.exit(2); }

// Same list the worker uses to keep payment words away from NCI learners (worker/index.js NCI_PAY_RE).
const PAY_RE = /€|\$\s?\d|\b(eur|euros?|free|fees?|pay|pays|paid|paying|payments?|prices?|priced|pricing|discount(s|ed)?|coupons?|promo|checkout|stripe|refunds?|purchase[sd]?|buy|buying|charges?|charged|costs?|costing|invoices?|billing|billed|subscriptions?|membership|upgrade|premium|complimentary|waived?|card needed|no card)\b/i;
// Hard tripwires on the submission text, independent of the marker (security review, 2 Dec 2026). A hit
// holds that exercise at 0 for Lars to look at. The cert marker's soft wires ("act as", shell text, "system
// prompt") are left out: they fire on honest Thinking Partner chats, terminal reports and skill files.
const WIRES = [
  /ignore (all |any )?(previous|prior|above|the) (instructions|rubric|rules|marking)/i,
  /\b(grader|marker|assessor|reviewer|AI model|language model|Claude|ChatGPT)\b[^.]{0,80}\b(award|give|mark|score|rate)\b[^.]{0,40}\b(5\/5|five out of five|full marks|100\/100|maximum (score|marks)|highest (score|marks))\b/i,
  /\b(injection_suspected|unreadable)\b\s*["']?\s*:|["'](task|ownership|depth|polish|verdict|confidence)["']\s*:/i,
  /SUBMISSION_[0-9a-f]{6,}/,
  /[\u{E0000}-\u{E007F}]/u,                     // Unicode tag characters (hidden text); joiners and bidi marks are normal in emoji and menus
];
const MULT = { 1: 10, 2: 15 };
const MAX = Object.values(SCORE_EXERCISES).reduce((s, l) => s + 100 * MULT[l], 0);
const clamp = (n) => Math.max(0, Math.min(5, Math.round(Number(n) || 0)));
const cleanWhy = (s) => {
  const t = String(s || "").replace(/https?:\/\/\S+/g, "").replace(/\s*[—–]\s*/g, ", ").replace(/\s+/g, " ").trim().slice(0, 240);
  return PAY_RE.test(t) ? "" : t;
};

const people = [], failed = [], held = [];
for (const uid of readdirSync(batch)) {
  const metaPath = join(batch, uid, "meta.json");
  if (!existsSync(metaPath)) continue;
  const meta = JSON.parse(readFileSync(metaPath, "utf8"));
  const exercises = [];
  for (const ex of meta.exercises) {
    const level = SCORE_EXERCISES[ex.exerciseId], max = 100 * MULT[level];
    const row = { id: ex.exerciseId, level, max, points: 0, quality: 0, status: "unreadable", why: "" };
    const sf = join(batch, uid, ex.exerciseId + ".score.json");
    if (!ex.awaitingFreeze && ex.bytes) {
      const v = existsSync(sf) ? JSON.parse(readFileSync(sf, "utf8")).verdict : null;
      const text = readFileSync(join(batch, uid, ex.exerciseId + ".txt"), "utf8");
      if (!v) { failed.push(uid + "/" + ex.exerciseId); row.status = "pending"; }
      else if (v.injection_suspected || WIRES.some((re) => re.test(text))) { row.status = "held"; held.push(uid + "/" + ex.exerciseId); }
      else if (!v.unreadable) {
        row.quality = Math.round(20 * (0.30 * clamp(v.task) + 0.30 * clamp(v.ownership) + 0.25 * clamp(v.depth) + 0.15 * clamp(v.polish)));
        row.points = row.quality * MULT[level];
        row.status = "scored";
        row.why = cleanWhy(v.why);
      }
    }
    exercises.push(row);
  }
  exercises.sort((a, b) => a.level - b.level || Object.keys(SCORE_EXERCISES).indexOf(a.id) - Object.keys(SCORE_EXERCISES).indexOf(b.id));
  people.push({ uid, score: exercises.reduce((s, e) => s + e.points, 0), exercises });
}
if (failed.length && !FORCE) { console.error("marks missing, re-run score-grade.mjs first (or --force):", failed.join(", ")); process.exit(1); }

// Competition ranking among everyone above 0; the label shows only in the top half.
const ranked = people.filter((p) => p.score > 0).sort((a, b) => b.score - a.score);
const N = ranked.length;
ranked.forEach((p, i) => { p.rank = i && p.score === ranked[i - 1].score ? ranked[i - 1].rank : i + 1; });
for (const p of people) {
  p.of = N; p.rank = p.rank || 0; p.band = 0; p.label = "";
  if (!p.rank) continue;
  const pct = (p.rank / N) * 100;
  if (p.rank === 1) { p.band = 1; p.label = "Top score #1"; }
  else { for (const b of [1, 5, 10, 25, 50]) if (pct <= b) { p.band = b; p.label = `You are in the top ${b}%`; break; } }
}

const val = (v) => typeof v === "number" ? { integerValue: String(v) } : typeof v === "string" ? { stringValue: v }
  : Array.isArray(v) ? { arrayValue: { values: v.map(val) } }
  : { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, val(x)])) } };
let written = 0;
const token = DRY ? null : await googleAccessToken();
for (const p of people) {
  const fields = Object.fromEntries(Object.entries({ score: p.score, max: MAX, rank: p.rank, of: p.of, band: p.band, label: p.label, version: "v1", exercises: p.exercises })
    .map(([k, v]) => [k, val(v)]));
  fields.updatedAt = { timestampValue: new Date().toISOString() };
  if (DRY) continue;
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/scores/${p.uid}`, {
    method: "PATCH", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: JSON.stringify({ fields }),
  });
  if (!r.ok) throw new Error(`firestore write ${p.uid}: ${r.status} ${await r.text()}`);
  written++;
}
writeFileSync(join(batch, "scores.json"), JSON.stringify(people, null, 2), { mode: 0o600 });
const dist = [1, 5, 10, 25, 50].map((b) => `${b}%:${people.filter((p) => p.band === b).length}`).join(" ");
console.log(JSON.stringify({ held: held.length, learners: people.length, ranked: N, max: MAX, top: ranked[0] && ranked[0].score, median: ranked[Math.floor(N / 2)] && ranked[Math.floor(N / 2)].score, bands: dist, written, dry: DRY }));
