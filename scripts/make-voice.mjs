#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

const ROOT = resolve(import.meta.dirname, "..");
const ep = process.argv[2];
if (!ep) throw new Error("Usage: node scripts/make-voice.mjs <eNN>");

const scripts = JSON.parse(readFileSync(join(ROOT, "src/scripts.json"), "utf8"));
const item = scripts[ep];
if (!item) throw new Error(`Episode ${ep} not found in src/scripts.json`);

const DEFAULT_VOICES = {
  en: "en-IN-PrabhatNeural",
  ta: "ta-IN-ValluvarNeural",
  hi: "hi-IN-MadhurNeural",
  te: "te-IN-MohanNeural",
  ml: "ml-IN-MidhunNeural",
  kn: "kn-IN-GaganNeural",
  bn: "bn-IN-BashkarNeural",
  mr: "mr-IN-ManoharNeural",
};

const lang = (item.lang || "en").toLowerCase();
const requestedVoice = process.env.VOICE || item.voice || DEFAULT_VOICES[lang] || "en-IN-PrabhatNeural";
// Map Kokoro voice names to Indian neural voice if non-English
const voice = requestedVoice.startsWith("af_") && lang !== "en"
  ? (DEFAULT_VOICES[lang] || "en-IN-PrabhatNeural")
  : requestedVoice.startsWith("af_")
    ? "en-IN-PrabhatNeural"
    : requestedVoice;

const chunkDir = join(ROOT, "public/audio", ep);
mkdirSync(chunkDir, { recursive: true });
mkdirSync(join(ROOT, "src/timing"), { recursive: true });

function audioDurationSec(mp3Path) {
  try {
    const out = execFileSync("ffprobe", [
      "-v", "error", "-show_entries", "format=duration",
      "-of", "default=noprint_wrappers=1:nokey=1", mp3Path
    ], { encoding: "utf8" }).trim();
    const val = parseFloat(out);
    if (val > 0) return val;
  } catch {}
  // Fallback for 48kbps CBR MP3 (6000 bytes/sec)
  return Math.max(1.2, statSync(mp3Path).size / 6000);
}

async function synthesizeLine(text, outPath) {
  const clean = text.replace(/\[([^|\]]+)\|[^\]]+\]/g, "$1").trim();
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(clean);
  const chunks = [];
  for await (const chunk of audioStream) chunks.push(chunk);
  writeFileSync(outPath, Buffer.concat(chunks));
}

console.log(`[make-voice] ${ep} (${lang}) using voice ${voice}...`);
const lineFiles = [];
const lineTimings = [];
let cursor = 0.15; // initial lead-in
const PAUSE_SEC = 0.22;

for (let i = 0; i < item.lines.length; i++) {
  const lineText = item.lines[i];
  const mp3 = join(chunkDir, `line-${String(i).padStart(2, "0")}.mp3`);
  await synthesizeLine(lineText, mp3);
  const dur = audioDurationSec(mp3);
  const start = +cursor.toFixed(3);
  const end = +(cursor + dur + PAUSE_SEC).toFixed(3);

  const tokens = lineText.split(/\s+/).filter(Boolean);
  const step = dur / Math.max(1, tokens.length);
  const words = tokens.map((w, wi) => ({
    word: w,
    s: +(start + wi * step).toFixed(3),
    e: +(start + (wi + 1) * step).toFixed(3),
  }));

  lineTimings.push({ index: i, text: lineText, s: start, e: end, words });
  lineFiles.push(mp3);
  cursor = end;
}

const voiceOut = join(ROOT, "public/audio", `${ep}-voice.mp3`);
try {
  const listTxt = join(chunkDir, "concat.txt");
  writeFileSync(listTxt, lineFiles.map((f) => `file '${f.replace(/'/g, "'\\''")}'`).join("\n"));
  execFileSync("ffmpeg", ["-y", "-f", "concat", "-safe", "0", "-i", listTxt, "-c", "copy", voiceOut], { stdio: "ignore" });
} catch {
  // Pure-Node CBR MP3 frame concatenation fallback
  writeFileSync(voiceOut, Buffer.concat(lineFiles.map((f) => readFileSync(f))));
}

const totalDuration = +(cursor + 0.4).toFixed(3);
writeFileSync(join(ROOT, "src/timing", `${ep}.json`), JSON.stringify({
  episode: ep,
  lang,
  voice,
  fps: 60,
  duration: totalDuration,
  lines: lineTimings,
}, null, 2) + "\n");

console.log(`[make-voice] Saved ${voiceOut} and src/timing/${ep}.json (${totalDuration}s)`);
