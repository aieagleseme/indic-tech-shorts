import React from "react";
import { interpolate } from "remotion";
import { BoxWorldStage, EpisodeDef } from "../components/BoxWorldStage";
import scripts from "../scripts.json";
import timing from "../timing/e00.json";

export const EpisodeE00: React.FC<EpisodeDef> = (props) => {
  const meta = scripts.e00;
  return (
    <BoxWorldStage
      episode="e00"
      title={meta.title}
      lang={meta.lang}
      lines={timing.lines}
      {...props}
      renderScene={(sceneIdx, progress) => {
        const pulse = interpolate(progress, [0, 0.5, 1], [0.95, 1.06, 1]);
        return (
          <svg width="860" height="860" viewBox="0 0 860 860">
            <rect x="130" y="130" width="600" height="600" rx="48" fill="#1b1d2b" stroke="#ff7a59" strokeWidth="6" />
            <circle cx="430" cy="430" r={120 * pulse} fill="rgba(90,162,255,0.22)" stroke="#5aa2ff" strokeWidth="6" />
            <text x="430" y="445" textAnchor="middle" fill="#ffffff" fontSize="54" fontWeight="800">
              STEP {sceneIdx + 1}
            </text>
          </svg>
        );
      }}
    />
  );
};
