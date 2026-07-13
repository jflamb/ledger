#!/usr/bin/env node
/**
 * Drift check: the copy of ledger.css vendored into jflamb.com must match
 * this repo's ledger.css byte-for-byte. Skips (with a note) if the site
 * hasn't vendored the file yet; fails on mismatch.
 * Usage: npm run check:drift [-- /path/to/jflamb.com]
 */
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "..", "ledger.css");
const siteCopy = resolve(process.argv[2] ?? join(here, "..", "..", "jflamb.com"), "ledger.css");

const hash = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");

if (!existsSync(siteCopy)) {
  console.log(`drift: ${siteCopy} not vendored yet — skipping (run npm run sync:site when jflamb.com adopts Ledger)`);
  process.exit(0);
}
if (hash(src) !== hash(siteCopy)) {
  console.error(`drift: ${siteCopy} does not match this repo's ledger.css — run npm run sync:site and commit the site repo`);
  process.exit(1);
}
console.log("drift: vendored copy matches");
