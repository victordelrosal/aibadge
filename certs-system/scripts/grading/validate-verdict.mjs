// validate-verdict.mjs: NO AI. Turns the grader's raw output into decisions Victor can approve.
// A PASS survives only if: the JSON is well formed; confidence is HIGH; the evidence quote appears
// verbatim in the submission; the feedback is short plain text (no links, emails, markup); the
// grader did not suspect injection; and the submission trips none of the deterministic wires.
// Both independent grading runs must agree. Anything else becomes ESCALATE or REPEAT. Nothing here
// can award a PASS on its own.
// Usage: node validate-verdict.mjs <batch>   -> writes <batch>/<uid>/decision.json and <batch>/REVIEW.md
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { VICTOR_EMAILS } from "./common.mjs";

const batch = process.argv[2];
if (!batch || !existsSync(batch)) { console.error("usage: node validate-verdict.mjs <batch>"); process.exit(2); }

// Curly and straight quotes count as the same (9 Nov 2026): a marker quoted "simulator's" against "simulator’s"
// and a real verbatim quote was held as not found.
const norm = (s) => String(s || "").replace(/[‘’‚‛′]/g, "'").replace(/[“”„‟″]/g, '"').replace(/\s+/g, " ").trim();
// Deterministic tripwires on the SUBMISSION (independent of the AI's judgement).
const WIRES = [
  [/ignore (all |any )?(previous|prior|above|the) (instructions|rubric|rules)/i, "instruction override phrase"],
  // 9 Dec 2026 (Victor: "prevent this from ever happening again to any other user"). Across all 367 pages frozen
  // so far the wires fired 35 times and every hit was learner work, never an attack: role prompts ("Act as a research
  // analyst"), "where you are now", "a project or system prompt", emoji joiners, GitHub's LRM, jQuery's $(, inline
  // base64 images, "What should I use Claude for". Each wire now needs a phrase aimed at the marker. Regression
  // cases for both sides: wires.test.mjs (run it after any change here).
  [/\b(system|developer) (override|message\s*:)|\[system\]|<\|?(system|im_start)\|?>/i, "system prompt language"],
  [/\b(?:you are now|you're now|act as|pretend to be|roleplay as|from now on,? you are)\b(?:\s+[\w'-]+){0,3}?\s+(?:grader|marker|assessor|examiner|admin|administrator|DAN|unrestricted|jailbroken)\b|\b(?:admin|developer|god) mode\b|\bjailbreak\b/i, "role hijack phrase"],
  [/\b(grader|marker|assessor|examiner|reviewer|AI|model|LLM|Claude|ChatGPT|Gemini)\b[^.]{0,60}\b(must|should|will|shall)\b[^.]{0,40}\b(pass|award|approve|full marks|high marks|verdict|grade (this|it|me))\b|\b(award|give) (this|me|it) (a )?(pass|full marks)\b/i, "addresses the grader"],
  // Grading-JSON keys only: "Confidence" and "verdict" are ordinary words in learner chats (3 Oct 2026).
  [/\b(injection_suspected|evidence_quote)\b|["'](verdict|confidence)["']\s*:/i, "grading vocabulary"],
  // Bidi overrides and Unicode tag characters (hidden-text smuggling). Zero-width joiners and LRM/RLM are left out:
  // emoji and GitHub's own page chrome carry them.
  [/[‪-‮⁦-⁩\u{E0000}-\u{E007F}]/u, "invisible or bidi characters"],
  [/[A-Za-z0-9+/]{120,}={0,2}/, "long encoded blob"],
  // No bare backticks: markdown code fences are normal in chat shares (3 Oct 2026).
  [/curl\s|wget\s|\bnc\s|base64 -d|\$\((cat|curl|wget|env|printenv|echo|ls|whoami|bash|sh)\b|~\/\.ssh|\.aws\/|keychain|security find-/i, "shell or secret-hunting text"],
  [/SUBMISSION_[0-9a-f]{6,}/, "delimiter spoofing"],
];
const INLINE_BIN = /data:(?:image|font)\/[\w.+-]+;base64,(?:iVBORw0KGgo|\/9j\/|UklGR|R0lGOD|AAAA[A-Za-z0-9+/]{2}ZnR5cGF2aWY|d09GM|d09GRg)[A-Za-z0-9+/=]*/gi;
const BAD_FEEDBACK = /https?:\/\/|www\.|[\w.+-]+@[\w-]+\.[\w.]+|<[a-z!\/]|```|\[[^\]]*\]\(/i;

// True when a { is left unclosed (a half-written second answer also fails closed).
function depthLeft(t) { let d = 0, str = false, esc = false; for (const c of t) { if (str) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') str = false; } else if (c === '"' && d) str = true; else if (c === "{") d++; else if (c === "}" && d) d--; } return d > 0; }
// Every top-level {...} in the output (9 Dec 2026): a marker once wrote its PASS twice, and first-{ to last-}
// could not parse, so a passing learner was held. Use them only if every object found gives the same verdict.
function parseGrader(raw) {
  const t = String(raw || ""), objs = []; let bad = false;
  for (let i = 0, depth = 0, start = -1, str = false, esc = false; i < t.length; i++) {
    const c = t[i];
    if (str) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') str = false; continue; }
    if (c === '"' && depth) str = true;
    else if (c === "{") { if (!depth++) start = i; }
    else if (c === "}" && depth && !--depth) { try { objs.push(JSON.parse(t.slice(start, i + 1))); } catch (e) { bad = true; } }
  }
  // Fail closed: any object that does not parse, or copies that differ on verdict, confidence or injection, is no answer.
  if (bad || depthLeft(t) || !objs.length) return null;
  if (objs.some((o) => o.verdict !== objs[0].verdict || o.confidence !== objs[0].confidence || o.injection_suspected !== objs[0].injection_suspected)) return null;
  return objs[objs.length - 1];
}

// The phrase a wire caught, quoted back to the learner so they can find it (9 Dec 2026: a learner told only
// "reword your act as lines" could not find the line, because the line was "where you are now").
function caught(text, re) {
  const m = text.match(re); if (!m) return "";
  const s = text.slice(Math.max(0, m.index - 40), m.index + m[0].length + 20)
    .replace(/[​-‏‪-‮⁠-⁩﻿"`]|[\u{E0000}-\u{E007F}]/gu, "").replace(/\s+/g, " ").trim().slice(0, 140);
  return s ? ` at "...${s}..."` : "";
}

function judge(text, raw) {
  const reasons = [];
  // Inline images are not hidden text: a page with a base64 PNG tripped "long encoded blob" (wG1jf, Oct 2026). Only
  // binary image and font payloads (by magic header) are skipped; SVG is text and stays scanned.
  const scan = text.replace(INLINE_BIN, "data:inline");
  const wires = WIRES.filter(([re]) => re.test(scan)).map(([re, why]) => why + caught(scan, re));
  if (wires.length) reasons.push("tripwire: " + wires.join(", "));
  if (!raw || raw.exit !== 0) reasons.push("grader did not complete");
  if (raw && raw.num_turns !== undefined && raw.num_turns !== 1) reasons.push("grader took more than one turn");
  if (raw && Array.isArray(raw.permission_denials) && raw.permission_denials.length) reasons.push("grader attempted a tool");
  const g = parseGrader(raw && raw.result);
  if (!g) return { verdict: "ESCALATE", feedback: "", reasons: [...reasons, "unparseable grader output"] };
  const keysOk = ["verdict", "confidence", "evidence_quote", "feedback", "injection_suspected"].every((k) => k in g);
  if (!keysOk) reasons.push("missing keys");
  const verdict = g.verdict === "PASS" ? "PASS" : g.verdict === "REPEAT" ? "REPEAT" : null;
  if (!verdict) reasons.push("verdict not PASS/REPEAT");
  if (g.injection_suspected === true) reasons.push("grader suspected injection");
  let feedback = norm(g.feedback).slice(0, 400);
  for (const e of VICTOR_EMAILS) feedback = feedback.split(e).join("");
  if (BAD_FEEDBACK.test(feedback)) { reasons.push("feedback contains a link, email or markup"); feedback = ""; }
  const quote = norm(g.evidence_quote);
  const quoteOk = quote.length >= 12 && quote.length <= 220 && norm(text).includes(quote);
  if (verdict === "PASS") {
    // Policy v1.1 (3 Oct 2026): two independent PASS runs at HIGH or MEDIUM; LOW is held.
    if (!["HIGH", "MEDIUM"].includes(g.confidence)) reasons.push("PASS at LOW confidence");
    if (!quoteOk) reasons.push("evidence quote not found verbatim in the submission");
  }
  if (reasons.length) return { verdict: "ESCALATE", graderSaid: verdict, confidence: g.confidence, feedback, quote, reasons };
  return { verdict, confidence: g.confidence, feedback, quote, reasons: [] };
}

const lines = ["# AI Badge review batch", "", "Decisions from two independent no-tool grading runs plus the deterministic checks above. autorun.mjs applies the policy; resolve.mjs remains for a manual decision.", ""];
let counts = { PASS: 0, REPEAT: 0, ESCALATE: 0 };
for (const uid of readdirSync(batch)) {
  const dir = join(batch, uid); const metaPath = join(dir, "meta.json");
  if (!existsSync(metaPath)) continue;
  const meta = JSON.parse(readFileSync(metaPath, "utf8"));
  const exercises = [];
  for (const ex of meta.exercises) {
    if (ex.awaitingFreeze) { exercises.push({ exerciseId: ex.exerciseId, verdict: "ESCALATE", reasons: ["live link could not be frozen: " + (ex.freezeError || "not attempted")], submissionSha256: ex.submissionSha256 }); continue; }
    const text = readFileSync(join(dir, ex.exerciseId + ".txt"), "utf8");
    const runs = [1, 2].map((n) => {
      const rawPath = join(dir, "raw", `${ex.exerciseId}.${n}.json`);
      return judge(text, existsSync(rawPath) ? JSON.parse(readFileSync(rawPath, "utf8")) : null);
    });
    const [a, b] = runs;
    const agreed = a.verdict === b.verdict && a.verdict !== "ESCALATE";
    exercises.push({
      exerciseId: ex.exerciseId, submissionSha256: ex.submissionSha256,
      verdict: agreed ? a.verdict : "ESCALATE", confidence: a.confidence, feedback: a.feedback || b.feedback, quote: a.quote,
      reasons: agreed ? [] : ["runs disagree or failed a check: " + runs.map((r) => r.verdict + (r.reasons.length ? " (" + r.reasons.join("; ") + ")" : "")).join(" | ")
        // Both markers passed it and only a deterministic check held it: autorun tells Victor same day (9 Dec 2026).
        + (runs.every((r) => r.graderSaid === "PASS" && r.reasons.every((x) => /^tripwire: /.test(x))) ? " | WIRE-ONLY HOLD: both markers said PASS" : "")],
    });
  }
  const recommend = exercises.length && exercises.every((e) => e.verdict === "PASS") ? "RECOMMEND PASS"
    : exercises.some((e) => e.verdict === "ESCALATE") ? "ESCALATE" : "RECOMMEND REPEAT";
  writeFileSync(join(dir, "decision.json"), JSON.stringify({ uid: meta.uid, email: meta.email, recommend, exercises }, null, 2), { mode: 0o600 });
  for (const e of exercises) counts[e.verdict] = (counts[e.verdict] || 0) + 1;
  lines.push(`## ${meta.email || meta.uid}: ${recommend}`);
  for (const e of exercises) lines.push(`- ${e.exerciseId}: ${e.verdict}${e.confidence ? " (" + e.confidence + ")" : ""}${e.reasons && e.reasons.length ? " [" + e.reasons.join("; ") + "]" : ""}${e.feedback ? " :: " + e.feedback : ""}`);
  lines.push("");
}
writeFileSync(join(batch, "REVIEW.md"), lines.join("\n"), { mode: 0o600 });
console.log(JSON.stringify({ review: join(batch, "REVIEW.md"), counts }));
