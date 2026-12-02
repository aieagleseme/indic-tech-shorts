#!/usr/bin/env node
import { readFileSync, writeFileSync, copyFileSync, existsSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = resolve(import.meta.dirname, "..");

export const MOODS = {
  e00: { seed: 42, freq: 110, label: "curious-tech" },
};

const argEp = process.argv[2];
const timingDir = join(ROOT, "src/timing");
const targets = argEp
  ? [argEp]
  : readdirSync(timingDir)
      .filter((f) => /^e\d+\.json$/.test(f))
      .map((f) => f.replace(".json", ""));

for (const ep of targets) {
  const voiceFile = join(ROOT, "public/audio", `${ep}-voice.mp3`);
  const finalOut = join(ROOT, "public/audio", `${ep}.mp3`);
  if (!existsSync(voiceFile)) continue;

  const mood = MOODS[ep] || { seed: ep.charCodeAt(1) * 17, freq: 110 };
  const baseFreq = 95 + (mood.seed % 45);
  try {
    // Mix clean voiceover with a subtle low-volume warm harmonic bed via ffmpeg
    execFileSync("ffmpeg", [
      "-y",
      "-i", voiceFile,
      "-f", "lavfi", "-i", `sine=frequency=${baseFreq}:sample_rate=44100`,
      "-filter_complex", "[1:a]volume=0.035,lowpass=f=240[bg];[0:a][bg]amix=inputs=2:duration=first:dropout_transition=2[out]",
      "-map", "[out]", "-c:a", "libmp3lame", "-q:a", "3", finalOut
    ], { stdio: "ignore" });
    console.log(`[make-audio] Mixed voice + ambient bed -> public/audio/${ep}.mp3`);
  } catch {
    copyFileSync(voiceFile, finalOut);
    console.log(`[make-audio] Copied clean voiceover -> public/audio/${ep}.mp3`);
  }
}
