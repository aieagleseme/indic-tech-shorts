#!/usr/bin/env node
import { readFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = resolve(import.meta.dirname, "..");
const ep = process.argv[2];
if (!ep) throw new Error("Usage: node scripts/render.mjs <eNN>");

const scripts = JSON.parse(readFileSync(join(ROOT, "src/scripts.json"), "utf8"));
const item = scripts[ep];
if (!item) throw new Error(`Episode ${ep} not found in src/scripts.json`);

mkdirSync(join(ROOT, "out"), { recursive: true });
const compId = `${ep}-${item.slug}`;
const outFile = join(ROOT, "out", `${compId}.mp4`);

execFileSync("node", [
  "node_modules/@remotion/cli/remotion-cli.js",
  "render",
  "src/index.ts",
  compId,
  outFile,
  "--codec=h264",
  "--crf=20",
  "--log=error"
], { cwd: ROOT, stdio: "inherit" });

console.log(`[render] Rendered ${outFile}`);
