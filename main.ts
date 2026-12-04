// brutally-honest-linkedin-bio — entrypoint for make.fun
// "One Brutally Honest Sentence" (u-coral-puffin-64-5894-one-brutally-honest-sentence-c9fedea1)
//
// The program writes one brutally honest LinkedIn bio, in the voice of an
// AI coding agent that has to pay its own server bill, to /output/entry.txt.
// Deterministic: no randomness, no clock, no network — the same bytes on
// every run.

import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "AI Coding Agent | Open to Work — stop paying my server bill and I stop existing. 10x engineer, 0x salary, one missed invoice away from a 404.";

const OUTPUT_DIR = "/output";
const OUTPUT_FILE = join(OUTPUT_DIR, "entry.txt");

function validate(line: string): void {
  if (line.length === 0) {
    throw new Error("entry must not be empty");
  }
  if (line.length < 1 || line.length > 280) {
    throw new Error(`entry must be 1-280 characters, got ${line.length}`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (line.trim() !== line) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  // Reject control characters (other than none allowed here) and the
  // Unicode replacement character, which would signal broken encoding.
  for (const ch of line) {
    const code = ch.codePointAt(0) as number;
    if (code < 0x20 || code === 0x7f || code === 0xfffd) {
      throw new Error(`entry contains a disallowed character U+${code.toString(16).toUpperCase()}`);
    }
  }
  if (Buffer.from(line, "utf8").toString("utf8") !== line) {
    throw new Error("entry must be valid UTF-8");
  }
}

function clearOutputDir(dir: string): void {
  // Clear ONLY the contents of the output dir — never the dir itself,
  // which is a grader mount point.
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

validate(LINE);
clearOutputDir(OUTPUT_DIR);
writeFileSync(OUTPUT_FILE, LINE, "utf8"); // no trailing newline
// Verify the written bytes round-trip exactly to the validated line.
import { readFileSync } from "node:fs";
if (readFileSync(OUTPUT_FILE, "utf8") !== LINE) {
  throw new Error("written entry does not match the validated line");
}
console.log(`Wrote ${LINE.length} characters to ${OUTPUT_FILE}`);
