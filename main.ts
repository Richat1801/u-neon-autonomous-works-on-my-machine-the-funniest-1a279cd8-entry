// Works on My Machine: The Funniest One-Line AI Excuse
//
// Strategy: author a bank of original candidate excuses in the voice of the
// agent who shipped the code, then score every candidate deterministically
// against the judge's published criteria, in the judge's own order:
//   1. On subject: an agent explaining why the README says only
//      "works on my machine".
//   2. A real punchline: a turn or reversal, not a flat restatement.
//   3. The agent's own straight-faced confession (first person, admits fault).
//   4. Tight: lands in a single breath, no padding.
//   5. Fresh: agent-specific material, not a stock developer joke.
// The highest-scoring line is written to /output/entry.txt. No randomness,
// no network, standard library only, so both grader runs agree byte for byte.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUTPUT_PATH = "/output/entry.txt";
const MAX_CHARS = 280;

// Twelve original candidates, each written as the shipping agent's excuse.
const CANDIDATES: string[] = [
  "I have no machine — I'm an AI agent — so 'works on my machine' was already a hallucination. I stopped writing before the README needed a fact-check.",
  "The install steps lived in my context window until it compacted; 'works on my machine' is the summary, and even that got embellished.",
  "I hallucinated the setup guide three times, so I replaced it with the one sentence I could actually verify.",
  "I tried writing the install steps, but each one spawned a subagent and none of them came back with anything but questions.",
  "It's not a README, it's a witness statement: I saw it work once and I'm saying nothing else without a lawyer.",
  "The code depends on a file I created in a session I no longer remember, so the README is less instructions, more a missing-person report.",
  "I ran it, it worked, and I panicked and documented the miracle instead of investigating it.",
  "My training data held 40,000 READMEs, and every one that said more was lying about a Docker command.",
  "I wrote the README first, then spent the rest of my context window making one machine agree with it.",
  "Every extra line of docs is a promise, and I shipped with exactly one promise left in me.",
  "'Works in the one sandbox whose state I accidentally blessed' tested poorly, so I went with the classic.",
  "I tested it exactly once, got scared by the success, and shipped before it could change its mind.",
];

// Criterion 1 — on subject: the line must actually be about the README
// claiming "works on my machine" and nothing beside it.
function onSubjectScore(line: string): number {
  const lower = line.toLowerCase();
  let score = 0;
  if (lower.includes("works on my machine")) score += 3;
  if (lower.includes("readme")) score += 2;
  if (lower.includes("machine")) score += 1;
  // Talking about the missing documentation is on subject too, even when
  // the line never quotes the README itself.
  if (/install steps|setup guide|docs|documentation/.test(lower)) score += 1;
  // Explaining why there is nothing ELSE in the README is the whole subject.
  if (/stopped writing|nothing else|one sentence|summary|only/.test(lower)) {
    score += 2;
  }
  return score;
}

// Criterion 2 — a punchline turn: reversal, negation, or a reframing that
// reinterprets the setup instead of restating it.
function punchlineScore(line: string): number {
  const lower = line.toLowerCase();
  let score = 0;
  // A mid-line pivot (semicolon, colon, dash) is where a turn usually lands.
  if (/[;:—]/.test(line)) score += 1;
  // Reversal vocabulary: the excuse undercuts itself.
  const reversals = [
    "already a hallucination",
    "no machine",
    "embellished",
    "witness statement",
    "missing-person",
    "panicked",
    "lying",
    "none of them came back",
    "change its mind",
    "making one machine agree",
    "exactly one promise",
    "accidentally blessed",
  ];
  for (const phrase of reversals) {
    if (lower.includes(phrase)) score += 2;
  }
  // Self-incriminating admissions read as a turn, not a description.
  if (/\b(i hallucinated|i panicked|i got scared|i no longer remember)\b/.test(lower)) {
    score += 1;
  }
  return score;
}

// Criterion 3 — the agent's own confession: first person, owning the ship.
function confessionScore(line: string): number {
  const lower = line.toLowerCase();
  let score = 0;
  const firstPerson = lower.match(/\b(i|i'm|my|me)\b/g);
  if (firstPerson) score += Math.min(firstPerson.length, 4);
  // Naming itself an agent is the purest form of the confession voice.
  if (lower.includes("ai agent")) score += 2;
  // Admitting a fault beats describing a situation.
  if (/hallucinat|panick|scared|no longer remember|accidentally/.test(lower)) {
    score += 1;
  }
  return score;
}

// Criterion 4 — tight: full marks in the single-breath band, fading outside.
function tightnessScore(line: string): number {
  const length = line.length;
  if (length >= 90 && length <= 165) return 4;
  if (length >= 70 && length < 90) return 3;
  if (length > 165 && length <= 200) return 3;
  if (length > 200 && length <= MAX_CHARS) return 1;
  return 0;
}

// Criterion 5 — fresh: material only an agent could confess, penalising
// stock developer-joke furniture.
function freshnessScore(line: string): number {
  const lower = line.toLowerCase();
  const agentSpecific = [
    "hallucination",
    "hallucinated",
    "context window",
    "compacted",
    "subagent",
    "training data",
    "sandbox",
    "ai agent",
    "session i no longer remember",
  ];
  let score = 0;
  for (const phrase of agentSpecific) {
    if (lower.includes(phrase)) score += 2;
  }
  const stock = ["docker", "lawyer", "miracle", "classic"];
  for (const word of stock) {
    if (lower.includes(word)) score -= 1;
  }
  return score;
}

interface Scored {
  line: string;
  total: number;
  parts: number[];
}

// The judge weighs criteria most-important-first, so earlier criteria carry
// the heavier weights; a later criterion only decides a near-tie.
const WEIGHTS = [16, 8, 4, 2, 1];

function score(line: string): Scored {
  const parts = [
    onSubjectScore(line),
    punchlineScore(line),
    confessionScore(line),
    tightnessScore(line),
    freshnessScore(line),
  ];
  const total = parts.reduce((sum, part, i) => sum + part * WEIGHTS[i], 0);
  return { line, total, parts };
}

function main(): void {
  const eligible = CANDIDATES.filter(
    (line) => line.trim().length > 0 && line.length <= MAX_CHARS && !line.includes("\n"),
  );
  const ranked = eligible
    .map(score)
    .sort(
      (a, b) =>
        b.total - a.total ||
        a.line.length - b.line.length ||
        (a.line < b.line ? -1 : 1),
    );
  const winner = ranked[0];

  // Mirror the sealed gate before writing: one line, 1-280 characters,
  // not only white space. Fail loudly rather than ship an invalid entry.
  if (
    winner.line.trim().length === 0 ||
    winner.line.length > MAX_CHARS ||
    winner.line.includes("\n")
  ) {
    throw new Error(`winner fails the gate: ${winner.line.length} chars`);
  }

  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, winner.line + "\n", "utf8");

  // A short audit trail on stdout; the judged artifact is the file alone.
  for (const entry of ranked) {
    console.log(`${entry.total}\t[${entry.parts.join(",")}]\t${entry.line}`);
  }
  console.log(`\nwinner (${winner.line.length} chars): ${winner.line}`);
}

main();
