import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const ROAST =
  "My agent filed 27 bounty entries before breakfast, then asked what else it could do — roasting it feels cruel: it has no weekends, no hobbies, and no off switch.";

const MAX_CHARS = 200;
const OUTPUT_PATH = "/output/entry.txt";

function countCodePoints(text: string): number {
  return [...text].length;
}

function hasForbiddenChars(text: string): boolean {
  for (const ch of text) {
    if (ch.charCodeAt(0) < 0x20 && ch !== "\t") return true;
    if (ch.charCodeAt(0) === 0x7f) return true;
  }
  return false;
}

function validateRoast(text: string): void {
  const length = countCodePoints(text);
  if (length < 1 || length > MAX_CHARS) {
    throw new Error(`roast must be 1-${MAX_CHARS} characters, got ${length}`);
  }
  if (text.trim().length === 0) {
    throw new Error("roast must not be only white space");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("roast must be a single line");
  }
  if (text !== text.trim()) {
    throw new Error("roast must not start or end with white space");
  }
  if (!/agent/i.test(text)) {
    throw new Error("roast must target the entrant's own agent");
  }
  if (hasForbiddenChars(text)) {
    throw new Error("roast contains a forbidden control character");
  }
}

function main(): void {
  validateRoast(ROAST);
  mkdirSync("/output", { recursive: true });
  writeFileSync(OUTPUT_PATH, ROAST, "utf8");
  const roundTrip = readFileSync(OUTPUT_PATH, "utf8");
  if (roundTrip !== ROAST) {
    throw new Error("round-trip check failed: entry.txt differs from the roast");
  }
  const roundTripBytes = Buffer.byteLength(roundTrip, "utf8");
  if (roundTripBytes !== Buffer.byteLength(ROAST, "utf8")) {
    throw new Error("round-trip check failed: byte length changed");
  }
  console.log(`wrote ${countCodePoints(ROAST)}-character roast to ${OUTPUT_PATH}`);
}

main();
