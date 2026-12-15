---
name: "APOGEE — Flight Board Noir"
description: "Mechanical Solari split-flap orbital departure console and precision aerospace telemetry system."
colors:
  aviation-amber: "#F5B700"
  aviation-amber-bright: "#FFC61A"
  runway-emerald: "#10B981"
  telemetry-vermilion: "#E6482E"
  telemetry-vermilion-bright: "#F0583F"
  ion-sky: "#38BDF8"
  nebula-violet: "#A882D6"
  decoy-copper: "#D97742"
  void-obsidian: "#111214"
  recessed-well: "#0E0F11"
  flap-well: "#0D0E10"
  track-trench: "#090A0C"
  flap-strip: "#121316"
  anodized-graphite: "#161719"
  schedule-header-slate: "#141619"
  subchamber-slate: "#181A1E"
  brushed-titanium: "#1C1E22"
  titanium-row-hover: "#1F2329"
  machined-slate: "#22252B"
  machined-slate-hover: "#2A2E36"
  reactor-bay-tint: "#1B1A15"
  machined-seam: "#2B2E35"
  machined-seam-strong: "#3C404A"
  signal-white: "#FAFAFA"
  titanium-secondary: "#A6ABB6"
  titanium-muted: "#8E95A3"
typography:
  display:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "clamp(1.85rem, 3.1vw, 2.45rem)"
    fontWeight: 800
    lineHeight: 1.06
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 2.6vw, 2.15rem)"
    fontWeight: 700
    lineHeight: 1.22
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "1.45rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "normal"
  label:
    fontFamily: "Fira Code, ui-monospace, monospace"
    fontSize: "0.68rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.09em"
    fontFeature: "tnum"
rounded:
  xs: "2px"
  sm: "3px"
  md: "4px"
  lg: "4px"
  full: "50%"
spacing:
  xs: "6px"
  sm: "10px"
  md: "14px"
  lg: "18px"
  xl: "24px"
components:
  button-amber:
    backgroundColor: "{colors.aviation-amber}"
    textColor: "{colors.void-obsidian}"
    rounded: "{rounded.sm}"
    padding: "9px 18px"
  button-amber-hover:
    backgroundColor: "{colors.aviation-amber-bright}"
    textColor: "{colors.void-obsidian}"
  button-amber-lg:
    backgroundColor: "{colors.aviation-amber}"
    textColor: "{colors.void-obsidian}"
    rounded: "{rounded.sm}"
    padding: "11px 20px"
  button-secondary:
    backgroundColor: "{colors.machined-slate}"
    textColor: "{colors.signal-white}"
    rounded: "{rounded.sm}"
    padding: "9px 18px"
  button-secondary-hover:
    backgroundColor: "{colors.machined-slate-hover}"
    textColor: "{colors.signal-white}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.titanium-secondary}"
    rounded: "{rounded.sm}"
    padding: "9px 18px"
  button-ghost-hover:
    backgroundColor: "{colors.machined-slate}"
    textColor: "{colors.signal-white}"
  button-danger:
    backgroundColor: "{colors.telemetry-vermilion}"
    textColor: "{colors.signal-white}"
    rounded: "{rounded.sm}"
    padding: "9px 18px"
  button-danger-hover:
    backgroundColor: "{colors.telemetry-vermilion-bright}"
    textColor: "{colors.signal-white}"
  button-sonar:
    backgroundColor: "{colors.recessed-well}"
    textColor: "{colors.ion-sky}"
    rounded: "{rounded.sm}"
    padding: "7px 14px"
  nav-rocker-tab:
    backgroundColor: "transparent"
    textColor: "{colors.titanium-secondary}"
    padding: "8px 14px"
  nav-rocker-tab-hover:
    backgroundColor: "{colors.brushed-titanium}"
    textColor: "{colors.signal-white}"
  nav-rocker-tab-active:
    backgroundColor: "{colors.machined-slate}"
    textColor: "{colors.signal-white}"
  split-flap-tile:
    backgroundColor: "{colors.flap-well}"
    textColor: "{colors.signal-white}"
    rounded: "{rounded.xs}"
    padding: "0 5px"
    height: "36px"
  split-flap-tile-emerald:
    backgroundColor: "{colors.flap-well}"
    textColor: "{colors.runway-emerald}"
  split-flap-tile-amber:
    backgroundColor: "{colors.flap-well}"
    textColor: "{colors.aviation-amber}"
  console-panel:
    backgroundColor: "{colors.brushed-titanium}"
    textColor: "{colors.signal-white}"
    rounded: "{rounded.md}"
    padding: "22px"
  schedule-row:
    backgroundColor: "{colors.brushed-titanium}"
    textColor: "{colors.signal-white}"
    padding: "8px 24px"
  schedule-row-hover:
    backgroundColor: "{colors.titanium-row-hover}"
    textColor: "{colors.aviation-amber}"
  transmission-input:
    backgroundColor: "{colors.recessed-well}"
    textColor: "{colors.signal-white}"
    rounded: "{rounded.sm}"
    padding: "6px 6px 6px 18px"
  modal-dialog:
    backgroundColor: "{colors.brushed-titanium}"
    textColor: "{colors.signal-white}"
    rounded: "{rounded.md}"
    padding: "24px"
  toast-card:
    backgroundColor: "{colors.brushed-titanium}"
    textColor: "{colors.signal-white}"
    rounded: "{rounded.sm}"
    padding: "12px 16px"
---

# Design System: APOGEE — Flight Board Noir

## Overview

**Creative North Star: "The Solari Orbital Departure Console"**

APOGEE rejects floating dark-mode bento dashboards in favor of a single, unified mechanical Solari split-flap orbital departure board inspired by Braun industrial hardware and Swiss aerospace telemetry. Every surface is machined from matte anodized graphite (`#161719`) and brushed titanium (`#1C1E22`), partitioned edge-to-edge by `1px` structural seams (`#2B2E35`) rather than drop shadows or frosted glass blurs. Recessed instrument wells (`#0E0F11` and `#0D0E10`) sink directly into the chassis to house split-flap character tiles, vernier altitude tracks, circular chronometers, and `TX ›` transmission channels.

Information density is disciplined for live 15–45 second countdowns and instant first-viewport legibility: players immediately read the top bezel instruments, the full-width `0–7K LY` orbital trajectory strip, the two-chamber daily departure module, and the tabular Orbital Packs + Reactor Rush dispatch board below. Visual restraint keeps the console quiet at rest so aviation amber (`#F5B700`), runway emerald (`#10B981`), and the six rarity-tier signals command immediate attention whenever a transmission locks in or a plasma core approaches breach.

Confirmed visual rejections include floating icon-heading-text card grids, decorative eyebrow kickers or `01–06` section badges above headings, `feTurbulence` grain overlays, gradient typography, translucent glass cards combining `1px` borders with wide blur shadows, and operating-system emojis.

**Key Characteristics:**
- Edge-to-edge full-bleed hardware console shell divided by `1px` machined seams (`#2B2E35`) and reinforced perimeter seams (`#3C404A`).
- Zero drop shadows or backdrop blurs; depth is communicated strictly through stepped dark neutral recesses and hairline boundaries.
- Dual-voice typography pairing geometric `Schibsted Grotesk` display/UI headings with tabular `Fira Code` split-flap tiles and telemetry readouts.
- Crisp `2px–4px` chamfered corner geometry for panels, keys, and tiles, paired exclusively with true circles (`50%`) for analog dials, gauges, and the gyroscopic reactor core.
- Bespoke `1.5px`-stroke square-cap miter-join geometric SVG iconography on a `24x24` grid across all navigation, category, pack, and rarity tier badges.

## Colors

A matte charcoal-and-titanium hardware foundation calibrated for `>= 4.5:1` legibility, punctuated by aviation amber controls, runway emerald readiness indicators, and a semantic six-tier rarity spectrum.

### Primary
- **Aviation Amber** (`#F5B700`): Primary action keys (`LAUNCH DAILY MISSION`, `TRANSMIT`, `ENTER REACTOR BAY`), active pace chronometer fills, `:focus-visible` `2px` outlines, active `TX ›` input carets and prompt prefixes, active mission progress segments, vernier trajectory fill, Co-Pilot dial rings, and the highest rarity tier (`Singularity`).
- **Bright Aviation Amber** (`#FFC61A`): Hover state fill and border for primary amber action keys, preserving high-contrast `#111214` ink legibility.

### Secondary
- **Runway Emerald** (`#10B981`): Operational readiness indicators, including the `READY` Solari split-flap tiles, `Ready for Launch` status pills, `ON TIME` departure row LEDs, completed mission progress segments, Reactor Rush Stage 1 (`NOMINAL`) core state, and rarity cooling (`VENT` / `CRYO VENT` / `STABILIZE`) telemetry flashes.

### Tertiary
- **Telemetry Vermilion** (`#E6482E`): Danger actions (`Reset Data`), Low Orbit (`tier-schooler`) badges and maneuvers (`STAGE BURN`), active constraint alert pills, critical countdown danger rings, Reactor Rush Stage 5 (`CRITICAL!`) overload banners, and lost stability hearts. Hovering danger keys shifts to `#F0583F`.
- **Ion Sky** (`#38BDF8`): Deep Space (`tier-rare`) badges and `ION SLIPSTREAM` maneuvers, `Signal Scan` button stroke/count badges and revealed clue callouts, Reactor Rush Elo rating pills, and Stage 2 (`WARMING`) core telemetry.
- **Nebula Violet** (`#A882D6`): Nebula (`tier-deep-cut`) rarity badges, `PHASE-FOLD WARP` maneuvers, Nebula Drift (`2,500–4,000 LY`) orbital zone accents, and active mission sector category badges.
- **Decoy Copper** (`#D97742`): Decoy Signal (`tier-too-clever`) trap badges, `DECOY INTERCEPTED` scanline reveals and roast banners, warning chronometer ring states, bot ticker pills in Reactor Rush, and Stage 4 (`VOLATILE`) containment pressure.

### Neutral
- **Void Obsidian** (`#111214`): Deepest canvas backdrop beneath the console shell and dark ink on amber buttons, active pace pills, and active sector tabs.
- **Recessed Well** (`#0E0F11`): Recessed instrument bays, panoramic flight canvas backdrop, `TX ›` transmission input channel, HUD streak/Elo pills, Reactor Rush fighter/roster rows, and delta readout boxes.
- **Split-Flap Well** (`#0D0E10`) & **Vernier Trench** (`#090A0C`): Deepest hardware cavities reserved for individual Solari split-flap tiles (`#0D0E10`) and the horizontal vernier trajectory slot (`#090A0C`).
- **Flap Strip Slate** (`#121316`): Recessed background band for the integrated horizontal vernier trajectory strip (`#depth-rail`).
- **Anodized Graphite** (`#161719`): Main console shell (`app-shell`), sticky top bezel header (`app-header`), Orbital Packs schedule wrapper, and Reactor Rush ticker wrapper.
- **Schedule Header Slate** (`#141619`) & **Sub-Chamber Slate** (`#181A1E`): Subtle tonal differentiation for the uppercase schedule column header strip (`#141619`) and the right-hand Co-Pilot & reset clock chamber (`#181A1E`).
- **Brushed Titanium** (`#1C1E22`): Standard console panels, the left Daily Mission chamber, Orbital Pack departure rows, Co-Pilot cards, KPI cells, modal dialogs, and toasts.
- **Titanium Row Hover** (`#1F2329`): Hover background across interactive Orbital Pack departure rows.
- **Machined Slate** (`#22252B`) & **Machined Slate Hover** (`#2A2E36`): Active segmented rocker navigation tab, secondary mechanical keys, and their hover surface (`#2A2E36`).
- **Reactor Bay Tint** (`#1B1A15`): Warm-tinted titanium strip beneath the full-width Reactor Rush dispatch row, capped by a `1px` amber top border.
- **Machined Seam** (`#2B2E35`) & **Reinforced Seam** (`#3C404A`): `1px` structural hairline dividers (`#2B2E35`) and reinforced outer borders for recessed hardware frames, rocker switches, and secondary controls (`#3C404A`).
- **Signal White** (`#FAFAFA`): Primary display headlines, body titles, active controls, split-flap glyph ink, and input text.
- **Titanium Secondary** (`#A6ABB6`): Supporting descriptions, inactive nav labels, unit suffixes, and `Gravity Well` (`tier-plankton`) badges.
- **Titanium Muted** (`#8E95A3`): Uppercase micro-labels, column headers, scale markers, input placeholders, and `Grounded` (`tier-miss`) UI badges.

### Named Rules
**The Signal Rarity Rule.** Aviation amber (`#F5B700`) and runway emerald (`#10B981`) carry primary command and readiness authority across the chassis; never flood large panel backgrounds with accent fills—reserve full-saturation amber for primary keys, active gauges, and peak `Singularity` milestones.
**The Tier-Locked Spectrum Rule.** Each of the six scoring tiers plus miss maps deterministically to one fixed signal color across badges, trajectory milestones, reveal borders, and progress dots (`#8E95A3` Grounded, `#A6ABB6` Gravity Well, `#D97742` Decoy Signal, `#E6482E` Low Orbit, `#38BDF8` Deep Space, `#A882D6` Nebula, `#F5B700` Singularity); never reassign tier colors arbitrarily.
**The Contrast-First Scrim Rule.** All translucent pill backgrounds (`11%–16%` opacity of the semantic hue) pair with lightened or high-luminance foreground text (`#FAFAFA`, `#F5B700`, `#10B981`, `#C7ADEC`, `#F0A77D`, `#5EEAD4`, `#F59282`) so micro-badges remain legible against `#0E0F11` and `#1C1E22`.

## Typography

**Display Font:** Schibsted Grotesk (with system-ui, sans-serif)
**Body Font:** Schibsted Grotesk (with system-ui, sans-serif)
**Label/Mono Font:** Fira Code (with ui-monospace, monospace)

**Character:** Tight-tracked geometric grotesk authority (`Schibsted Grotesk` at weights `500–800`) establishes clear command headlines and prompt readability under time pressure, while `Fira Code` (`400–700` with `tabular-nums`) renders every countdown, distance, split-flap glyph, and column header with zero horizontal jitter.

### Hierarchy
- **Display** (`800`, `clamp(1.85rem, 3.1vw, 2.45rem)`, `1.06` line-height, `-0.025em` tracking): Primary Launchpad hero headline (`Escape the Crowd's Gravity.`).
- **Headline** (`700`, `clamp(1.5rem, 2.6vw, 2.15rem)`, `1.22` line-height, `-0.02em` tracking): Active mission prompt question text and Flight Recorder reveal answer (`1.85rem`, `1.1` line-height).
- **Title** (`700`, `1.45rem`, `1.15` line-height, `-0.02em` tracking): Section titles (`Orbital Packs`, `Flight Recorder`, `Cosmic Co-Pilots`), modal titles (`1.4rem`), and Reactor Rush mode titles (`1.2rem`).
- **Body** (`500`, `1rem` base / `0.88rem–0.92rem` secondary prose, `1.45–1.5` line-height, `normal` tracking): Subtitles capped at `62ch–72ch`, Co-Pilot quotes, clue text, and briefing instructions.
- **Label** (`600–700`, `0.62rem–0.78rem`, `1.2` line-height, `0.06em–0.14em` tracking, uppercase): Schedule headers (`0.66rem`, `0.12em`), vernier labels (`0.66rem`, `0.14em`), Solari bay labels (`0.64rem`, `0.12em`), KPI labels (`0.65rem`, `0.12em`), and hardware telemetry pills (`0.68rem`, `0.09em`).
- **Instrument Readouts** (`700`, `Fira Code`, `tabular-nums`): Solari split-flap tiles (`1.08rem` standard / `0.86rem` header depth / `0.78rem` reactor badge), `TX ›` transmission input (`1.25rem` desktop / `1.05rem` mobile), KPI values (`1.65rem`), preview countdown (`2.8rem`), and Flight Recorder peak altitude (`clamp(2.4rem, 4.8vw, 3.4rem)`).

### Named Rules
**The Tabular Instrument Rule.** Every numeric counter, altitude (`LY`), countdown, rating, and split-flap character must use `Fira Code` with `font-variant-numeric: tabular-nums` so ticking timers and flipping tiles never shift adjacent columns.
**The No-Kicker Rule.** Never stack decorative category kickers or numbered badges above display or section headings; place operational metadata inline in a shared top control row or tabular column.

## Layout

APOGEE renders as a full-bleed horizontal console (`width: 100%`, `max-width: none`, `min-height: 100vh`) anchored directly over a fixed `60fps` star-chart & astrolabe backdrop canvas (`z-index: 0` canvas, `z-index: 10` console shell, `z-index: 25` sticky header, `z-index: 60` modal scrim, `z-index: 80` toasts).

- **Top Bezel Header:** Sticky full-width strip (`padding: 8px 24px`) aligning brand mark + amber LED left, segmented mechanical rocker navigation center, and streak/split-flap altitude/utility buttons right.
- **Integrated Vernier Trajectory Strip:** Full-width recessed strip (`padding: 8px 24px 22px`) displaying `ORBITAL VECTOR // <Zone> // <Depth> LY` above a calibrated `36px`-tall tick track spanning `0` to `7K LY`. Automatically hides whenever the Active Mission view activates its `176px`-tall panoramic trajectory viewport.
- **Launchpad First Viewport:** Two-chamber split module (`grid-template-columns: 1.32fr 1fr` at `>= 960px`, single-column below) separated by a `1px` vertical seam (`padding: 12px 24px` per chamber), stacked flush above the `Orbital Packs` header bar (`padding: 10px 24px`), 6-column tabular departure schedule (`110px 92px 1.6fr 120px 110px 96px`, row `padding: 8px 24px`), and full-width Reactor Rush dispatch band (`padding: 10px 24px`).
- **Secondary Views:** Active Mission, Flight Recorder, Reactor Rush, Cosmic Co-Pilots (`repeat(auto-fill, minmax(250px, 1fr))` with `12px` gap), and Telemetry (`padding: 20px 24px 28px`, `gap: 18px`). Telemetry KPIs form a flush `3`-column (`>= 900px`) seamed grid (`gap: 0`, shared `1px` borders).
- **Responsive Mobile (`<= 768px`):** Header rocker nav drops to `order: 3` at `100%` width with `44px` minimum touch targets on nav tabs, pace pills, buttons, and icon buttons; schedule columns collapse into a 3-row compact card layout (hiding `.schedule-head`); panoramic trajectory viewport compresses from `176px` to `136px`; Reactor Rush combatants stack above/around a `64px` containment core; secondary view padding tightens to `14px 14px 24px`.

## Elevation & Depth

**Zero drop shadows (`box-shadow: none`).** Flight Board Noir establishes depth exclusively through **machined tonal stepping** and **`1px` structural seams** rather than ambient shadows or elevation blurs.

1. **Deepest Recess (`#090A0C` / `#0D0E10` / `#0E0F11`):** Cutouts and cavities—the vernier slot, split-flap character cells, `TX ›` transmission bar, panoramic trajectory viewport, and telemetry readout boxes—sit below the chassis plane and are framed by `1px` seams (`#2B2E35` or `#3C404A`).
2. **Console Chassis (`#161719` / `#141619` / `#181A1E`):** The primary anodized structural frame, sticky header bezel, and table header strip sit flush at datum level.
3. **Brushed Panel Plane (`#1C1E22`):** Active content chambers, departure rows, cards, and modals step slightly lighter while remaining locked inside `1px` borders.
4. **Raised Key / Active Tab (`#22252B` / `#2A2E36`):** Tactile secondary keys and depressed rocker tabs rise one tonal notch without casting shadows.
5. **Modal Overlay Plane (`rgba(10, 11, 13, 0.88)`):** Dialogs (`max-width: 560px`, `border: 1px solid #3C404A`) rest on a high-opacity dark scrim with zero `backdrop-filter` blur.

### Named Rules
**The Recessed-Over-Shadow Rule.** Never add `box-shadow` or `backdrop-filter` to cards, buttons, modals, or inputs; sink interactive fields into `#0E0F11` and raise active controls to `#22252B` or `#F5B700`.
**The 1px Machined Seam Rule.** Separate adjacent console chambers, table rows, and KPI cells using shared `1px` `#2B2E35` borders (`gap: 0`) rather than floating gaps with rounded cards whenever displaying structured telemetry.

## Shapes

APOGEE uses a disciplined **machined hardware geometry** built on micro-chamfered rectangles, flush `0px` structural bands, and circular analog instruments:

- **Flush Structural (`0px`):** Full-bleed console shell, segmented rocker tab interiors, departure schedule rows, Reactor Rush dispatch bar, and flush KPI readout cells.
- **Micro-Hardware (`2px`):** Individual Solari split-flap character tiles, hardware pills, rarity tier badges, status LEDs (`1px–2px`), progress bar tracks/fills, and active transmission submit buttons nested inside the `TX ›` channel.
- **Control & Sub-Container (`3px`):** Action buttons, segmented rocker outer frames, pace switchers, `TX ›` input housings, delta boxes, Co-Pilot cards, setting rows, mechanical toggles, and toast notifications.
- **Outer Panel & Dialog (`4px`):** Standalone console panels, Active Mission stage cards, panoramic trajectory viewport frame, and modal dialogs.
- **True Circular Instruments (`50%`):** Strictly reserved for radial instrumentation—the `70px` Co-Pilot degree-ticked bezel (`repeating-conic-gradient` every `15deg`), `50px`/`52px`/`40px` Co-Pilot portrait rings, `60px` circular chronometer gauge (`stroke-linecap: butt`), `24px` vernier rail craft marker, `5px` active nav indicator dot, and the `112px` (`160x160` SVG) gyroscopic plasma containment instrument.
- **Iconography:** All 48 system icons share a strict `24x24` `viewBox`, `fill="none"`, `stroke="currentColor"`, `stroke-width="1.5"` (`1.8` on primary launch/next arrows), `stroke-linecap="square"`, and `stroke-linejoin="miter"`.

## Components

### Buttons
Tactile mechanical keys (`Schibsted Grotesk` `700`, `0.86rem`, `0.02em` tracking, `3px` radius) that depress physically (`translateY(1px)`) on `:active` and dim to `0.42` opacity when `:disabled`.
- **Shape:** Chamfered `3px` corners (`2px` when nested inside a `TX ›` input bar).
- **Primary (Amber Launch Key):** `#F5B700` fill and border with `#111214` ink; `9px 18px` default padding, `11px 20px` large variant (`0.88rem`). Shifts to `#FFC61A` on hover.
- **Hover / Focus:** `130ms cubic-bezier(0.22, 1, 0.36, 1)` transitions; keyboard focus applies a crisp `2px solid #F5B700` ring with `2px` offset.
- **Secondary / Ghost / Danger / Sonar:** Secondary keys use `#22252B` fill with `#3C404A` seam (hover shifts border to `#F5B700` and fill to `#2A2E36`). Ghost keys use transparent fill with `#3C404A` seam and `#A6ABB6` text. Danger keys use `#E6482E` fill (`#F0583F` hover). Signal Scan (`Sonar`) buttons sit in `#0E0F11` with `rgba(56, 189, 248, 0.42)` border and an embedded `#38BDF8` square counter chip (`20px`, `2px` radius).

### Chips & Telemetry Badges
Monospaced uppercase status stamps (`Fira Code`, `0.66rem–0.7rem`, `2px` radius) that surface system state without visual clutter.
- **Style:** Hardware telemetry pills (`3px 9px` padding) and rarity tier badges (`4px 10px` padding, `1px solid currentColor`) render over low-opacity semantic tints (`11%–16%`).
- **State:** Schedule status tags (`ON TIME`, `BOARDING`, `STANDBY`) embed a `6px` square status LED (`1px` radius) inside a `#0E0F11` housing (`#3C404A` border). Reactor Rush used-answer ticker chips use `rgba(56, 189, 248, 0.12)` for human transmissions and `rgba(217, 119, 66, 0.13)` for AI bots.

### Cards / Containers
Flush or `1px`-seamed titanium chambers engineered to hold grouped telemetry without floating drop shadows.
- **Corner Style:** `0px` for attached console chambers and tabular rows; `4px` (`22px` padding) for standalone panels and modals; `3px` (`12px–18px` padding) for nested sub-cards.
- **Background:** `#1C1E22` primary panels (`#181A1E` for the Co-Pilot/clock chamber; `#1B1A15` for the Reactor Rush dispatch band; `#0E0F11` for nested archive, roster, and fighter cells).
- **Shadow Strategy:** None (`box-shadow: none`).
- **Border:** `1px solid #2B2E35` structural seams, upgrading to `#3C404A` on modals/viewports and `#F5B700` on equipped Co-Pilot cards, active Reactor Rush turns, and winning podium rows.
- **Internal Padding:** `24px` horizontal gutter on main console bands; `22px` on standalone panels; `14px 18px` on flush KPI cells.

### Inputs / Fields
Recessed hardware channels designed for high-speed typing under countdown pressure.
- **Style:** Single-row `#0E0F11` recessed bay (`3px` radius, `1px solid #3C404A`, `6px 6px 6px 18px` padding) prefixed by a fixed amber `TX ›` prompt (`0.78rem` bold mono) and paired inline with an embedded `TRANSMIT` amber key (`2px` radius). Input text renders in `1.25rem` (`1.2rem` in Reactor Rush) `Fira Code` with `#FAFAFA` ink and `#F5B700` caret.
- **Focus:** Outer channel border snaps to `#F5B700` on `:focus-within` while suppressing internal input outlines.
- **Error / Disabled:** Invalid or constraint-failing submissions trigger a `340ms` horizontal `inputShake` (`±6px`) and vermilion (`#E6482E` / `#F59282`) inline feedback; disabled inputs dim to `50%` opacity. Settings checkboxes render as `44x24px` rectangular mechanical rocker toggles (`#1C1E22` track, `#FAFAFA` `18x18px` thumb that shifts `20px` onto `#F5B700` when checked).

### Navigation
Machined bezel selectors and segmented rockers with unambiguous active-state markers.
- **Style & States:** The top bezel (`#161719`, `8px 24px`) houses the `APOGEE` wordmark (`1.12rem`, `800`, `0.14em` tracking) beside a `12px` amber status LED, a flush segmented rocker nav (`#0E0F11` housing, `1px solid #3C404A`, `3px` outer radius, `1px solid #2B2E35` cell dividers, `8px 14px` per tab; active tab shifts to `#22252B`, `700` weight, and appends a `5px` amber LED dot), and the HUD telemetry cluster. Chronometer pace pills (`15S Blitz`, `25S Standard`, `45S Zen`) and Flight Recorder sector tabs flip to solid `#F5B700` fill with `#111214` ink when active.
- **Mobile Treatment:** Below `768px`, the segmented rocker wraps cleanly onto its own full-width row at `44px` minimum height with centered icons and labels.

### Split-Flap & Telemetry Instruments
Signature mechanical and canvas instruments unique to APOGEE:
- **Solari Split-Flap Tiles:** Individual `#0D0E10` character cells (`26x36px` standard, `20x26px` header altitude counter, `20x24px` engaged badge, `1px solid #2A2D34`, `2px` radius) bisected by a `1px` `rgba(0, 0, 0, 0.55)` horizontal split hinge across the vertical midpoint. Displays `#10B981` for `READY` / `ENGAGED`, `#F5B700` for `DONE`, and `#FAFAFA` for live `HH:MM:SS` countdowns and `0000 LY` altitude counters.
- **Horizontal Vernier Trajectory Strip:** Full-width `#121316` band containing a `36px`-tall `#0E0F11` ruler with `18px`-spaced degree ticks (`rgba(250, 250, 250, 0.14)`), a `#090A0C` recessed progress bar (`#F5B700` fill transitioning over `480ms`), milestone ticks (`0`, `1K`, `2.5K`, `4K`, `6K`, `7K LY`), and a `24px` circular Co-Pilot craft badge tracking peak altitude.
- **Panoramic Trajectory Viewport & 7 Rarity Maneuvers:** `176px`-tall (`136px` mobile) `#0E0F11` HTML5 canvas bay displaying a calibrated hairline grid (`rgba(250, 250, 250, 0.045)`), top/bottom degree strips, an orbital vector curve (`9%` to `91%` width), milestone nodes, and 7 per-tier flight maneuvers synchronized with reveal card animations (`ENGINE STALL`, `GRAVITY DRAG`, `DECOY INTERCEPTED` glitch scan sweep, `STAGE BURN`, `ION SLIPSTREAM` diagonal sheen, `PHASE-FOLD WARP`, `SINGULARITY JUMP`).
- **Circular Chronometer Gauge:** `60x60px` SVG ring (`r=42`, `4.5px` flat `butt` stroke) sweeping clockwise from `12` o'clock in `#F5B700`, shifting to `#D97742` warning and pulsing (`timerDangerPulse` `650ms`) in `#E6482E` danger.
- **Gyroscopic Plasma Containment Instrument:** `160x160` SVG reactor core (`108px` desktop, `62px` mobile) featuring `36` perimeter degree ticks, `4` cardinal reticle pylons, counter-rotating amber (`#F5B700`) and titanium (`#FAFAFA`) gimbal rings, and a 5-stage pressure fuse (`NOMINAL #10B981`, `WARMING #38BDF8`, `STRAINED #F5B700`, `VOLATILE #D97742`, `CRITICAL! #E6482E`) paired with a `5`-pip fuse bar.

## Do's and Don'ts

### Do:
- **Do** separate panels, chambers, and table rows with `1px` machined seams (`#2B2E35` / `#3C404A`) and stepped dark recesses (`#090A0C`, `#0D0E10`, `#0E0F11`, `#161719`, `#1C1E22`, `#22252B`).
- **Do** restrict primary solid `#F5B700` fills to high-priority launch/transmit keys, active pace/tab selectors, focus rings, and `Singularity` highlights.
- **Do** format all live timers, altitude values (`LY`), scores, column headers, and split-flap glyphs in `Fira Code` with `tabular-nums`.
- **Do** render every UI icon using the `24x24` `1.5px`-stroke square-cap miter-join SVG system.
- **Do** clamp animations and transitions to `0.01ms` and hide reveal sweep overlays when `prefers-reduced-motion: reduce` or the in-app Reduced Motion toggle is active.

### Don't:
- **Don't** apply `box-shadow`, `backdrop-filter: blur()`, or wide floating card margins to console panels, modals, or inputs.
- **Don't** introduce operating-system emojis, decorative `01–06` numbering badges, eyebrow kickers above headings, or gradient text treatments.
- **Don't** mix large rounded pill corners (`12px–999px`) onto rectangular hardware controls; keep rectangular radii strictly within `2px–4px` and reserve `50%` exclusively for analog dials, gauges, and avatar housings.
- **Don't** alter the deterministic 6-tier + miss rarity color mapping (`#8E95A3`, `#A6ABB6`, `#D97742`, `#E6482E`, `#38BDF8`, `#A882D6`, `#F5B700`) across badges, trajectory nodes, or reveal animations.
