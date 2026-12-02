# indic-tech-shorts

Open-source vertical (`1080x1920`, 60fps) Remotion video template built for Indian regional languages (Tamil, Hindi, Telugu, Malayalam, Kannada, Bengali, Marathi, and Indian English).

## Features
- **Indic Typography:** Pre-configured with Google Noto Sans Indic fonts (`NotoSansTamil`, `NotoSansDevanagari`, `NotoSansTelugu`, `NotoSansMalayalam`, `NotoSansKannada`, `NotoSansBengali`) and generous line height so vowel ligatures never clip.
- **Free Indian Neural TTS:** Synthesizes per-line voiceovers via Microsoft Edge Neural voices (`ta-IN-ValluvarNeural`, `hi-IN-MadhurNeural`, etc.) with automatic word-level caption timing (`src/timing/eNN.json`).
- **Contact-Sheet QA & Rendering:** Generates 36-frame review contact sheets (`scripts/sheet.mjs`) and H.264 Shorts (`scripts/render.mjs`).
