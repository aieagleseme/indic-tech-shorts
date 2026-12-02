import React from "react";
import scripts from "../scripts.json";
import t00 from "../timing/e00.json";
import { EpisodeE00 } from "./e00";
import { EpisodeDef } from "../components/BoxWorldStage";

export interface RegisteredEpisode {
  id: string;
  compId: string;
  durationInFrames: number;
  component: React.FC<EpisodeDef>;
}

export const EPISODES: Record<string, RegisteredEpisode> = {
  e00: {
    id: "e00",
    compId: `e00-${scripts.e00.slug}`,
    durationInFrames: Math.max(60, Math.ceil(t00.duration * 60)),
    component: EpisodeE00,
  },
};
