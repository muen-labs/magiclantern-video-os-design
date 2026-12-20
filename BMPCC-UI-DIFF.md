# BMPCC → EOS M UI diff

Reference: Blackmagic Pocket Cinema Camera 6K Pro UI captures in
`references/bmpcc/` (notably `hud-shutter.jpg`, `hud-monitor.jpg`,
`dashboard-record.jpg`, `dashboard-monitor.jpg`).

## Principle difference

The BMPCC is **HUD first**: the image stays live in the background, the
exposure bar is always visible, and tapping a value opens a bottom tray. The
dashboard is a separate full-screen tile UI.

Our current LVGL branch is still **menu first**: a full-screen ML list in a tab
strip. The only visual change so far is a blue selection accent. Its touch
handler sends one-finger touches to ML's Q action for the already-selected row;
it cannot hit-test arbitrary tiles yet.

## Screen-by-screen

| Area | BMPCC 6K Pro | Current LVGL UI branch | Required on EOS M |
|---|---|---|---|
| Main/record screen | Persistent top bar: FPS, shutter angle, iris, ISO, WB/Tint, timecode, battery, settings icon | None — ML menu only opens after a key | New custom LVGL **Record page**, first opaque, then transparent over LiveView |
| Changing a value | Tap value; the value becomes blue; bottom tray shows large arrows and adjacent presets | Select row, then press SET; change with arrows/dial; no coordinate touch | Per-value touch hit boxes + a bottom picker/tray; D-pad fallback |
| Shutter | Large angle values, e.g. 270° / 172.8° | Raw shutter row/value | Show the angle derived from actual fps; picker uses valid EOS M shutter speeds/angles |
| FPS | Top-bar value | Movie/Expo rows; actual frame rate from ML | Small readout or part of Mode; only fps combinations that the chosen mode can really deliver |
| Iris | Top-bar f-number; tray with stop choices | Aperture row | Live `lens_info` value; picker sends the existing aperture action |
| ISO | Top-bar ISO; large tray values | ISO row | Live `raw_iso`/`raw2iso()` value; expose the actual EOS M range, not BMPCC's dual ISO |
| Resolution / codec | Big tiles: quality/bitrate, 6K…HD, frame rates | Many ML crop rows spread across Movie/Expo | **One “Mode” picker** containing only 3–4 tested stable presets (family, width, fps, aspect, bit depth). No free-form crop browser |
| Zebra | Monitor menu switch per output (LCD/HDMI/VF), plus HUD interaction | Overlay menu row/value; global ML zebra | On/off on Record page + details in Settings; map to actual ML zebra |
| False colour | Monitor menu switch, per output | Overlay menu row | On/off on Record page + Settings; actual ML false colour |
| Focus assist/peaking | Monitor → Focus Assist, with level | Focus/peaking rows | Settings tile for peaking (on/off/level where ML exposes it); optional quick toggle on Record page |
| Grid/guides/safe areas | Monitor menu switches | Existing ML rows | Keep in Settings/Monitor section; do not clutter the Record page |
| Dashboard IA | RECORD, MONITOR, AUDIO, SETUP, PRESETS, LUTS | Audio, Expo, Overlay, Movie, Shoot, Focus, Display, Prefs, Modules, Debug, Help, … | Video OS pages: RECORD, MONITOR, AUDIO, MEDIA, SETUP. Hide modules/debug/exotic menus from the main surface |
| Standard Settings | Large labelled tiles, toggles, segmented choices, blue underlined selection | Compact text rows, green status marks, tiny values | Tiles/segmented groups while keeping the ML model behind them; keep a few technical values in row form if needed |
| Output target | LCD/HDMI/VF tabs | All ML rows, mostly one setting set | EOS M only has LCD + HDMI (no EVF). Do not copy the VF page |
| Extras | BRAW/ProRes, 3D LUT, dual native ISO, slate, presets, media recording | ML equivalents and many debug features | Omit: no LUT playback, BRAW, dual native ISO or CFast. No fake tiles for unsupported features |

## What is feasible without changing the recorder

- Live values: shutter, aperture, ISO, fps/resolution already exist as ML
  properties; a custom LVGL Record page can read and display them.
- Set actions: ML menu callbacks / existing property setters already provide
  them; the new layout should call the same operations instead of writing a
  new backend.
- Zebra, false colour and peaking: use ML's existing tools; do not rebuild
  their rendering.
- Stable modes: curate a small whitelist from FilmGate's tested crop presets
  (GPL-2.0). The picker sets the preset's fps/aspect/bit-depth through existing
  ML paths.

## The two hard gaps

1. **Direct touch.** The LVGL renderer currently has no pointer indev; EOS M
   touch events only become Q/Trash actions at the ML menu layer. We need an
   x/y mapping/hit-test layer. Known early EOS M touch coordinates exist in ML
   history, but this branch does not use them, and QEMU cannot validate touch.
   D-pad navigation remains the fallback.
2. **Persistent transparent Record page.** LVGL's transparent mode currently
   draws a single selected row card with LiveView behind it. A full bar with
   several touch widgets requires a new custom renderer state. Build the page
   opaque first; promote it to transparent LiveView only after QEMU and a
   physical-camera check.

## Recommended interpretation

Make **RECORD** the main tap-first page, with shutter angle, iris, ISO, Mode
(resolution/fps/bit depth), zebra and false colour. Tap any field to open a
large picker; the picker writes through ML. Make **SETTINGS** the home for
zebra, false colour, peaking and their levels, plus the deeper setup.

The EOS M mode picker is intentionally *smaller* than the BMPCC's
codec/resolution grid: stable ML presets only.
