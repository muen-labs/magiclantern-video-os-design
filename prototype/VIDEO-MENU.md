# 70D video-only menu — camera-style regular MENU layout

`src/components/CameraVideoMenu.tsx` is the full-screen video menu design. It uses the
same orange Camera pattern as the R5C regular MENU reference: icon tabs, numbered
pages, label/value rows, **direct toggles**, and one inline expanding accordion for
choice rows. Stills-only menu groups are not copied into this structure.

## RAW video / Screen Cropmarks redesign

- **Recording → RAW VIDEO** is deliberately four rows: RAW video toggle,
  Frame rate (24p/25p/30p only), read-only **Frame: Open gate3:2 · 1832 × 1222 px** (pixel dimensions in muted gray), read-only
  **Quality:14-bit lossless**. Output read-out is `1832 × 1222 · fps`.
- **Recording → ADVANCED RAW** keeps ML's legacy Sensor Mode, Resolution
  (13 widths incl.1832), Aspect ratio (18) and Data format (6) as overrides
  for experiments. They are not on the simple page. My Menu shortcuts still
  point at the same underlying values on the Advanced RAW page.
- **Screen → CROPMARKS** (monitor-icon tab, renamed from Monitoring; page1):
  4:3 cropmark, 16:9 cropmark, 2.39:1 cropmark each have `OFF / Red / Yellow / Green / Blue`;
  **3×3 grid** is a toggle. Colour labels/preview lines use those colours.
- **Preview cropmarks** shows the cropmarks full-screen over the live background,
  without menu chrome, with a "Screen only · never recorded" bar. Esc/Enter
  returns. The top-right X also opens the preview.
- The legacy Cropmarks toggle was removed from Scopes; this page is the single Cropmarks control. The cropmark layer is display-only (viewfinder composition). The recorded
  frame stays full open-gate1832×1222; crop later in post.
- On the 70D ML raw framing preview can redraw slowly for tall frames. This
  prototype uses a static mock preview; actual guide rendering should not go
  through ML's slow preview substitution — see the note below.

### Important70D preview-performance note

`mlv_lite.c: raw_rec_should_preview()` makes `Preview=Auto` pick ML's
"Framing" preview for a tall frame at full width: the condition
`res_x*9 < res_y*16` is true for open gate3:2 (1832×1222). That ML preview
substitution is the slow redraw. Choose **RAW video → Preview → Real-time**
(not Auto/Framing) if you must have Camera preview while shooting RAW; it
leaves Camera's preview in place. The guide controls above do not belong in
that preview-render path. Safest on-set option is to let the external monitor
draw its own OSD guides (zero camera work). A camera-side colour guide feature
would have to be a separate static overlay layer and be measured on the70D
before claiming it is fast; this is implemented in the React prototype only,
not yet ported to LVGL/firmware.

## What it contains

Seven tabs and **15 pages**: 79 rows are shown by default; overlay child rows appear while their parent toggle is ON, and3 Benchmarks rows appear while Benchmarks is ON. The latest RAW/Screen redesign is described in the first two table rows and the **RAW video / Screen guides redesign** section below. Paths below are relative to the firmware checkout
`/Volumes/External SSD/camera hacks/firmware/lvgl-videoos`.

| Camera-style tab | Pages | Source in the current 70D ML tree |
|---|---|---|
| **Exposure** | Exposure · Auto ISO / Override · HDR video | `src/shoot.c` Expo rows: White Balance, ISO, Shutter, Aperture, Expo. Lock, Expo. Presets, movie Auto ISO limits, A-ISO smoothness. `src/movtweaks.c`: Expo. Override, Gradual Exposure, Ramping speed. `src/hdr.c`: HDR video, ISO A/B. |
| **Look** | Image look | Camera Picture Style; `src/lv-img-engio.c` Movie/image fine-tuning: Vignetting, Black Level, Shutter fine-tuning. |
| **Recording / Media Setup** | **RAW VIDEO · ADVANCED RAW** · Aux · MLV Advanced · Movie Tools | `modules/raw_video/mlv_lite` RAW video rows: Resolution (12 ML widths plus the saved 1832 fine value), Aspect ratio (18 ML choices), Data format (6 ML choices), Frame Rate, Preview, Pre-record, Rec trigger, H.264 proxy, Digital dolly, Card warm-up, Use SRM memory, Small hacks, Show graph, Sync beep, Show EDMAC, Playback. `src/movtweaks.c` + `src/lens.c` + `src/bitrate.c`: REC key, Allowed actions, Require long press, Movie Restart, REC/STBY notify, Force LiveView, Shutter Lock, Movie Logging, Time Indicator. |
| **Audio** | MLV Sound | `modules/raw_video/mlv_snd`: Enable sound, Sampling rate, Audio delay. |
| **Screen** | **CROPMARKS · OVERLAYS · SCOPES** | Page1: view-only cropmarks4:3,16:9,2.39:1 (OFF/Red/Yellow/Green/Blue each),3×3 grid, **Preview cropmarks**. Page2 OVERLAYS: Global Draw, Zebras + its4 children, Focus peaking + Peaking threshold, Magic Zoom, Ghost image, Level Indicator. Page3 SCOPES: False color, Histogram + Histogram type, Waveform + Waveform size, Vectorscope, Spotmeter. |
| **Media & Playback** | Media | `modules/sd_clock/sd_uhs`: SD Frequency, Access Mode. `modules/bench/bench.c` Card Benchmarks behind a `Benchmarks` toggle: Quick R/W (1 min), Buffer R/W (5 min), Buffer write (inf); CF+SD is hidden on the single-slot 70D. `Playback` action from RAW video (`mlv_play`). |
| **My Menu** | Shortcuts | ML star tab (`ICON_ML_MYMENU`). Nine live shortcuts mirror the video-relevant starred entries in the user's `MENUS.CFG`: RAW video, Resolution, Aspect ratio, Data format, REC key, REC/STBY notify, Shutter fine-tuning, Global Draw, SD Frequency. |

### Interaction rules

- **Toggle rows** flip immediately: Zebras, Focus Peak, Magic Zoom, Histogram,
  Waveform, HDR video, Small hacks, etc. The switch is orange when ON.
- **Choice rows** open an inline drop menu in the right-hand value column.
  The label and current value never move. A continuous orange outline frames
  the whole item (label + current status) and the drop menu below the value.
  The menu is a single vertical column; the active option carries a green
  rounded indicator (not an orange fill). Choose a value and the menu collapses.
- While a choice is open, **all other rows on the page are hidden** and only
  the active field remains, as on the R5C. The parent row has no inline helper.
- ML-style helper text lives in the **bottom help bar**: it shows the help for
  the focused row (or the open choice) and turns amber for warnings.
- **D-pad interaction (keyboard on the web prototype):** ↑/↓ moves one
  cursor. The option row background and its rounded green indicator are both
  driven by that single cursor state and move together. Enter/Space applies;
  Esc/Backspace closes without applying. While a choice is closed, ↑/↓ moves
  the orange row focus, ←/→ changes page and Enter/Space opens or toggles.
  Pointer hover moves the same cursor state for mouse testing.
- The cursor option is marked by the simplified menu's **rounded vertical
  green indicator placed just outside the dropdown's orange left border**.
  The dropdown frame has 24px of left padding: its border extends left while
  the option text stays aligned exactly on the value-column x-axis. The
  option row (and therefore its bottom separator and hover background) spans
  the full inner width of that framed box, including the 24px inset.
  Option descriptions sit **inline to the right of the option label** at
  13px, not on a second line. There is no triangular arrow.
- Invalid choices still report their reason in the footer, even while the
  menu is open.
- The top tab icons are: video (Exposure), custom CP (Look), film
  (Recording / Media), volume-2 (Audio), tv-minimal (Monitoring), the Lucide Lab
  `card-sd` glyph (Media & Playback), and the star for My Menu shortcuts.
- **Action rows** execute on click. Playback is the example.
- **Tab icon** chooses the camera area; the active page number is white with a
  short orange underline and switches pages within it.
- **Orange** is the brand colour: active icon tab, active page number, focused
  row outline, dropdown outline and switch ON state.
- Black translucent layout sits over the dimmed LiveView image.

## Video filtering rules

Included: anything on the installed 70D that changes movie capture, exposure or
white balance, image look, MLV audio, video monitoring, movie-trigger helpers,
or the card interface used for movies.

Left out of this video menu:

- `Shoot`: bracketing, intervalometer, bulb timer, LCD/audio remote, motion detect,
  mirror lock-up, flash tweaks, still preferences, focus-stack helpers.
- Stills `Focus` entries: Trap Focus, AF patterns, focus stacking etc. (Follow/Rack
  Focus are already disabled on the 70D build.) Overlay focus aids such as Focus
  Peak and Magic Zoom are kept in **Monitoring**.
- `Prefs`/`Display` file-system, UI preferences and developer display diagnostics.
- `Modules`, `Debug`, `Scripts`, `Help`, `VRAM`, games, File Manager, bench/selftest.
- ETTR, automatic ETTR/autoexpo, deflicker, silent picture, dual-ISO, image naming,
  dot-tune, photo review and timelapse helpers are not in this pass: they are
  photo/time-lapse helpers rather than recording controls.
- `Card Spanning`: hidden by ML on the single-slot 70D.
- SD overclock is kept in **Media & Playback**, not under Prefs.

## Important limits of this first pass

- This is a **design prototype**. It does not yet read or write real ML config.
  Values are representative defaults, not a snapshot of the camera's current state.
- The rows cover the video-facing groups; deep numeric leaf controls (WB R/G/B
  multipliers and WBShift, ISO analog/digital components, full Magic Zoom geometry,
  histogram scaling/clip warning, every FEB/HDR sub-step, etc.) are not individually
  modelled yet. They remain in ML.
- The per-camera support guards still matter. Current firmware branch has no 70D
  `crop_rec` handler; the newer `crop_new` / Crop mood code is required for real
  1×3 and 1:1. Unverified sensor modes remain **visible but greyed/locked** for
  testing; only FULL WIDTH is currently selectable.
- Auto resolution is derived from sensor/frame/rate instead of exposing ML's 12-width
  list (640 through 5796). 24/25p: 1832×1024 (16:9), 1832×1221 (3:2), 1620×1215 (4:3);
  30p: 1600×900 / 1600×1067 / 1600×1200. 60p is only 16:9 line-skipped 1832×616.
- Audio on 70D: `CONFIG_AUDIO_CONTROLS` is disabled, so analog gain, digital gain,
  AGC, wind filter, mic power and headphone levels are Camera-owned settings, not
  ML rows. The Audio tab therefore contains the MLV `mlv_snd` controls.

## Fastest 1×3 test (70D)

The current `lvgl-videoos` branch cannot produce 1×3; use a 70D build with the
newer **Crop mood / crop_new** source (we have a copy at
`references/danne-magiclantern_hg_02`).

1. Set camera movie mode to **1080p 23.976p** (1×3 only works in the 1080p mode).
2. ML menu → Movie → **Crop mood** → 1×3 → Aspect ratio **16:9** → Preset **UHD** →
   Framerate **23.976** (25 fps also listed in this source).
3. In RAW video use the matching **1280×2160** resolution and lossless recording.
4. Roll 20–30 seconds, then inspect the MLV: raw **1280×2160**; a **3× horizontal
   desqueeze gives 3840×2160**. That is UHD pixel dimensions after desqueeze, with
   horizontal detail sampled from 1280 columns.
5. If it drops frames, lower bit depth first, then try SD Frequency 192/240 MHz.
