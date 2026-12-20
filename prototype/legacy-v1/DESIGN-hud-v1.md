# EOS M Video OS — design system

**Status:** living document, M0 prototype
**Implementation:** `src/styles.css` is the token source; this file explains use and contracts.
**Canvas:** 720 × 480 fixed camera UI; browser presentation scales that canvas up or down.

## Intent

A calm, low-chrome cinema camera interface. It should feel closer to a Pocket Cinema Camera
than a stills camera settings app: the image is the main surface, exposure is always present,
and deeper controls are only one logical tab away.

Three deliberate constraints:

- **BMPCC hierarchy, EOS M reality.** Borrow the persistent HUD, blue selection, bottom
  adjustment tray and flat segmented dashboard controls. Do not invent features ML cannot
  provide.
- **720 × 480 is the truth.** Labels and controls are sized for the camera's 1× display.
  The browser's larger scale is for review, not extra room for tiny text.
- **Quiet until something matters.** Blue marks selection/focus. Red is recording. Amber is
  SD risk/restart. Everything else is a near-neutral dark surface.

## Colour tokens

Source of truth: `:root` in `src/styles.css`.

| Token | Value | Use |
|---|---|---|
| `--bg-page` | `#07090b` | Review page background |
| `--bg-screen` | `#06090c` | Camera LCD background / dashboard |
| `--surface-1` | `#10171d` | Default field, card, tile, tab strip item |
| `--surface-2` | `#19232b` | Hover / raised neutral |
| `--surface-3` | `#222e38` | Reserved for pressed/dense states |
| `--line` | `rgba(212,229,240,0.09)` | Hairline dividers/cards |
| `--line-strong` | `rgba(212,229,240,0.17)` | Control borders, key caps |
| `--text` | `#f2f6f8` | Primary text / selected value |
| `--text-secondary` | `#bcc9d1` | Resting control labels |
| `--text-muted` | `#8e9da6` | Section headings |
| `--text-dim` | `#788791` | Help text, secondary notes, OFF state |
| `--accent` | `#59b2ff` | Focus, links, active indicator line |
| `--accent-bright` | `#8bd0ff` | Selected lower edge / emphasis details |
| `--accent-fill` | `#0e74d6` | Selected segment / field fill (white text ≥ 4.5:1) |
| `--accent-soft` | `rgba(89,178,255,0.14)` | Selected-on-surface tint |
| `--accent-line` | `rgba(89,178,255,0.42)` | Subtle badge/tray edge |
| `--warning` | `#ffb454` | SD overclock hazard, restart required |
| `--warning-soft` | `rgba(255,180,84,0.12)` | Warning banner fill |
| `--warning-line` | `rgba(255,180,84,0.34)` | Warning border |
| `--danger` | `#ff5c5f` | Recording only |

Do not use red for destructive buttons, errors or decoration. SD risk uses amber. Selection is
not signalled by colour alone: the selected segment has white text, a heavier weight and an
accent lower edge; switches have an explicit `ON` / `OFF` label.

## Typography

System UI stack (`-apple-system / SF Pro Display / Helvetica Neue`) and `SF Mono`/Menlo for
timecode and numeric readouts. No external webfont is needed on the EOS M build.

| Role | Size / weight / tracking | Example |
|---|---|---|
| HUD label | 8px / 700 / 0.15em | `ISO`, `SHUTTER` |
| HUD value | 19px / 590 / −0.025em | `400`, `f/2.8`, `23.976` |
| HUD status | 10.5px / 560 | `RAW · HD 1080p · 23.976p` |
| Tray readout | 18px / 600 / −0.015em | `1/48 · 180°` |
| Section heading | 9px / 720 / 0.155em | `RAW QUALITY`, `SD INTERFACE` |
| Segment label | 12px / 560 (selected 660) | `Framerate values` |
| Card title | 13.5px / 660 | `HD 1080p` |
| Body / help | 9–9.6px / 450–500 | `Only the well-tested 160 MHz step…` |
| Dashboard tab | 10.8px / 690 / 0.145em | `RECORD`, `MONITOR` |
| Micro label | 8px / 700 / 0.145em | `EST. RAW`, `BUFFER HEALTH` |

Numbers use `font-variant-numeric: tabular-nums` so live adjustments do not jitter.

## Spacing, radii, elevation

- Spacing steps: `2, 4, 6, 8, 12, 16, 20, 24px` (tokens `--space-1…8`).
- Radii: `2px` controls/cards, `3px` secondary, `5px` modal. No pill buttons except the
  physical toggle track.
- Cards sit directly on the LCD background. Avoid nested cards: a card may contain text,
  segmented buttons or a switch, but not another card.
- Shadow is reserved for true overlays (tray, confirmation) and the hardware review frame.
- On the review page, the camera screen is framed by a neutral dark matte; all dedicated
  review chrome lives outside the simulated LCD.

## Components

### `Segmented<T>`

Flat horizontal group of 2–6 mutually exclusive options. Always renders a label for assistive
tech through `role="group"`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | Accessible group name |
| `options` | `Option<T>[]` | required | `{value,label,sublabel?}` |
| `value` | `T` | required | Selected option |
| `onChange` | `(value:T)=>void` | required | Fires on tap/click |
| `disabled` | `boolean` | `false` | Dims group for recording or audio-off |
| `className` | `string` | `""` | `segmented--dense` for six quality choices |

Selected: `--accent-fill`, white text, accent lower edge. Focus ring is provided globally.

### `ToggleCard`

A full-width button with `role="switch"`, an explicit `ON/OFF` state and a physical-looking
track. Used for pre-record, overlay aids, audio toggles, setup toggles. Becomes a compact
vertical tile under `.overlay-toggle` / `.audio-toggle`.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | Uppercase label |
| `checked` | `boolean` | required | Switch state |
| `onChange` | `(checked:boolean)=>void` | required | |
| `sublabel` | `string` | undefined | Short help line |
| `disabled` | `boolean` | `false` | |
| `className` | `string` | `""` | Layout variant |

ON uses an accent-tinted card border plus `ON` text. OFF is neutral. Never use colour alone.

### HUD

Positioned over live view. No opaque full-width header bar: a short top gradient scrim makes
text legible while the picture remains the interface.

- **Full:** status row + five selectable values.
- **Minimal:** values only + a small red timecode when recording.
- **Clean:** nothing while idle; a tiny red REC/time pill and red frame while recording.
- Values: `FPS`, `SHUTTER`, `IRIS`, `ISO`, `WB`.
- Tapping a value toggles the bottom tray; the active field gets the solid blue fill.
- Recording turns timecode, border and the hardware REC key red. The rec dot pulses only
  while recording; reduced-motion stops the pulse.

### `AdjustmentTray`

A bottom sheet inside the 720 × 480 screen. It covers no more than the lower edge; the image
stays visible. Structure: current label + readout, close button, all useful presets in one
row, then one slider with −/+ step buttons. For white balance the slider controls tint; for
all other fields it steps through the preset array.

Fields:

| Field | Presets | Slider |
|---|---|---|
| FPS | 23.976 · 24.000 · 25.000 · 29.970 | preset index |
| Shutter | 1/24 … 1/125 | preset index; readout also shows degree-equivalent |
| Iris | f/1.8 … f/8.0 | preset index |
| ISO | 100 … 6400 | preset index |
| WB | 3200K · 4300K · 5600K · 6500K | tint −20 … +20 |

No photo controls; no nested submenu from a tray.

### Dashboard

Full-screen dark layer over LiveView. Tabs across top: **RECORD · MONITOR · AUDIO · MEDIA ·
SETUP**. Right side shows a running red timer while recording and a `LIVE` return control.
While recording, capture/SD-changing buttons are disabled and labelled locked.

### Media / SD safety

`Standard` vs `160 MHz (overclock)` are large two-state cards. Selecting 160 opens a centered
amber-bordered confirmation with Cancel and `Apply · restart later`. Applied state shows an
amber `RESTART REQUIRED` banner. `192 / 240 MHz` never appears. Access mode
`SDR104/SDR50` is a small secondary control below the health strip.

## Motion

- Tray entrance: 160ms ease-out, 12px rise + fade.
- Selection transitions: 110–130ms ease-out.
- Rec dot pulse and audio meter only while recording/audio on.
- `prefers-reduced-motion: reduce` removes animation and transition duration.

## Accessibility checklist

- All interactive elements are real `<button>`/`<input>` elements.
- Tabs use `tablist`/`tab`/`aria-selected`; switches use `role="switch"` + `aria-checked`.
- HUD value buttons have explicit `aria-label` with the current value.
- Tray is `role="dialog"` with an accessible name; close button present.
- Colour is never the only cue: selected states are filled underlines with `aria-pressed`;
  switches state `ON/OFF`; risk has text.
- `:focus-visible` uses a light blue 2px outline.
- Minimum contrast: white on `--accent-fill` = 4.68:1; muted text on dark surfaces ≥ 4.5:1.
- Keyboard path: `M` Menu, `I` density, `Space` record when focus is not on a control,
  `Escape` cancels modal/tray/returns live.

## Updating the system

1. Change values in `src/styles.css` (tokens at top), then update this table.
2. If a new component/variant is accepted, add its API and usage here before reuse.
3. Keep new features within the mapped EOS M capability set. If ML cannot expose it, do not
   create a tile for it.
