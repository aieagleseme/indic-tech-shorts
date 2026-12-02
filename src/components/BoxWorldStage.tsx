import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadTamil } from "@remotion/google-fonts/NotoSansTamil";
import { loadFont as loadDevanagari } from "@remotion/google-fonts/NotoSansDevanagari";
import { loadFont as loadTelugu } from "@remotion/google-fonts/NotoSansTelugu";
import { loadFont as loadMalayalam } from "@remotion/google-fonts/NotoSansMalayalam";
import { loadFont as loadKannada } from "@remotion/google-fonts/NotoSansKannada";
import { loadFont as loadBengali } from "@remotion/google-fonts/NotoSansBengali";

const inter = loadInter();
const tamil = loadTamil();
const devanagari = loadDevanagari();
const telugu = loadTelugu();
const malayalam = loadMalayalam();
const kannada = loadKannada();
const bengali = loadBengali();

const FONT_STACK = [
  inter.fontFamily,
  tamil.fontFamily,
  devanagari.fontFamily,
  telugu.fontFamily,
  malayalam.fontFamily,
  kannada.fontFamily,
  bengali.fontFamily,
  "sans-serif",
].join(", ");

export interface TimingLine {
  index: number;
  text: string;
  s: number;
  e: number;
  words?: { word: string; s: number; e: number }[];
}

export interface EpisodeDef {
  neon?: boolean;
  chapters?: boolean;
}

export interface BoxWorldProps extends EpisodeDef {
  episode: string;
  title: string;
  lang?: string;
  lines: TimingLine[];
  renderScene: (sceneIndex: number, progress: number, frame: number) => React.ReactNode;
}

export const BoxWorldStage: React.FC<BoxWorldProps> = ({
  episode,
  title,
  lines,
  neon = false,
  chapters = false,
  renderScene,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;

  const activeIdx = Math.max(
    0,
    lines.findIndex((l) => t >= l.s && t < l.e) !== -1
      ? lines.findIndex((l) => t >= l.s && t < l.e)
      : t >= (lines.at(-1)?.e ?? 0)
        ? lines.length - 1
        : 0
  );

  const cur = lines[activeIdx] || { index: 0, text: "", s: 0, e: 1, words: [] };
  const segDur = Math.max(0.1, cur.e - cur.s);
  const progress = Math.min(1, Math.max(0, (t - cur.s) / segDur));
  const enter = spring({ frame: Math.max(0, frame - Math.round(cur.s * fps)), fps, config: { damping: 16, stiffness: 140 } });

  const bg = neon ? "#080712" : "#11121a";
  const accent = neon ? "#00f5d4" : "#ff7a59";
  const secondary = neon ? "#ff2a85" : "#5aa2ff";
  const cardBg = neon ? "rgba(18, 16, 38, 0.92)" : "rgba(28, 27, 38, 0.94)";
  const border = neon ? "rgba(0, 245, 212, 0.45)" : "rgba(255, 255, 255, 0.14)";

  const words = cur.words && cur.words.length
    ? cur.words
    : cur.text.split(/\s+/).filter(Boolean).map((w, i, arr) => ({
        word: w,
        s: cur.s + (i / arr.length) * segDur,
        e: cur.s + ((i + 1) / arr.length) * segDur,
      }));

  return (
    <AbsoluteFill style={{ backgroundColor: bg, fontFamily: FONT_STACK, color: "#f4f3fa", overflow: "hidden" }}>
      <Audio src={staticFile(`audio/${episode}.mp3`)} />

      {/* Background isometric dot/line grid */}
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: neon ? 0.32 : 0.18 }}>
        <defs>
          <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke={neon ? "#00f5d4" : "#8d8a9c"} strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="1080" height="1920" fill="url(#grid)" />
      </svg>

      {/* Top progress bar */}
      <div style={{ position: "absolute", top: 28, left: 48, right: 48, height: 8, borderRadius: 99, background: "rgba(255,255,255,0.12)" }}>
        <div style={{ width: `${(frame / Math.max(1, durationInFrames)) * 100}%`, height: "100%", borderRadius: 99, background: accent }} />
      </div>

      {/* Header badge / optional chapters */}
      <div style={{ position: "absolute", top: 56, left: 48, right: 48, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
        <div style={{
          padding: "10px 20px",
          borderRadius: 99,
          background: cardBg,
          border: `2px solid ${border}`,
          fontSize: 26,
          fontWeight: 700,
          color: accent,
          maxWidth: chapters ? 740 : 980,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}>
          {title}
        </div>
        {chapters && (
          <div style={{
            padding: "10px 18px",
            borderRadius: 99,
            background: cardBg,
            border: `2px solid ${secondary}`,
            fontSize: 24,
            fontWeight: 800,
            color: secondary,
          }}>
            {String(activeIdx + 1).padStart(2, "0")} / {String(lines.length).padStart(2, "0")}
          </div>
        )}
      </div>

      {/* Visual Diagram Stage (strictly y: 170..1340, safely above y=1380) */}
      <div style={{
        position: "absolute",
        top: 170,
        left: 48,
        right: 48,
        height: 1170,
        borderRadius: 36,
        background: cardBg,
        border: `2px solid ${border}`,
        boxShadow: neon ? "0 0 48px rgba(0,245,212,0.18)" : "0 20px 50px rgba(0,0,0,0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        transform: `scale(${interpolate(enter, [0, 1], [0.96, 1])})`,
      }}>
        {renderScene(activeIdx, progress, frame)}
      </div>

      {/* Bottom Subtitle Box (y: 1390..1820, generous lineHeight for Indic vowel matras) */}
      <div style={{
        position: "absolute",
        top: 1390,
        left: 48,
        right: 48,
        minHeight: 340,
        padding: "30px 36px",
        borderRadius: 32,
        background: cardBg,
        border: `2px solid ${border}`,
        display: "flex",
        flexWrap: "wrap",
        alignContent: "center",
        justifyContent: "center",
        gap: "12px 14px",
        textAlign: "center",
      }}>
        {words.map((w, wi) => {
          const spoken = t >= w.s;
          const current = t >= w.s && t <= w.e;
          return (
            <span
              key={wi}
              style={{
                fontSize: 44,
                fontWeight: 800,
                lineHeight: 1.48,
                padding: "4px 10px",
                borderRadius: 12,
                color: current ? "#121118" : spoken ? "#ffffff" : "rgba(244,243,250,0.48)",
                backgroundColor: current ? accent : "transparent",
                transition: "background-color 0.08s",
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
