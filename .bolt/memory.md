# Project memory

## Product intent & audience

- Digital Veda: Navi Mumbai digital marketing studio site.
- Cartoon arcade theme: playful, transparent, trust-building.
- Audience: local small businesses seeking digital marketing services.

## Brand personality & voice

- Playful, arcade/game-inspired, approachable, transparent.
- “Growth levels” framing (game metaphor for services/packages).

## Visual design & UX direction

- Palette includes: lagoon `#00C9A7`, mango `#FFC93C`, cream `#FFF3DC`, plus flamingo/sky/grape capsule character colors.
- Hero 3D scene: flat cel-shaded / unlit look; colors must stay bright and exact (no muddy lighting). Road=lagoon, stars=mango, pavement=cream.
- Camera: 3/4 angle (not straight on), shop ~45% frame width, slightly below centre, so awning depth + side wall visible.
- Sky/sun/palms attached to camera and auto-scaled to keep fully in frame.
- Life: 3–4 capsule customers (flamingo/sky/grape) walk pavement into door on loop; pin bobs above roof; stars twinkle after landing.
- SVG fallback must stay in sync with 3D scene look.
- Scene framed vertically centered vs headline column on desktop.
- Triangle budget: under 50k.
- Global CSS rule needed: `[hidden]{display:none !important}` (buttons/elements with `.btn` display can override native hidden).
- Hide entire `#email-row` when email field in `content.js` is empty.

## Decisions, constraints & rationale

- Framework: DEFAULT_TO_DEV.
- Three.js hero implemented in `src/shop3d.js`.
- Materials: MeshToonMaterial with 3-step gradient map OR MeshBasicMaterial + soft ambient; chosen unlit/exact-color approach to avoid dark/muddy palette.
- Self-test contrast check uses WCAG relative-luminance (sRGB gamma) formula; for transparent backgrounds, walk up to nearest opaque ancestor before comparing.
- Self-test currently 7/7 passing; build passes.
- No browser available in environment — visual framing/color claims verified via code/measurements only; recommend human preview check.

## Open questions & assumptions

- Assuming email field in `content.js` may be empty at runtime; row visibility gated on that.
- Real-browser visual verification still pending (framing, colors, animation loop).
- No authoritative `.bolt/prompt` provided; context inferred from request/response only.