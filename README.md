# APOGEE — Escape the Common. Reach the Void.

An original, retro-futuristic orbital telemetry rarity-trivia game built with zero external runtime dependencies.

Instead of rewarding the obvious answer, **APOGEE** challenges you to escape the crowd's gravity: common picks trap you in the **Gravity Well** (`100 LY`), cliché "clever" traps get intercepted as a **Decoy Signal** (`150 LY`), and razor-sharp deep cuts catapult you through **Low Orbit**, **Deep Space**, **Nebula**, and **Singularity** (`1,000 LY`) toward **The Apogee** (`7,000 LY`).

## What Makes APOGEE Better Than Classic Rarity Trivia

- **Flight Board Noir Solari Console (`DESIGN.md`):** Unified matte anodized graphite (`#161719` / `#1C1E22`) departure board partitioned by `1px` machined seams (`#2B2E35`), `Schibsted Grotesk` + tabular `Fira Code` split-flap tiles, aviation amber (`#F5B700`), runway emerald (`#10B981`), analog Co-Pilot gauge dial, and a 6-column Orbital Pack departure schedule.
- **5-Zone Living Cosmic Canvas (`js/ui/ocean-canvas.js`):** Real-time 60fps ascent from **Launch Pad** (`0–1,000 LY`) → **Low Orbit** (`1,000–2,500 LY`) → **Nebula Drift** (`2,500–4,000 LY`) → **Deep Void** (`4,000–6,000 LY`) → **The Apogee** (`6,000+ LY`) with tier starburst particle effects.
- **60 Curated Prompts & 2,185 Tiered Answers (`js/data/prompts-part1.js`, `prompts-part2.js`):** Across 8 categories with all 6 rarity tiers, witty custom `Decoy Signal` roasts, `Signal Scan` clues, and letter constraints.
- **Smart Fuzzy & Constraint Matcher (`js/engine/matcher.js`):** Diacritic normalization, article stripping, singular/plural matching, curated aliases, Levenshtein typo forgiveness (`Accepted as...`), and starting-letter validation.
- **Daily Launch + 7-Day Playable Archive + Orbital Packs:** Deterministic daily missions, 7-day missed-day archive, 6 themed packs, 3 countdown paces (`Blitz 15s`, `Standard 25s`, `Zen 45s`), optional **Signal Scan** lifelines, and a **Blind Flight** badge for scan-free runs.
- **Upgraded Reactor Rush Multiplayer (`js/ui/puffer-party.js`):**
  - **Visual 5-Stage Unstable Plasma Core SVG** with a fair `6.0s` minimum turn floor so overloads feel tense rather than arbitrary.
  - **Persistent Used-Answer Ticker** displaying every logged answer in the active prompt.
  - **Overheat / Cryo-Vent Mechanics:** `Gravity Well` & `Decoy Signal` overheat the fuse (`-1.5s`), while `Deep Space`, `Nebula`, and `Singularity` vent the reactor (`+2.0s` to `+5.0s` fuse relief + bonus Flux Points).
  - **Classic Survival or 3-Minute Timed Blitz** against 4 named AI bot personalities (*Cadet Nova*, *Orbit-7*, *Valkyrie*, *Mirage*) or local pass-and-play humans (2–6 players) with persistent Elo rating.
- **12 Custom SVG Cosmic Co-Pilots (`js/data/buddies.js`):** Unlockable orbital companions with live tier-specific mission-control dialogue.
- **Procedural Web Audio Soundscape (`js/engine/audio.js`):** Synthesized telemetry chirps, radar sweeps, cosmic harmonic tier chords, reactor hum/supernova FX, and optional space-pad ambience.

## How to Run

### Option 1: Direct Browser Launch
Open [`index.html`](index.html) directly in Chrome, Edge, or Firefox.

### Option 2: Local PowerShell Dev Server
Run the included zero-dependency HTTP server on Windows:

```powershell
powershell -ExecutionPolicy Bypass -File .\start-server.ps1
```

Then open `http://localhost:8765/` in your browser.

## Architecture

```text
├── PRODUCT.md                  # Durable product scope, capabilities, and constraints
├── DESIGN.md                   # Normative Flight Board Noir tokens & component spec
├── index.html                  # Unified Solari departure console, 6 views, modals
├── start-server.ps1            # Zero-dependency PowerShell HttpListener static server
├── css/styles.css              # Flight Board Noir 1px-seamed console design system
└── js/
    ├── data/
    │   ├── prompts-part1.js    # 30 prompts (Geography, Nature, Science, History)
    │   ├── prompts-part2.js    # 30 prompts (Pop Culture, Food, Sports, Arts)
    │   └── buddies.js          # 12 custom inline SVG Cosmic Co-Pilots + reactions
    ├── engine/
    │   ├── matcher.js          # Normalization, constraint checks, Levenshtein fuzzy matching
    │   ├── scoring.js          # 6 tiers, deterministic daily seeding, crowd distribution, Elo
    │   ├── storage.js          # localStorage persistence (apogee_v1), streaks, buddy unlocks
    │   └── audio.js            # Procedural Web Audio API telemetry & cosmic synth SFX
    └── ui/
        ├── icons.js            # 48 bespoke 1.5px-stroke geometric/observatory SVG icons
        ├── ocean-canvas.js     # 60fps 5-zone cosmic ascent HTML5 Canvas renderer
        ├── flight-stage.js     # Live spacecraft trajectory viewport & 7 rarity animations
        ├── puffer-party.js     # Reactor Rush (AI bots & pass-and-play arena)
        └── app.js              # Main controller, Flight Recorder, Scan the Sector, Archive
```
