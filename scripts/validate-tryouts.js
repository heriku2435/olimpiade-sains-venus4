// Usage: node scripts/validate-tryouts.js [batchFile1 batchFile2 ...]
// Validates Batch 1 (data/tryout-1..10.js) plus any specified batch files.
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
global.window = {};

require(path.join(root, "data/syllabus.js"));
require(path.join(root, "data/diagrams.js"));
require(path.join(root, "data/diagrams-extra.js"));
require(path.join(root, "data/batches-registry.js"));

for (let i = 1; i <= 10; i++) {
  require(path.join(root, `data/tryout-${i}.js`));
}

const rawArgs = process.argv.slice(2);
const onlyNew = rawArgs.includes("--only-new");
const extraArgs = rawArgs.filter((a) => a !== "--only-new");
for (const rel of extraArgs) {
  const full = path.resolve(root, rel);
  if (fs.existsSync(full)) {
    require(full);
  } else {
    console.error(`Missing file: ${rel}`);
    process.exit(1);
  }
}

function normText(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const diagrams = window.SCIENCE_DIAGRAMS || {};
const packs = (window.TRYOUT_PACKS || []).slice().sort((a, b) => a.id - b.id);

let errors = 0;
let warnings = 0;
const seenQuestions = new Map(); // normalized question -> "TOx#y"

console.log(`Loaded ${packs.length} packs, ${Object.keys(diagrams).length} diagrams.\n`);

for (const p of packs) {
  const qs = p.questions || [];
  const pg = qs.filter((q) => q.type === "pg");
  const isian = qs.filter((q) => q.type === "isian");
  const withDiag = qs.filter((q) => Boolean(q.diagramId));

  if (pg.length !== 30 || isian.length !== 5 || qs.length !== 35) {
    console.error(`[ERR] TO ${p.id}: expected 30 PG + 5 isian = 35, got ${pg.length} PG + ${isian.length} isian = ${qs.length}`);
    errors++;
  }
  if (withDiag.length < 7) {
    console.error(`[ERR] TO ${p.id}: expected >= 7 diagram questions, got ${withDiag.length}`);
    errors++;
  }

  const keyCounts = [0, 0, 0, 0];
  qs.forEach((q, idx) => {
    const label = `TO${p.id}#${idx + 1}`;
    if (!q.question || String(q.question).trim().length < 15) {
      console.error(`[ERR] ${label}: question text too short or empty`);
      errors++;
    }
    if (!q.topicId || q.topicId < 1 || q.topicId > 15) {
      console.error(`[ERR] ${label}: invalid topicId ${q.topicId}`);
      errors++;
    }
    if (!q.explanation || String(q.explanation).trim().length < 15) {
      console.error(`[ERR] ${label}: explanation too short or empty`);
      errors++;
    }
    if (q.diagramId && !diagrams[q.diagramId]) {
      console.error(`[ERR] ${label}: unknown diagramId "${q.diagramId}"`);
      errors++;
    }

    if (q.type === "pg") {
      if (!Array.isArray(q.options) || q.options.length !== 4) {
        console.error(`[ERR] ${label}: PG must have 4 options`);
        errors++;
      } else {
        const optNorm = new Set(q.options.map((o) => normText(o)));
        if (optNorm.size < 4) {
          console.error(`[ERR] ${label}: duplicate options detected`);
          errors++;
        }
      }
      if (typeof q.answer !== "number" || q.answer < 0 || q.answer > 3) {
        console.error(`[ERR] ${label}: invalid PG answer index ${q.answer}`);
        errors++;
      } else {
        keyCounts[q.answer]++;
      }
    } else if (q.type === "isian") {
      if (!Array.isArray(q.acceptedAnswers) || q.acceptedAnswers.length === 0) {
        console.error(`[ERR] ${label}: isian missing acceptedAnswers`);
        errors++;
      }
    } else {
      console.error(`[ERR] ${label}: unknown type "${q.type}"`);
      errors++;
    }

    const nq = normText(q.question);
    if (seenQuestions.has(nq)) {
      const prevLabel = seenQuestions.get(nq);
      if (onlyNew && p.id <= 10) {
        warnings++;
      } else {
        console.error(`[DUP] ${label} duplicates ${prevLabel}: "${q.question.slice(0, 70)}..."`);
        errors++;
      }
    } else {
      seenQuestions.set(nq, label);
    }
  });

  if (p.id >= 11) {
    console.log(
      `TO ${p.id} | ${p.tier} Lv.${p.level} | PG=${pg.length} Isian=${isian.length} | Diagrams=${withDiag.length} | Keys(A/B/C/D)=${keyCounts.join("/")}`
    );
  }
}

console.log(`\nTotal unique questions checked: ${seenQuestions.size}`);
console.log(`Errors: ${errors}, Warnings: ${warnings}`);
if (errors > 0) process.exit(1);
