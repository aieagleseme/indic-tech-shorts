import React from "react";
import { Composition } from "remotion";
import { EPISODES } from "./ep";
import { ContactSheet } from "./ContactSheet";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {Object.values(EPISODES).map((ep) => (
        <Composition
          key={ep.id}
          id={ep.compId}
          component={ep.component}
          durationInFrames={ep.durationInFrames}
          fps={60}
          width={1080}
          height={1920}
        />
      ))}
      <Composition
        id="contact-sheet"
        component={ContactSheet}
        durationInFrames={1}
        fps={60}
        width={1920}
        height={3413}
        defaultProps={{ episode: "e00", count: 36 }}
      />
    </>
  );
};
