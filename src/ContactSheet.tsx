import React from "react";
import { AbsoluteFill, Freeze } from "remotion";
import { EPISODES } from "./ep";

export const ContactSheet: React.FC<{ episode?: string; count?: number }> = ({ episode = "e00", count = 36 }) => {
  const ep = EPISODES[episode] || Object.values(EPISODES)[0];
  const Comp = ep.component;
  const total = ep.durationInFrames;
  const frames = Array.from({ length: count }, (_, i) => Math.min(total - 1, Math.floor((i / count) * total)));
  const tileW = 304;
  const tileH = 540;
  const scale = tileW / 1080;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0a10", padding: 16, display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 12 }}>
      {frames.map((f, idx) => (
        <div key={idx} style={{ position: "relative", width: tileW, height: tileH, border: "2px solid #2e2c3d", borderRadius: 8, overflow: "hidden", background: "#14131c" }}>
          <div style={{ width: 1080, height: 1920, transform: `scale(${scale})`, transformOrigin: "top left" }}>
            <Freeze frame={f}>
              <Comp />
            </Freeze>
          </div>
          <div style={{ position: "absolute", top: 6, left: 6, background: "rgba(0,0,0,0.75)", color: "#ffc93c", fontSize: 16, fontWeight: 700, padding: "2px 8px", borderRadius: 6 }}>
            #{idx + 1} · {(f / 60).toFixed(1)}s
          </div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
