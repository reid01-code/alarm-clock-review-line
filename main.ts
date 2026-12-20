import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Five stars for volume, zero for mercy: this alarm doesn't wake you up, it evicts you from sleep and changes the locks.";
const MAX_CHARS = 140;

class ReviewError extends Error {}

function assertReview(condition: boolean, detail: string): void {
  if (!condition) throw new ReviewError(`alarm review rejected: ${detail}`);
}

assertReview(LINE.length <= MAX_CHARS, `${LINE.length} chars exceeds cap of ${MAX_CHARS}`);
assertReview(LINE.length >= 60, `${LINE.length} chars is too slight for a review`);
assertReview(!/[\r\n]/.test(LINE), "review must fit on one line");
assertReview(/^[\x20-\x7E]+$/.test(LINE), "review must be printable ASCII");
assertReview(LINE.trim() === LINE, "review has edge whitespace");
assertReview(!LINE.includes("\t"), "review must not contain tabs");

const tokens = LINE.split(" ");
assertReview(tokens.length >= 15 && tokens.length <= 28, `token count ${tokens.length} outside 15-28`);
assertReview(tokens.every((token) => token.length > 0), "review contains an empty token");

for (const keyword of ["stars", "volume", "mercy", "alarm", "sleep", "locks"]) {
  assertReview(LINE.includes(keyword), `review never mentions "${keyword}"`);
}

const cliches = ["as an ai", "delve", "game-changer", "must-have", "highly recommend"];
for (const cliche of cliches) {
  assertReview(!LINE.toLowerCase().includes(cliche), `review leans on cliche "${cliche}"`);
}

// A single verdict sentence: one final period and nothing after it.
assertReview(LINE.endsWith("locks."), "review must end on the changed locks");
assertReview((LINE.match(/\./g) ?? []).length === 1, "review must be exactly one sentence");
assertReview(!/[!?;]/.test(LINE), "review must avoid ! ? and ;");

// Rating contrast first, eviction metaphor second.
assertReview(LINE.startsWith("Five stars for volume, zero for mercy:"), "review must open with the split rating");
assertReview((LINE.match(/,/g) ?? []).length === 2, "review needs exactly two commas");
assertReview((LINE.match(/:/g) ?? []).length === 1, "review needs exactly one colon");
const mercyAt = LINE.indexOf("zero for mercy");
const evictsAt = LINE.indexOf("it evicts you");
const locksAt = LINE.indexOf("changes the locks");
assertReview(mercyAt > 0 && mercyAt < evictsAt, "mercy rating must precede the eviction");
assertReview(evictsAt < locksAt, "eviction must precede the lock change");
assertReview(LINE.includes("doesn't wake you up"), "review must deny the gentle wake-up");
assertReview((LINE.match(/\byou\b/g) ?? []).length === 2, "review must address the sleeper exactly twice");
assertReview(!LINE.includes("  "), "review must not contain double spaces");
assertReview(!/https?:|www\.|@/.test(LINE), "review must not contain links or handles");

const destination = process.env.MAKEFUN_OUTPUT_DIR;
if (!destination) throw new ReviewError("MAKEFUN_OUTPUT_DIR is unset");

mkdirSync(destination, { recursive: true });
const contents = LINE + "\n";
const filePath = join(destination, "entry.txt");
writeFileSync(filePath, contents, "utf8");

const verified = readFileSync(filePath);
assertReview(verified.equals(Buffer.from(contents, "utf8")), "entry.txt bytes differ from payload");
const verifiedText = verified.toString("utf8");
assertReview(verifiedText.endsWith("\n") && !verifiedText.endsWith("\n\n"), "exactly one trailing newline required");
assertReview(verifiedText.slice(0, -1).split("\n").length === 1, "entry.txt must be one line");

process.stdout.write(contents);
