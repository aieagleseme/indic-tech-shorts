#!/usr/bin/env node
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = resolve(import.meta.dirname, "..");
const ep = process.argv[2] || "e00";
const count = Number(process.argv[3]) || 36;
const outDir = join(ROOT, "out/review");
mkdirSync(outDir, { recursive: true });
const outFile = join(outDir, `${ep}.jpg`);

execFileSync("node", [
  "node_modules/@remotion/cli/remotion-cli.js",
  "still",
  "src/index.ts",
  "contact-sheet",
  outFile,
  `--props=${JSON.stringify({ episode: ep, count })}`,
  "--log=error"
], { cwd: ROOT, stdio: "inherit" });

console.log(`[sheet] Generated ${outFile}`);
