// score-pull.mjs: NO AI. Quality Score step 1 (docs/SCORE-RUBRIC.md, 2 Dec 2026).
// Pulls EVERY learner's current L1 + L2 submission into a fresh batch folder outside Dropbox, in the
// same layout pull-queue.mjs uses, so freeze.mjs can turn the links into text.
// Usage: node score-pull.mjs -> prints the batch path. Then: freeze.mjs, score-grade.mjs, score-publish.mjs.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { GRADING_HOME, PROJECT, ensureDir, googleAccessToken, sha256 } from "./common.mjs";

export const SCORE_EXERCISES = {
  "ai-foundations": 1, "ai-interviews-you": 1, "five-innovators": 1, "thinking-partner": 1, "eu-ai-act": 1,
  "ai-on-terminal": 2, "your-ai-workspace": 2, "your-ai-team": 2, "your-first-skill": 2,
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const batch = ensureDir(join(GRADING_HOME, "score-" + new Date().toISOString().replace(/[:.]/g, "-")));
  const token = await googleAccessToken();
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents:runQuery`, {
    method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "submissions", allDescendants: true }] } }),
  });
  if (!r.ok) throw new Error("firestore " + r.status);
  const fv = (f) => f ? (f.stringValue ?? f.timestampValue ?? f.integerValue ?? "") : "";
  const byUid = {};
  for (const row of await r.json()) {
    if (!row.document) continue;
    const parts = row.document.name.split("/");
    // users/{uid}/submissions/{exerciseId} only; archived copies are history, not the current work
    if (parts[parts.length - 4] !== "users" || parts[parts.length - 2] !== "submissions") continue;
    const exerciseId = parts[parts.length - 1], uid = parts[parts.length - 3];
    if (!SCORE_EXERCISES[exerciseId]) continue;
    const f = row.document.fields || {};
    const type = fv(f.type), value = fv(f.value);
    const awaitingFreeze = type === "url";
    const text = awaitingFreeze ? "" : String(value);
    (byUid[uid] ||= []).push({ exerciseId, level: SCORE_EXERCISES[exerciseId], type, awaitingFreeze, submissionSha256: sha256(text),
      bytes: Buffer.byteLength(text), submittedAt: fv(f.submittedAt), url: awaitingFreeze ? String(value) : undefined, text });
  }
  for (const [uid, list] of Object.entries(byUid)) {
    const dir = ensureDir(join(batch, uid));
    for (const ex of list) { writeFileSync(join(dir, ex.exerciseId + ".txt"), ex.text, { mode: 0o600 }); delete ex.text; }
    writeFileSync(join(dir, "meta.json"), JSON.stringify({ uid, exercises: list }, null, 2), { mode: 0o600 });
  }
  console.log(JSON.stringify({ batch, learners: Object.keys(byUid).length, submissions: Object.values(byUid).flat().length }));
}
