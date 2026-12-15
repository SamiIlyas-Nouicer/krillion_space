# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Zero-build modular vanilla HTML5, CSS3, and ES6+ browser JavaScript (`index.html`, `css/styles.css`, `js/data/*`, `js/engine/*`, `js/ui/*`), runnable both directly via `file://` and via the zero-dependency PowerShell static server `start-server.ps1` (`http://localhost:8765/`).

## Users

Trivia enthusiasts, daily puzzle players (Wordle / Krillion / lateral-thinking fans), and small friend groups or solo competitors who enjoy lateral recall, obscure general knowledge, and competitive risk-reward timing under pressure.

## Product Purpose

**APOGEE** is a rarity-weighted trivia game where common, obvious answers earn minimal altitude (`Gravity Well`) while accurate, obscure answers propel the player upward across 5 celestial altitude zones (`0 LY` to `7,000 LY` toward `The Apogee`). Success requires escaping crowd consensus without mistaking cliché "trick" answers (`Decoy Signal`) for genuine deep cuts (`Nebula` and `Singularity`).

## Positioning

Unlike binary right-or-wrong quizzes or ocean-themed Krillion, APOGEE pairs a 2,185-answer, 60-prompt lateral knowledge base with live spacecraft progression and 7 distinct per-rarity maneuvers, a 7-day playable mission archive, strategic `Signal Scan` hints vs. `Blind Flight` mastery, and an upgraded turn-based containment duel (**Reactor Rush**) featuring a visible 5-stage stability fuse, persistent used-answer log, rarity cooling/overheat mechanics, and timed or survival modes.

## Operating Context

- Played primarily in desktop and mobile web browsers in 2–5 minute solo Daily Launch sessions, themed Orbital Pack runs (`Blitz 15s`, `Standard 25s`, `Zen 45s`), or multi-round Reactor Rush duels against 4 AI bot personalities or local pass-and-play humans.
- Persists career telemetry, daily streaks, 7-day mission history, Reactor Rush Elo rating, and 12 unlockable Cosmic Co-Pilots locally in `localStorage` under `apogee_v1`.
- Includes synthesized Web Audio API sound effects (`js/engine/audio.js`) with optional background ambience and reduced-motion accessibility support.

## Capabilities and Constraints

- **Core Game Modes:** Daily Launch (7 deterministic date-seeded prompts), 7-Day Playable Flight Archive, 6 Orbital Packs (`Grand Cosmos Mix`, `Atlas Orbit`, `Biosphere Sector`, `Quantum Lab`, `Culture Nebula`, `Galactic Arcade`), and Reactor Rush (Classic Survival & 3-Minute Timed Blitz, 2–6 players).
- **Answer Matching (`js/engine/matcher.js`):** Diacritic folding, leading-article stripping, curated aliases, singular/plural matching, starting-letter constraint checking, and length-gated Levenshtein typo forgiveness.
- **Six Scoring Tiers + Miss:** `Grounded` (`0 pts / 0 LY`), `Gravity Well` (`10 pts / 100 LY`), `Decoy Signal` (`15 pts / 150 LY` with custom roast), `Low Orbit` (`30 pts / 300 LY`), `Deep Space` (`60 pts / 600 LY`), `Nebula` (`85 pts / 850 LY`), `Singularity` (`100 pts / 1,000 LY`).
- **Live Spacecraft Trajectory & 7 Rarity Animations (`js/ui/flight-stage.js` & `js/ui/ocean-canvas.js`):** Continuous spacecraft progression along a `0–7,000 LY` trajectory with milestone nodes and 7 unique per-tier animations (`ENGINE STALL`, `GRAVITY DRAG`, `DECOY INTERCEPTED`, `STAGE BURN`, `ION SLIPSTREAM`, `PHASE-FOLD WARP`, `SINGULARITY JUMP`).
- **Post-Mission Analysis:** Flight Recorder depth breakdown, Scan the Sector full tiered answer & crowd-percentage explorer, and plain-text telemetry Share Card copy.
- **Technical Constraint:** Zero external build tools or runtime servers required (`node` and `python` are absent from the target environment); all UI must remain self-contained in vanilla HTML/CSS/JS.

## Brand Commitments

- **Name:** `APOGEE` (*Escape the Common. Reach the Void.*).
- **Preserved Features:** All 60 curated prompts (2,185 answers), live spacecraft trajectory viewport & 7 rarity animations, Reactor Rush (AI bots *Cadet Nova*, *Orbit-7*, *Valkyrie*, *Mirage*), 12 Cosmic Co-Pilots, and zero OS emojis (bespoke SVG iconography only).
- **Refused Anti-Patterns:** No AI-dashboard scaffolding (no stacked same-size icon+heading+text card grids, no kickers/eyebrows above headings, no decorative `01–06` section badges, no `feTurbulence` grain overlay, no gradient text, no ghost cards combining `1px` borders with wide blur shadows).

## Evidence on Hand

- 60 curated prompts across 8 categories (`geography`, `nature`, `science`, `history`, `popculture`, `food`, `sports`, `arts`) in `js/data/prompts-part1.js` and `js/data/prompts-part2.js`.
- 12 custom inline SVG Cosmic Co-Pilots with tier reactions in `js/data/buddies.js`.
- 48 custom `1.5px`-stroke SVG icons in `js/ui/icons.js`.

## Product Principles

1. **Rarity drives exhilaration:** Every screen, readout, and animation rewards straying away from crowd consensus.
2. **Clarity under the clock:** During active 15s–45s countdowns, prompt readability, typing responsiveness, and remaining time remain unmistakable.
3. **Zero dead ends or hidden traps:** Constraint failures, fuzzy typo corrections, used answers in Reactor Rush, and reactor instability fuses are surfaced transparently.
4. **Everything works offline-ready:** Zero build steps, zero external audio assets, clean keyboard-first flow, and instant `localStorage` continuity.
