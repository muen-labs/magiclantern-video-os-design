# EOS M Video OS — design system

**Status:** living document, Prototype 03 (record-page direction)
**Implementation:** `src/styles.css` holds the tokens; this file explains use and contracts.
**Canvas:** fixed 720 × 480 camera UI; browser presentation scales it for review.

## Intent

**Values on the record page. Settings one tap away.**

Prototype 03 returns to a BMPCC-style HUD, but through the ML menu model rather than
the retired Prototype 01 screen-takeover code. The record page is the home view:

- Resolution, FPS, shutter angle, iris, ISO and white balance sit across the top as
  large value buttons, with a large centered timecode between shutter and iris.
  Each value button is just two rows — label and value — with no tiny third-row
  sub-label.
- Tapping a value opens a bottom picker with generous choices and a live readout.
- **Overlays is a single 48px icon button** between White Balance and the utility
  cluster. It opens a BMPCC-style bottom sheet with icon tabs for Zebra, False Color, Peaking
  and Frame / Grid. Each tab has an ON/OFF switch; Zebra and Peaking add a
  threshold/strength slider with −/+ steps and a live percentage. The button shows
  an active-count badge; the sheet writes the same settings as Settings → MONITOR.
- The gear opens the five-section dashboard: `RECORD · MONITOR · AUDIO · MEDIA · SETUP`.
- The dashboard, picker and record page read and write the same `Settings` object.
- **Compare view is the default review layout.** A static BMPCC 6K Pro reference
  screenshot sits in the left column; the exact same interactive prototype sits in
  the right. `VIEW → SINGLE` hides the reference; `VIEW → COMPARE` restores it.

The recorder, raw crop engine and Camera firmware remain ML's. This is a React design
study of the surface, not yet an LVGL implementation.

The previous settings-only Prototype 02 rules about hiding the HUD are superseded.
The current direction is deliberately a video-first record page.

## Non-negotiables

- **The record page is home.** Back from Settings always returns here, not to a stock
  stand-in.
- **One settings store.** Fields and the dashboard update the same values; overlay
  card icons and MONITOR toggles must never disagree.
- **Stable presets only.** The `RESOLUTION` picker shows four curated candidates, not
  a crop-mode tree. Production must re-check the whitelist on camera.
- **One job per value.** Resolution changes the preset; shutter changes the shutter
  speed; iris changes aperture; ISO changes gain; white balance changes colour
  temperature in Kelvin. Do not add unrelated options to the picker to look
  feature-rich.
- **Safety by default.** A storage overclock still requires explicit confirmation.
  Settings can auto-return to the record page.
- **720 × 480 is the truth.** The camera UI is not a web page shrunk down; verify it
  at 1×.

## Colour tokens

Source of truth: `:root` in `src/styles.css`.

| Token | Value | Use |
|---|---|---|
| `--bg-page` | `#07090b` | Review page background |
| `--bg-screen` | `#06090c` | LCD background |
| `--surface-1` | `#10171d` | Default field, card, tile, picker option |
| `--surface-2` | `#19232b` | Hover / raised neutral |
| `--surface-3` | `#222e38` | Reserved for pressed/dense states |
| `--line` | `rgba(212,229,240,0.09)` | Hairline dividers/cards |
| `--line-strong` | `rgba(212,229,240,0.17)` | Control borders, key caps |
| `--text` | `#f2f6f8` | Primary text / selected value |
| `--text-secondary` | `#bcc9d1` | Resting control labels |
| `--text-muted` | `#8e9da6` | Section headings |
| `--text-dim` | `#788791` | Help text, secondary notes, OFF state |
| `--accent` | `#59b2ff` | Focus, active labels, emphasis |
| `--accent-bright` | `#8bd0ff` | Selected lower edge / emphasis |
| `--accent-fill` | `#0e74d6` | Active field, selected segment, selected picker option |
| `--accent-soft` | `rgba(89,178,255,0.14)` | Subtle notice background |
| `--accent-line` | `rgba(89,178,255,0.42)` | Badge / notice edge |
| `--warning` | `#ffb454` | SD overclock hazard, restart required |
| `--warning-soft` | `rgba(255,180,84,0.12)` | Warning banner fill |
| `--warning-line` | `rgba(255,180,84,0.34)` | Warning border |
| `--danger` | `#ff5c5f` | Recording state only |
| `--signal-good` | `#65d98f` | Healthy SD write-speed text (green stoplight state) |
| `--rec-frame-width` | `8px` | Full-LCD red border while recording |
| `--record-control-h` | `48px` | Height of every record-page value field, the Overlays button and the utility cluster |

Selection is never colour alone: active fields and options also carry `aria-pressed`,
weight/contrast changes and an underline or lighter border. Switches say `ON` / `OFF`;
the Overlays button's accessible name spells out each overlay's on/off state.

## Typography

System UI stack and SF Mono / Menlo for timecode and numerals. No external webfont.

| Role | Size / weight / tracking | Example |
|---|---|---|
| Record value | 16px / 500 / −0.02em | `HD 1080p`, `23.976`, `180°`, `f/2.8`, `400`, `5600K`, `AUTO` |
| Record readout | 18px / 600 | `180° · 1/48 s` |
| Record label | 7.5px / 760 / 0.13em | `SHUTTER`, `OVERLAYS` |
| Record VU | L/R 9px mono; 74 × 6px bars | good → warning → danger, ticks at 72% / 92% |
| Timecode | 22px mono / 520 / −0.045em, 20px while recording | `00:00:01:04` |
| Recording status | 8px / 650, SD micro-label 6.5px | green `SD 62.4 MB/s` |
| Utility RAW quality | 7px / 560 | `RAW 14-bit lossless` |
| Overlay trigger | 19 × 16px BMPCC monitor glyph (framed LCD + four inner corner brackets) + `OVL` micro-label in a 44 × 48px button | overlay controls |
| Overlay sheet tab | 10px / 690 / 0.055em in a 38px-high tab | `ZEBRA`, `FALSE COLOR`, `PEAKING`, `FRAME / GRID` |
| Overlay sheet title | 16px / 600 | selected overlay name: `ZEBRA` |
| Overlay sheet value | 16px numeric | `95%` |
| Picker option | 15px / 610 | `144°`, `f/4.0`, `4.5K 1×3` |
| Tab | 10.8px / 690 / 0.145em | `RECORD`, `MONITOR` |
| Section heading | 9px / 720 / 0.155em | `RAW QUALITY`, `SD INTERFACE` |
| Body / help | 9–9.6px / 450–500 | `Only the well-tested 160 MHz step…` |

Numerals use `font-variant-numeric: tabular-nums` where values change.

## Spacing, radii, elevation

- Spacing steps: `2, 4, 6, 8, 12, 16, 20, 24px` (`--space-1…8`).
- Radii: `2px` controls/cards, `3px` secondary, `5px` modal.
- The record HUD is **one 48px row** starting 6px from the top, 8px side insets and
  2px gaps. At 720px its nine columns are Resolution 99px, FPS 76px, Shutter 64px,
  timecode 139px, Iris 60px, ISO 55px, White Balance 73px, the 44px Overlays button,
  then a 78px battery + gear cluster. The whole top block is still **54px tall** (it
  was 88px after the first compaction and 111px originally).
- Every value field, the timecode column, the Overlays button and the utility cluster
  are `48px` tall
  (`--record-control-h`); that is the minimum primary touch height we keep here.
  The value/gap widths are deliberately smaller than the physical BMPCC screen.
  The gear alone is 34 × 34px; the hardware MENU button also opens Settings.
  The Overlays button is a 44 × 48px button with the BMPCC-style monitor icon and `OVL`
  micro-label; its active-count badge is a 13px pill in the top-right corner and its
  title is `Overlay controls`. It deliberately does not use sliders/tune iconography,
  which read like the adjacent Settings gear. Like the BMPCC monitor button, it turns
  blue while its sheet is open (or while any overlay is active).
- Type drops with the geometry except for the timecode: all field values are 16px
  medium (weight 500), with 7.5px field labels. Fields have no sub-value row.
  The timecode is deliberately the largest readout at 22px mono (20px with the
  recording dot); its 135px text sits in the 139px clock column. The timecode
  quality/recording status stays as its second line at 7px. This is a compact DSLR
  layout, not a scaled-down BMPCC display.
- The record-page top gradient is 96px tall. Value boxes sit on it with a near-opaque
  dark fill; text stays legible over the forest preview.
- A **stereo VU panel** sits bottom-right (16px inset, 104 × 37px) with two 74 × 6px
  tracks. The left channel shows an illustrative −12.4 dBFS and the right −14.1 dBFS;
  the colour stops are green to 72%, amber to 92%, then red. Bars animate while
  recording and empty when audio is off. It is a non-interactive readout, below the
  value picker and overlay sheet in z-order.
- Pickers are bottom-anchored overlays with a 160ms `tray-in` slide/fade. The scrim is
  a real button that closes the picker.
- Shadow is reserved for true overlays (value picker, SD confirmation) and the review
  frame.
- Review-only chrome (page header, `screen-caption`, `hardware-bar`, hints, footer)
  lives outside the simulated LCD.
- The review page header is one compact 30px row: `EOS M / VIDEO OS` at 16px,
  inline `PROTOTYPE 03` badge, then `VIEW` and `SCENE` controls at the right
  (24px buttons). The old two-line brand/subtitle block is removed; the footer
  carries the longer context.

## Shell layout

- **Record page:** one 48px top row — Resolution, FPS, Shutter, the large timecode,
  Iris, ISO, White Balance, Overlays button, battery and gear — with LiveView behind.
  Tapping a value marks its box active blue and opens a picker. The Overlays button
  opens the overlay bottom sheet, turns blue while it is open and shows a count when
  any overlay is active. A small L/R **VU meter** occupies the bottom-right corner.
- **Value picker:** bottom overlay; one large current readout at left and close X at
  right; one column-per-option grid of primary labels below. It has no small title,
  helper sentence, `TAP TO SET` hint or per-option sub-label. It stays open after
  selection so alternatives can be compared.
- **Overlay sheet:** 143px-high bottom panel, like the BMPCC HUD tray. A large
  selected-overlay title and close X, four icon tabs, then a row with ON/OFF switch
  and (for Zebra / Peaking) −/+ step buttons, slider and live percentage. There is
  no `HUD CONTROLS` kicker, context copy or descriptive helper text. Scrim and X
  close it; `Esc` closes the sheet first. There are no chevrons.
- **Settings:** full-screen five-tab dashboard. Its return control says `RECORD`.
  The active tab has a 3px blue underline. Settings can be opened from the gear while
  a simulated clip runs; per-tab controls still show their recording lock from v02.
- **REC:** the red dot before the timecode is the blinking universal record symbol.
  The 22px timecode keeps running; its bottom line swaps `RAW 14-bit lossless` for
  `SD 62.4 MB/s`, with the speed text carrying the traffic-light colour. Green is
  healthy, amber warning, red danger (`.record-hud__rec-info[data-health]`; this
  prototype only simulates the healthy state). An 8px red border frames the whole LCD via
  `.camera-screen[data-recording="true"]::after` at z-index 30, and stays visible over
  Settings while recording. This does not prove hardware recording, overlay
  persistence, or touch safety.
- **Screen caption** (review chrome) reports the current state: picker open, overlay
  sheet open, simulated clip, picker idle, or Settings.

## Components

### `RecordHud`

| Prop | Type | Default | Notes |
|---|---|---|---|
| `settings` | `Settings` | required | Source for live values and overlay state |
| `preset` | `CapturePreset` | required | Resolution value |
| `activeField` | `RecordField \| null` | required | Blue-highlighted field |
| `recording` | `boolean` | required | Red dot and timecode; the LCD frame comes from the parent |
| `overlaySheetOpen` | `boolean` | required | Blue open state and `aria-expanded` on the Overlays button |
| `elapsedMs` | `number` | required | Timecode input |
| `onSelectField` | `(field:RecordField)=>void` | required | Opens the picker |
| `onOpenOverlaySheet` | `()=>void` | required | Overlays button: opens the bottom sheet |
| `onOpenSettings` | `()=>void` | required | Gear button |

The six fields are real `<button>`s with `aria-pressed`; each has an explicit
`aria-label` combining label, value and the open-picker action. The Overlays button
is one 44 × 48px button with `aria-haspopup="dialog"`; its `aria-label` spells out
`Zebra on/off`, `False colour`, `Peaking` and `Frame or grid`, and its icon is
`aria-hidden="true"`. The gear is a button, not a decorative icon. Pointer events:
the HUD itself is `pointer-events:none`; the field grid, Overlays button and gear
re-enable pointer events.

### `RecordPicker`

| Prop | Type | Default | Notes |
|---|---|---|---|
| `field` | `RecordField` | required | `mode`, `fps`, `shutter`, `iris`, `iso` or `wb` |
| `settings` | `Settings` | required | Current selection |
| `preset` | `CapturePreset` | required | Current mode label |
| `onChange` | `(patch:Partial<Settings>)=>void` | required | Writes the selected value |
| `onClose` | `()=>void` | required | X or scrim |

All options are real buttons in a `role="group"`; the wrapper is `role="dialog"` and
`aria-modal="true"`. `aria-pressed` marks the selected option. Shutter angle labels
are computed from `settings.shutter` and `settings.fps`; changing fps recomputes the
angle. The picker reads/writes the same `settings` as the dashboard.

Picker option sets:
- **Resolution:** `CAPTURE_PRESETS` (four candidates; raw crop not exposed)
- **FPS:** `FRAME_RATES` (`23.976`, `24.000`, `25.000`, `29.970`); writing it
  immediately recomputes the shutter-angle labels from the same fps
- **Shutter:** `SHUTTER_OPTIONS` → angle label, plus first-option **AUTO**; choosing it
  keeps `AUTO` in the field when FPS changes
- **Iris:** `IRIS_OPTIONS` (`f/1.8`…`f/8.0`)
- **ISO:** `ISO_OPTIONS` (`100`…`6400`)
- **White Balance:** `WB_OPTIONS` (`3200`, `4300`, `5600`, `6500K`)

### `OverlaySheet`

| Prop | Type | Default | Notes |
|---|---|---|---|
| `settings` | `Settings` | required | Shared state for all four overlays and levels |
| `onChange` | `(patch:Partial<Settings>)=>void` | required | Switch and level writes |
| `onClose` | `()=>void` | required | Scrim or X |

This is the BMPCC-style bottom sheet. It is `role="dialog"`, `aria-modal="true"`,
labelled `Overlay controls`, and is mounted only from the record page.

- Four `role="tab"` buttons form `role="tablist"` (`ZEBRA`, `FALSE COLOR`, `PEAKING`,
  `FRAME / GRID`), each `aria-selected` and carrying its overlay's on/off state in
  its accessible label. An enabled tab has a small blue dot.
- The selected tab's panel uses `role="tabpanel"` and one `role="switch"` with
  `aria-checked`; the switch writes `zebra`, `falseColor`, `peaking` or `guides`.
- `zebraLevel` (60–100, step 1, default 95) and `peakingLevel` (0–100, step 5,
  default 50) are in the shared `Settings`. They render as an `input[type=range]`
  (with an accessible label) plus `--range-progress`, 30px −/+ step buttons
  (clamped) and a tabular output. False Color and Frame / Grid have no numeric
  level; their panel shows only the switch.
- Controls are all real buttons or a range input. Touch targets: tabs 38px high,
  switch 36px, step buttons 30px with a 24px glyph, and sliders work by dragging.
- Opening a value picker or Settings, starting REC, pressing MENU or `Esc` closes
  the sheet. No other modal is mounted while it is open.

### `BmpccReference`

| Prop | Type | Default | Notes |
|---|---|---|---|
| `referenceId` | `BmpccReferenceId` | required | One of the four reference screens |
| `onReferenceChange` | `(id:BmpccReferenceId)=>void` | required | Reference tabs |
| `scale` | `number` | required | Same measured scale as the prototype pane |

This is a static comparison pane, not camera UI. It uses the `camera-frame` /
`screen-caption` review chrome and the same 720 × 480 3:2 stage as the prototype.
The JPEGs (`hud-shutter`, `hud-monitor`, `dashboard-record`, `dashboard-monitor`)
are 16:9, so `object-fit:contain` letterboxes them inside the 3:2 stage rather
than cropping. The footer tabs use `aria-pressed`; selected state has the blue
underline. The reference pane must never become interactive prototype state.

Compare mode widens `.prototype-page` to 1720px and lays two equal columns in
`.stage-area.is-compare` with an 18px gap. At ≤1100px it stacks to one column.
`.screen-fit` measurement still comes from the prototype pane; both panes use the
same `scale`. At 1280px viewport the stage is 565px wide (about 0.78× of 720 × 480),
so `SINGLE` remains the mode for evaluating small 1× text.

### `Segmented<T>`

Flat horizontal group of 2–6 mutually exclusive options. Always renders an accessible
label through `role="group"`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | Accessible group name |
| `options` | `Option<T>[]` | required | `{value,label,sublabel?}` |
| `value` | `T` | required | Selected option |
| `onChange` | `(value:T)=>void` | required | Fires on tap/click |
| `disabled` | `boolean` | `false` | Dims control when unavailable |
| `className` | `string` | `""` | e.g. `segmented--dense` for six quality choices |

Selected: `--accent-fill`, white text, accent lower edge. Focus ring is global.

### `ToggleCard`

A full-width button with `role="switch"`, explicit `ON/OFF` state and a track. Used
for pre-record, overlays, audio toggles and setup. Compact vertical tiles use
`.overlay-toggle`; Setup toggles use `.setup-toggle`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | Uppercase label |
| `checked` | `boolean` | required | Switch state |
| `onChange` | `(checked:boolean)=>void` | required | |
| `sublabel` | `string` | undefined | Short help line |
| `disabled` | `boolean` | `false` | |
| `className` | `string` | `""` | Layout variant |

ON uses an accent-tinted card border plus `ON` text. OFF is neutral. Never colour alone.

### `Dashboard` (the Settings shell)

Although the source filename stays `Dashboard.tsx`, its user-facing name is **Video
Settings**. The parent passes shared state.

| Prop | Type | Notes |
|---|---|---|
| `tab` | `TabId` | Selected section |
| `onTabChange` | `(TabId)=>void` | Tab click |
| `settings` / `onUpdate` | `Settings` / patch callback | Shared state |
| `recording` / `elapsedMs` | `boolean` / `number` | Recording state; some tab controls remain locked |
| `preset` | `CapturePreset` | Selected candidate |
| `onExit` | `()=>void` | `RECORD` returns to record page |
| `sdConfirmOpen`, `onRequestSdFrequency`, `onCancelSd`, `onConfirmSd` | SD flow | Confirmation stays required |
| `onReset` | `()=>void` | Setup reset |

Tabs use `tablist` / `tab` / `aria-selected` / `aria-controls`; the body is a tabpanel.
MONITOR lists ZEBRA, FALSE COLOR, PEAKING and FRAME / GRID first, followed by Magic
Zoom, histogram, waveform and vectorscope. Keep the `ML BACKEND` and `RECORD PAGE`
notices; they now explain the shared-value relationship rather than stock-screen
preservation.

**FRAME / GRID is a prototype stand-in.** ML's real feature is
*Overlay → Cropmarks → Bitmap*: up to nine BMP files from `ML/CROPMKS`, 720 × 480,
including CineSco2, CrssMtr2, Passport, PhiPhoto and PhiVideo. There is no dedicated
built-in "thirds grid" toggle; a custom grid is a bitmap. The current React state is
one boolean (`guides`) that draws simple thirds/centre lines; production should read
and write ML's cropmark selection instead.

### Media / SD safety

`Standard` and `160 MHz (overclock)` are large two-state cards. Selecting 160 opens a
centred amber-bordered confirmation with `Cancel` and `Apply · restart later`.
Applied state shows the amber `RESTART REQUIRED` banner. `192 / 240 MHz` never
appears; they stay in ML for now. Access mode `SDR104 / SDR50` is a secondary control.

**RETURN TO RECORD** in SETUP controls how long Settings sits idle before returning
to the record page (`Off / 30 sec / 60 sec`, default 60 sec). The React timer really
closes Settings; interactions reset it.

## Motion

- Selection transitions: 110–130ms ease-out.
- Picker entrance: `tray-in` 160ms opacity + 12px slide. No bounce or overshoot.
- REC dot pulse and audio meter only while the stand-in is recording or audio is on.
- `prefers-reduced-motion: reduce` collapses durations to near zero.

## Accessibility checklist

- Interactive elements are real `<button>` elements.
- Tabs use `tablist` / `tab` / `aria-selected`; switches use `role="switch"` + `aria-checked`.
- Record fields use `aria-pressed` with descriptive `aria-label`s; the Overlays
  button is a plain button with `aria-haspopup="dialog"` whose accessible name
  lists all four on/off states.
- Compare reference tabs and the VIEW switch use `aria-pressed`; the reference
  images have descriptive `alt` text and are not focusable controls.
- Picker and Overlay sheet are `role="dialog"`, `aria-modal="true"`, labelled; close
  X and scrim both close them. The overlay tabs use `role="tab"`/`aria-selected`, its
  switch uses `role="switch"`/`aria-checked`, and both sliders have labels.
  `Esc` closes the sheet or picker before leaving Settings.
- Selection is never colour alone: filled state plus `aria-pressed`, weight, underline
  or a bright border; switches say `ON/OFF`, selected tabs are filled + underlined,
  and overlay on/off state is in the button/tab labels.
- `:focus-visible` uses a light-blue 2px outline.
- White on `--accent-fill` is at least 4.5:1; muted text on dark surfaces is at least
  4.5:1 for body-size text.
- Keyboard: `M` Settings ↔ record page; `Space` toggles the simulated recording when
  focus is not on a control; `Esc` closes the overlay sheet, then the picker, then
  returns to the record page.
- The record page remains interactive during the simulated clip; dashboard tabs keep
  their existing recording locks. Hardware safety is a separate gate.

## Updating the system

1. Change token values in `:root` (`src/styles.css`) and update the table above.
2. Reusable components are code. Add their props and usage here before reuse; do not
   detach a one-off variant from the system.
3. Keep every new feature inside the EOS M capability map. If ML cannot expose it, do
   not add a tile.
4. A real record-page overlay is not yet validated. The next gate is an LVGL custom page
   in host + QEMU, then an opaque touch test, then transparent LiveView and a camera
   persistence test. Do not present this React page as camera-ready.
