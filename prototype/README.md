# EOS M Video OS — BMPCC-style record page (Prototype 03)

An interactive React study of a video-first record page for the Canon EOS M.
It runs at the camera's real **720 × 480** design resolution and is scaled up for
review.

> **New default — VIDEO MENU.** The app now opens on the full video-only
> ML menu in the Canon regular-MENU layout: seven tabs, numbered pages, flat
> label/value rows, one orange accordion for choices, and direct switches for
> toggles. Stills-only ML features are left outside this menu. Use **MODE** for
> the earlier **MENU STUDY**, **CANON HUD**, **CAMERA 1:1** reconstruction or
> original **CONCEPT** view.

![Full video-only Canon-style menu](screenshots/v9-01-video-menu-record-format.png)

## Video-only Canon menu (default)

`src/components/CanonVideoMenu.tsx` is the complete video-only menu map:
seven icon tabs and 15 pages; 79 rows are shown by default, with child tuning
rows appearing while their overlay is ON and 3 card-benchmark actions while
Benchmarks is ON. The RAW screen was simplified on top of
ML's source rows; see the bullets below. See **[VIDEO-MENU.md](VIDEO-MENU.md)** for the full source-to-tab
mapping, inclusion/exclusion rules and the remaining gaps.

- **Exposure** — WB, ISO, shutter, Shutter fine-tuning, aperture, Expo
  Lock/Presets, movie Auto ISO limits, A-ISO smoothness, Expo Override,
  Gradual Exposure, HDR video.
- **Look** — Picture Style, Vignetting, Black level.
- **Recording / Media Setup** — 5 pages. **RAW VIDEO** is now one decision:
  RAW video ON/OFF, Frame rate **24p / 25p / 30p**, fixed **Open gate 3:2 ·
  1832×1222 ·14-bit lossless**. **ADVANCED RAW** keeps ML's legacy Sensor
  Mode, Resolution, Aspect ratio and Data format overrides. Then Aux, MLV
  Advanced and Movie Tools.
- **Audio** — mlv_snd sound enable, sample rate, audio delay.
- **Screen** (the monitor-icon tab, formerly Monitoring) — 3 pages.
  **CROPMARKS** page1 mirrors stock ML: a **Cropmarks** master toggle,
  five **Marker** choices: Academy, Cinemascope, Square, Vertical and Widescreen,
  **Show in photo mode** and **Show in PLAY mode**.
  The menu shows only the friendly names with their ratios in gray, no
  `.bmp` extension. The child rows appear while Cropmarks is ON.
  **OVERLAYS** page2 groups each tuneable overlay’s children directly under
  its master toggle with the same left label edge as top-level rows:
  Zebras → overexposure/underexposure/colour space/
  when-recording, Focus peaking → Peaking threshold. **SCOPES** page3 does
  the same for Histogram → Histogram type and Waveform → Waveform size.
  Child rows appear only while their parent toggle is ON. The accepted
  **CAMERA 1:1 / MlNativeHud** now has an `ML OVERLAY → VECTORSCOPE` preview
  toggle. It places the Premiere-style reference at the native overlay's
  256×256 position (left 32 / top 64): white circle, skin-tone axis, hexagon
  linking the inner targets, white R/M/B/C/G/Y labels, white centre reticle,
  and two tilted hollow color boxes per hue (larger outer, smaller inner).
  No opaque backing and no `VEC` label.
- **Media & Playback** — Playback action, SD Frequency, Access Mode, and an
  opt-in Benchmarks toggle. Turning it ON adds ML's Card Benchmarks actions:
  Quick R/W benchmark (1 min), Buffer R/W benchmark (5 min), and Buffer write
  benchmark (inf). CF+SD is omitted because the 70D has one card slot.
- **My Menu** — the star tab. Nine video-relevant starred shortcuts, mirroring the
  user's saved `MENUS.CFG`: RAW video, Resolution, Aspect ratio, Data format,
  REC key, REC/STBY notify, Shutter fine-tuning, Global Draw, SD Frequency.
  Editing one here edits the source setting — it is the same live value.
  The RAW shortcuts target the Advanced RAW page; the simple RAW page remains
  four rows (RAW video, Frame rate, Frame, Quality).

Click an icon tab to switch topic and a page number to switch that topic's page.
Use the D-pad keys: ↑/↓ moves the cursor, Enter opens/applies, Esc backs out,
and ←/→ changes page. The option background and green indicator follow the
same D-pad cursor; mouse hover uses that same state. Toggle rows flip
immediately — no Q press. `1:1 CROP` and `1×3 ANAMORPHIC` are shown but
greyed/locked; the reason is shown in the footer.

The two tab rows show only one active level at a time, following the R5 C
video-menu hierarchy. Clicking a top-level icon makes that icon an orange
pill and leaves page numbers neutral, with a grey underline under the current
page as a position cue. Clicking a page number (or changing page with ←/→)
makes the selected number and underline orange while the parent icon drops
to a grey pill. On open, no item has a focus outline; the first ↓ reveals an
orange outline around the current row, and later ↓/↑ moves it. Changing tab
or page returns to tab navigation with no item outline until ↓ is pressed
again.

## 70D RAW menu study — earlier comparison

`src/components/MenuModeStudy.tsx` shows two 720 × 480 menu screens at once.

- **Current (left):** a reconstruction of the installed simplified menu’s
  visible RAW Video rows on the single-slot 70D: Resolution, Aspect ratio,
  Data format, Preview, Pre-record, Rec trigger, Playback, Advanced. Click a
  row to open the same kind of pick list. Resolution starts at the saved 1832
  preset (1920 minus 88); the width list includes all 12 ML choices, including
  values beyond the 70D’s 1832 limit. **Card Spanning is hidden on 70D**
  (it exists only for 5D3/7D2 with both cards); **Digital dolly is an Advanced
  entry**, revealed after tapping Advanced.
- **Proposed (right):** the Canon regular **MENU** pattern, not the Direct
  Touch Control rail. The third icon tab is the orange-active Recording/Media
  Setup tab; the numbered pages switch between Recording (Sensor Mode, Frame,
  Frame Rate, Quality) and Options (Preview, Pre-record, Rec trigger).
  - Click a row with choices and it **expands inline** under the row; pick a
    value to apply it and collapse the row. Clicking the row again also
    collapses it. The active row and page underline are brand orange.
  - The menu sits look-through over the dimmed LiveView image, with the
    caption and derived `1832 × 1221 · 24p` read-out at the bottom.
  - `1:1 CROP` is greyed (“not verified in this build”); 60p is greyed on
    3:2 and 4:3. Choosing 4:3 while on 60p falls back to 24p and says why.
  - `1×3 ANAMORPHIC` is now listed too (experimental). It reads every sensor
    line and bins 3 columns, so it needs a 3× horizontal desqueeze in post.
    Community 70D reports include 1736×2214 at 23.976 fps and ~5.4K-wide
    anamorphic AR 2.67 at 24 fps in 10-bit lossless. That is anamorphic, not a
    straight 4K or 1080p mode. It needs the experimental `crop_new` / Crop
    mode V2 path; this branch's `crop_rec` has no 70D handler, so the option
    is visible but locked.
  - Page 2 exposes Preview (fast Real-time default), Pre-record (OFF through
    10 seconds, six-column grid) and Rec trigger.
  - The rule for the future simplified menu: **toggle rows flip immediately;
    rows with submenus/choices open on SET/tap instead of requiring the Q
    button.** This study demonstrates the choice rows; it is not yet the
    lvgl_ui firmware behaviour.
- **Brand colour:** the prototype accent tokens are now orange (`#e76d00`,
  bright `#ff9d4f`). The left screen stays blue deliberately: it is the
  installed menu being compared, not the new brand.

![70D Canon accordion menu study](screenshots/v8-01-canon-accordion-sensor-open.png)

## Canon-style ML Quick HUD

`src/components/CanonQuickHud.tsx` is the clickable prototype based on the
EOS R5 C Direct Touch Control reference in `references/r5c-manual/`.

- **Bottom rail only:** WB / IRIS / ISO / SHUTTER / A plus a settings gear, in
  a full-width **88px** bar. The format/timecode/STBY top rail and the audio
  meter were removed for the 3:2 full-frame HUD, leaving the image above the
  rail clear. Tabs are content-width (wrapped to their fitted value), not
  equal columns; gaps spread evenly between them. A 2px inner inset leaves
  even breathing room around the selected orange pill. The
  selected tab follows the anibarro menu-tab treatment: an orange filled pill
  with an 8px radius and white text. Inactive tabs sit on the dark rail. Its
  cells are icon/value only: no eyebrow labels. Canon-style white-balance
  icons (AWB/K badges, sun, shade, lightbulb, fluorescent), a small `ISO`
  prefix, `F2.8`, `180.00°`, and the framed-waveform assist glyph replace the
  old word labels.
- **Sheet spacing:** the field and assistance sheets float 8px above the rail,
  with a clear gap between the strip and the sheet.
- **Tap a cell:** the chooser opens directly above the rail. WB has AWB / DAY /
  SHADE / TUNG / FLUOR / K modes plus a 3200–10000K slider; IRIS has f-values;
  ISO has 100–12800; SHUTTER has 45–360° angles. The chosen value updates both
  the sheet and the rail.
- **A — assistance:** seven toggles in a two-column cell grid — Focus Peaking,
  Zebra, Waveform, False Color, Magic Zoom, Guides, Histogram. All start
  **off**. Guides and Histogram actually draw while on so the toggle has
  visible feedback.
- **Settings gear — right end of rail:** opens the full-screen two-column,
  full-bleed, large-cell PAGES settings view. Three pages: FORMAT (resolution/aspect/fps/format), AUDIO (input/gain/
  AGC/wind/sample rate/limiter), MEDIA (card/space/prefix/SD frequency).
  Switch pages with dots or horizontal swipe. Every cell opens a large
  cell-row option list; the chosen value is written back to the page.
- **EOS stills-style type scale:** rail values start at **36px**, and
  page/assist labels are 12–15px. Values are measured against a **110px**
  label wrap width and shrink when longer — for example `F2.8` stays 36px
  while `ISO 12800` fits at 33.5px. The initial value is ISO 12800 so the fit
  is visible immediately.
- **No histogram or spotmeter % on boot.** The histogram is only visible if the
  user enables it under A. There is no centre square/percentage overlay.
- Bottom sheets have no close button: tap the active rail cell again to close
  the WB/IRIS/ISO/SHUTTER chooser or the A assistance sheet. `Esc` or clicking
  the LiveView also dismisses it. The full-screen PAGES view keeps its own X.
- **Typography:** the Canon HUD uses Roboto Condensed Medium (Apache 2.0)
  instead of the prototype's Montserrat face.

![Canon-style ML Quick HUD — bottom rail only](screenshots/v6-19-canon-bottom-only-88px-720.png)

Open **A** then enable Guides only if you want to inspect the manual framing
overlay; it is not part of the default screen.

## Camera 1:1 reference view

`src/components/MlNativeHud.tsx` is the active **CAMERA 1:1** reconstruction,
based on the user's native Magic Lantern HUD camera photo:

- 720 × 480; dark top status strip with **two audio VU meters**, dot row,
  white `RAW` at right, and an R5C-style state **centred in the top strip**:
  green `STBY` in standby, red dot + red `REC` + white `HH:MM:SS:FF` timecode while recording; standby
  shows green `STBY` and the same timecode at `00:00:00:00`. ALO and FPS are hidden for this RAW workflow.
  Temperature is hidden normally and only appears as a warning from 50°C
  (orange) / 60°C (red).
- Four white AF corner brackets over the unscaled live image.
- **Orange settings icon at bottom-left, inside the bottom bar** (R5C-style):
  it occupies the slot where Mv used to be, so it does not cover the preview.
  The gear is **just the orange icon** — no border, box or background. It is inset **3 px from both the left and bottom
  screen edges** for equal corner padding. Its touch target is **44 × 30 px**,
  starting flush at the left edge so the full target remains inside the frame.
  It is the single-tap target for opening the ML menu instead of the physical
  Trash or Canon Q button. In the React study it switches to VIDEO MENU.
- Dark bottom status strip: **orange settings gear first**, then lens, aperture, ISOA, WB,
  distance, a white AF value, an **orange ISO readout** and a **horizontal battery indicator** whose fill tracks charge. The
  icon and percentage go yellow at **20% or below**, red at **10% or below**.
  `Mv` (movie mode) and `3x3` (sensor readout) were removed because the 70D
  has only one stock LiveView readout and they add noise. Prototype-only
  `BATT 58% / 20% / 8%` buttons preview warning states.
- **Auto peak-only VU mode is the default**: quiet signal leaves the top-left
  clear. At the red threshold (−3 dB) the monitor appears. `VU RED ONLY / FULL`
  and `QUIET / RED ZONE` simulate this above the screen. The meter is now the
  **Canon70D-style segmented L/R display**: 20 small squares per channel, white
  lit squares, grey unlit, scale `−dB 40 / 12 / 0`. A fixed **green marker at −12 dB** is the level the
  shooter aims for. The highest square turns
  **orange and holds for1.5s** (peak hold), then disappears. Only `L` and `R`
  labels are shown — no INT/EXT text. Earlier ML-style notes: solid dB-colored bars (white →
  dark green → yellow → dull red) and a detached 16px peak block, plus the
  tick row. ML's blue peak colors are substituted with **orange** by request
  (yellow/red clipping peaks remain unchanged). They have three live sizes:
  `S` (compact), `M` (standard) and `L` (large), controlled with CSS vars.
- The two camera states remain switchable above the screen: RECORDING shows a
  **red dot + white 00:04 timecode** and the lower recording levels; IDLE
  shows no dot, a dim 00:00 and standby levels. `RAW` is deliberately white,
  not ML's green status colour.

![ML HUD reconstruction with orange VU meters and red-dot timecode](screenshots/v22-ml-hud-timecode-recording.png)

`src/components/MlLiveViewCapture.tsx` is retained as the older EOS M card-HUD
study; it is no longer the active CAMERA 1:1 component. Its geometry notes:
720 × 480, bottom cards at x = 12 / 188 / 364 / 540, y = 394, each 170 × 76,
with a 1px outline and histogram overlap at x=590, y=378.

The text metrics are approximated from the photos (the camera uses ML's native
Montserrat/mono rasterisation). The card and overlay geometry is exact, and the
histogram comes from the current source constants.

## Direction

**The values live on the record page. Settings are one tap away.**

This revives the HUD idea from Prototype 01, now with a different interaction model:
the record page is the home screen, and tapping a field opens a large value picker.

- **Record page:** resolution, shutter angle, iris, ISO and white balance, plus an
  Overlays icon button.
- **VU audio bars:** a compact two-channel **L / R** meter sits bottom-right. Green
  runs to 72%, amber to 92%, then red, with −12 and −3 dBFS ticks. The illustrative
  levels are −12.4 dBFS (L) and −14.1 dBFS (R); the bars animate while recording
  and empty when MLV audio is off.
- **FPS is directly editable:** the top row has its own FPS field with the four
  project rates (`23.976`, `24.000`, `25.000`, `29.970`). Changing it recomputes the
  shutter-angle field.
- **Large timecode:** `00:00:00:00` sits in the centre of the top row, sized like the
  BMPCC timecode (22px) instead of the old 10px utility text. It runs while recording.
  Below it: RAW quality on standby, or a traffic-light-coloured `SD 62.4 MB/s`
  write-speed readout while recording. A blinking red dot is the only record symbol.
- **Tap a value → open its picker → tap a value to set it.** Each picker stays
  open so adjacent values can be compared; tap outside, the X, or `Esc` to close.
- **Resolution picker is deliberately short:** four stable-preset candidates only.
  Raw crop settings stay in ML. A production build must verify this whitelist.
- **Settings (gear):** the full-screen five-tab dashboard. MONITOR now opens with
  ZEBRA, FALSE COLOR and PEAKING first. The record page and dashboard share the
  same React state — there is no second settings store.
- **REC:** still a simulated ML recording. While active, an **8px red border** wraps
  the whole 720 × 480 LCD (record page or Settings), along with the top-bar timer and
  red dot. It is not a claim that the real overlay is safe yet.
- **Overlays button:** a 48px square icon sits between White Balance and the utility cluster.
  It opens a BMPCC-style **bottom sheet** with icon tabs for Zebra, False Color,
  Peaking and Frame / Grid. Each tab has an ON/OFF switch; Zebra and Peaking add a
  threshold/strength slider with −/+ steps and a live value. When any overlays are
  active, the button carries an active-count badge. This replaces the old top-row
  Overlays card; the sheet writes the same settings shown in Settings → MONITOR.
- **COMPARE view** is the default: a BMPCC 6K Pro reference screenshot sits on the
  left and the live, interactive EOS M prototype sits on the right. Below the
  reference, switch between `HUD · SHUTTER`, `HUD · MONITOR`, `DASHBOARD · RECORD`
  and `DASHBOARD · MONITOR`. Use **VIEW → SINGLE** for the original full-width
  prototype; the reference is static, the right side stays clickable in both modes.

Prototype 02 introduced the five settings sections, calm navy chrome and the
safe-default work. Prototype 03 keeps the dashboard and adds the record page.

### Compact for the small DSLR screen

The record HUD is sized for the EOS M's small LCD, not the much larger BMPCC
display. It is now **one 48px row**: Resolution, FPS, Shutter, the large timecode,
Iris, ISO, White Balance, the square Overlays button, then battery and gear. The
whole top block is **54px tall** (it was 88px after the first compaction and 111px
originally), leaving the image clean below.

At 720px wide the nine columns are 99 / 76 / 64 / 139 / 60 / 55 / 73 / 44 / 78px
with 2px gaps and 8px side insets. Field values are 16px medium (weight 500), labels
7.5px. The timecode keeps its 22px mono size so it remains the dominant readout.
Each value field now has **two rows only**: label and value. The tiny third-row
sub-labels (`PROJECT`, `1/48`, `1×1 · Balanced crop`) are gone. Every clickable
piece is 48px tall; the gear is 34px and hardware MENU opens the same Settings. The
Overlays button is 44 × 48px and the bottom sheet stays 143px tall. The timecode
column is 139px wide; its 22px mono text is 135px wide.

Value pickers are reduced to a large current readout, a close `X` and the primary
option labels. The small title, helper sentence, `TAP TO SET` hint and per-option
sub-labels are removed.

The Overlays sheet uses the same rule: a large selected-overlay title, its four
icon tabs, the ON/OFF switch and (for Zebra / Peaking) the slider and percentage.
`HUD CONTROLS`, context copy and the short overlay descriptions are removed.

The **VU panel** is 104 × 37px with two 74 × 6px horizontal tracks, 16px from the
bottom/right edges. Its dark backing keeps the bars readable over a bright
preview. It is below the picker/overlay sheets (z-index 1 vs 20), so a tray covers
it while open. The dBFS values are illustrative and currently fixed.

### Frame / Grid

Stock ML calls this **Overlay → Cropmarks → Bitmap** (our UI labels the row
**Marker**); it draws a 720 × 480 BMP from
`ML/CROPMKS` (up to nine files). The card is now limited to the five Video OS
guides: Academy, Cinemascope, Square, Vertical and Widescreen. A regular rule-of-thirds
grid is also possible by drawing a BMP yourself; ML has no separate built-in
"thirds" switch.
The prototype's **FRAME / GRID** toggle and simple guide lines stand in for that
cropmark selection.

## Run it

```bash
cd video-ui/prototype
pnpm install
pnpm dev
```

Open the printed URL — normally <http://127.0.0.1:5173>. It is already running on
that port during design review. From the workspace root:

```bash
pnpm --dir video-ui/prototype dev
```

Production check:

```bash
pnpm --dir video-ui/prototype build
```

## Try these

1. It opens in **COMPARE view** on the record page: the BMPCC HUD is left, the
   interactive EOS M record page is right. Note the live values: resolution, FPS,
   shutter angle, iris, ISO and white balance. The large centered timecode reads
   `00:00:00:00`; RAW quality is immediately below it.
   Use **VIEW → SINGLE** to hide the reference and work at full width; **COMPARE**
   brings it back. Use the four reference tabs under the BMPCC screenshot to switch
   which BMPCC screen is being compared.
2. Tap **SHUTTER**. The bottom picker shows **AUTO** and angle values for the current
   frame rate. Tap `144°` and watch the field and readout change together. Choose
   **AUTO** to replace the angle with `AUTO`; changing FPS keeps it automatic.
   Tap outside or `Esc` to close.
3. Tap **RESOLUTION**. Only the four preset candidates appear:
   `HD 1080p`, `4.5K 1×3`, `3K 1×1`, `Full-Res LV`. There is no crop-mode tree.
4. Tap **FPS**. Pick `25.000` — the FPS field updates, and the shutter angle recomputes
   from 180° to 188°. The options are 23.976 / 24.000 / 25.000 / 29.970.
5. Open **IRIS** and **ISO** the same way. Select `f/4.0`, then `800`.
6. Tap **WHITE BAL**. Pick `4300K` or `6500K` — the field shows the chosen colour
   temperature. The options are 3200 / 4300 / 5600 / 6500K.
7. Tap the **BMPCC-style monitor icon button labelled `OVL`** right of White Balance. The **OVERLAYS** bottom sheet opens
   with `ZEBRA`, `FALSE COLOR`, `PEAKING` and `FRAME / GRID` icon tabs. Turn ZEBRA
   on and drag/step its threshold; open PEAKING, turn it on and raise the strength
   to 55%; toggle False Color and Frame / Grid. Dismiss the sheet — the button badge
   reads `4`, and the preview shows the grid, peak/zebra percentages and false-color
   badges. The same four switches are still in **Settings → MONITOR**.
8. Tap the **gear** for Settings; it remembers the last section you used.
9. Press **REC**. The simulated recording starts: the whole LCD gets a thick red
   border, the timecode runs with a blinking red dot, and the line under it switches
   from RAW quality to green `SD 62.4 MB/s`. Open Settings while recording
   to see the border persist around the dashboard. Press REC again (or `Space`) to
   stop. You can still open a field
   picker while recording in this prototype; per-control camera safety is not
   verified here.
10. **Forest / Ridge** changes the preview photograph only.

Keyboard for review: `M` opens/closes Settings, `Space` toggles the simulated
recording (not while a button has focus), `Esc` closes a picker or returns from
Settings to the record page.

## What is real vs illustrative

This is a design prototype with local React state only. No camera or ML code runs.

- **Working interactions:** fields, pickers, overlay button → bottom sheet with
  switches/sliders, dashboard tabs, fps/shutter-angle recalculation, simulated SD
  confirmation and recording timer.
- **Illustrative values:** the four preset names/notes, aperture, ISO and white
  balance options, tint, battery, storage, speed, audio meters and buffer estimates.
- **Simulated:** the clip timer, guide grid, and ML overlay badges. The record page is a React
  design, not the LVGL renderer. Touch hit-testing and transparent LiveView are
  future camera-side work.
- **Not yet proven on hardware:** persistent overlay behaviour while recording,
  touch coordinate input, and the final stable-preset shortlist.

The record page intentionally replaces the previous "stock ML screen only"
constraint. The raw recorder, crop engine and Canon backend are still owned by ML;
this prototype only draws the settings and readout surface. The left-hand BMPCC
6K Pro screenshots are static official reference captures, not live state.

## State

All state lives in `src/App.tsx` and resets on reload.

- capture: the four candidate presets, project fps, off-speed target, raw quality,
  pre-record
- monitoring: raw preview mode, eight overlay toggles, plus zebra threshold and
  peaking strength; FRAME / GRID is a prototype stand-in for ML's cropmark bitmap picker
- audio: enable, input, analog gain, AGC, wind filter, sample rate, delay
- media: standard / 160 MHz with confirmation, restart notice, SDR104 / SDR50
- setup: screen dimming, return-to-record timeout, touch feedback, reset
- record page: active picker field, overlay-sheet open state, recording timer and
  active-overlay count badge
- compare view: layout is on by default; selected BMPCC reference tab

## Project shape

```text
src/
  App.tsx                  record/settings state, pickers, controls, keyboard, timer
  model.ts                 typed settings, options and stable-preset candidates
  styles.css               design tokens and all component styles
  components/
    BmpccReference.tsx     static BMPCC reference pane + four reference tabs
    RecordHud.tsx          record-page bars, value buttons and the Overlays button
    RecordPicker.tsx       bottom value picker (mode / FPS / shutter / iris / ISO / WB)
    OverlaySheet.tsx       BMPCC-style overlay bottom sheet: tabs, switch, slider
    LiveView.tsx           preview image and mock ML overlay badges
    Dashboard.tsx          five-tab Settings shell
    Segmented.tsx          exclusive horizontal selector
    ToggleCard.tsx         switch tile
    tabs/                  Record, Monitor, Audio, Media, Setup
  assets/                  two preview photographs + BMPCC reference screenshots
screenshots/               Prototype 03 captures (v3-*.png)
legacy-v1/                 archived Prototype 01 HUD code/docs
DESIGN.md                  tokens, components and interaction contracts
```

## Design rules

1. **Record page is the home.** Settings never hides the values; returns always
   land on the record page.
2. **Blue is selection/focus. Red is recording. Amber is warning/risk.** Overlay
   button carries a count badge and a descriptive accessible label. Never colour alone.
3. **Record fields stay focused, with no raw crop knobs.** Resolution is a small preset shortlist;
   do not turn it into ML's crop-rec menu.
4. **Every value button names itself.** Pickers are real buttons with
   `aria-pressed`, the active field uses `aria-pressed`, and the Overlays button
   label states each overlay's on/off status.
5. **720 × 480 is the truth.** Record-page labels are 8–25px; test at 1×.
6. **This is a prototype, not a camera-ready overlay.** Gate hardware work
   through LVGL host/QEMU tests and a camera touch/persistence test.

## Preview photograph credit

The preview scenes are Unsplash photographs:

- forest: `photo-1441974231531-c6227db76b6e`
- ridge: `photo-1470071459604-3b5ec3a7fe05`

They are prototype scene backgrounds only and are not part of the camera UI.
