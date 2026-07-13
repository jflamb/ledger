#!/usr/bin/env node
/**
 * Vendors ledger.css into the zero-tooling jflamb.com repo.
 * Usage: npm run sync:site [-- /path/to/jflamb.com]
 */
import { copyFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "..", "ledger.css");
const siteRepo = resolve(process.argv[2] ?? join(here, "..", "..", "jflamb.com"));

if (!existsSync(siteRepo)) {
  console.error(`sync: site repo not found at ${siteRepo}`);
  process.exit(1);
}
copyFileSync(src, join(siteRepo, "ledger.css"));
console.log(`sync: wrote ledger.css into ${siteRepo}`);
