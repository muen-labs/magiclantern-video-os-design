# EOS 70D Video UI — feature map and layout

**Purpose:** a video-only interface for the EOS 70D, using Magic Lantern's existing raw-video
backend and hiding everything a still photographer would normally see.

The design target is **BMPCC 6K Pro**, not the R5 C. The R5 C's VIDEO mode is a deep
settings system; the Pocket is a control surface. We should borrow the Pocket's *information
hierarchy*, not its pixel layout: the 70D screen is only 720 × 480 and most of its controls are
physical.

## What I inspected

- Camera **EOS R5 C Advanced User Guide (VIDEO edition)**, v2.1, firmware 1.1.4.1. The VIDEO
  menu structure is on pp. 193–205; recording HUD on pp. 51–61; status screens on pp. 206–215.
- Blackmagic's official **Blackmagic OS** page and its HUD / Dashboard images for the Pocket
  Cinema Camera.
- The 70D's own `peva3/magiclantern_70D` source: `mlv_lite`, `crop_rec`, `mlv_snd`,
  `fps-engio.c`, exposure/monitoring code, and `sd_uhs`.

Reference files are under `references/r5c/` and `references/bmpcc/`.

## 1. What the two reference cameras actually do

### R5 C VIDEO mode

The R5 C switches to a full Cinema EOS menu system when the power switch is moved to VIDEO.
Its top-level menus are:

- **Camera Setup** — iris, shutter mode, ISO/gain, white balance, focus, IS, lens correction,
  anamorphic, image stabilisation, etc.
- **Custom Picture** — BT.709 Wide DR, C-Log 3, PQ, HLG, looks.
- **Recording/Media Setup** — sensor mode, system frequency, main recording format, bitrate,
  resolution, frame rate, special recording modes, proxies/sub-recording, metadata.
- **Audio Setup** and **Monitoring Setup**.
- **Assistance Functions** — focus aids, peaking, false colour, zebra, waveform, markers.
- **Network Settings**, **Assignable Buttons**, **System Setup**, **My Menu**.

It is excellent for completeness. It is also the opposite of a small-screen, quick-shooting
interface: the settings are spread over long lists and pages.

### BMPCC 6K Pro

The parts worth copying:

1. **The picture is the interface.** Exposure stays visible in a persistent HUD over LiveView.
2. **The important values are always present.** On the Pocket that is FPS, shutter, iris,
   timecode, ISO, WB/tint and battery. A tap highlights one value without leaving the image.
3. **Adjustment happens in a bottom tray.** The selected value opens a horizontal list of
   useful presets plus a slider. The image remains visible above it.
4. **A small set of dashboard tabs for less frequent changes:** RECORD, MONITOR, AUDIO, SETUP
   (plus PRESETS and LUTS on the Pocket).
5. **Choices are shown as large segmented buttons**, not nested lists. The selected choice is
   filled, with a thin bright accent. The rest of the UI is quiet, dark and largely monochrome.
6. **Stable order.** Every parameter is always in the same place.

The Pocket's HUD and dashboard are touch-first. The 70D implementation should work with the
joystick/buttons/dials first and treat the touchscreen as an optional bonus.

## 2. R5 C settings → what the 70D can actually expose

Legend: **Yes** = ML already exposes it; **Partial** = possible with limits or experimental
code; **No** = out of scope for the first build.

| Area | R5 C VIDEO menu | 70D + Magic Lantern reality | UI decision |
|---|---|---|---|
| Iris | Iris mode, increment, fine increment | ML `Aperture` / Camera lens aperture, chipped lenses only | **Yes** — main HUD value |
| Shutter | Speed, angle, clear scan, slow, off | ML shutter speed and equivalent angle display; no clear-scan or full Cinema shutter modes | **Partial** — show `1/48` with `180°` equivalent; do not expose Clear Scan |
| ISO / gain | ISO/gain, base ISO, presets, limits, fine steps | ML / Camera ISO controls plus ML digital-ISO tweaks; different range from R5 C | **Yes** — main HUD value; advanced ISO options under a submenu |
| White balance | AWB, preset, Kelvin, tint, custom | ML Kelvin, G/M and B/A shift, custom multipliers | **Yes** — show `5600K`, open Kelvin + tint together |
| AF modes / tracking | Continuous AF, face/eye detection, AF speed/response, tracking priority | Camera owns live-view AF; ML does not give a clean equivalent control surface for all of this | **No parity** — show AF/MF state; leave focus acquisition to Camera/half-shutter |
| Lens IS / digital IS / anamorphic | Many camera-side controls | Lens switch handles optical IS; no useful ML equivalent for the rest | **No** — omit the group |
| Custom Picture / log / looks | C1–C20, C-Log 3, PQ, HLG, look files | Raw video bypasses picture styles; 70D has no Cinema EOS custom-picture system | **No** — omit completely; raw is graded later |
| Recording format | RAW HQ/ST/LT, XF-AVC, MP4, HDMI RAW | `mlv_lite` records raw into MLV; no codec picker | **Yes, but one format:** `RAW · MLV` |
| Sensor mode | Full Frame, Super 35, Super 16 | `crop_rec` presets, not equivalent sensor modes | **Partial** — expose the actual 70D crop presets, with honest labels |
| Resolution / bit rate | Long list, coupled to sensor/format | MLV raw width, fine width, aspect ratio; feasible modes are hardware-limited | **Partial** — start with known-good combinations; hide impossible choices |
| Project frame rate | 23.98/24/25/29.97/50/59.94 etc. | Camera video mode is the base; ML FPS override changes sensor rate | **Partial** — separate *Project FPS* from *Off-speed* |
| Off-speed / slow-fast | S&F up to 180 fps, separate mode | ML `FPS override`: 0.15–70 fps depending body/result, with aperture/exposure side effects | **Partial** — show as `OFF-SPEED`, with warnings |
| Raw quality | RAW HQ/ST/LT | 14-bit, 12-bit, 10-bit uncompressed; 14/12-bit and 11…8-bit lossless | **Yes** — map to a simple quality row |
| Pre-record | Pre-recording mode | MLV pre-record | **Yes** — under RECORD, not in the HUD |
| Proxy / sub-recording / relay / double slot | Many options | 70D has one SD slot; no equivalent stack | **No** — omit |
| Interval, frame recording, time-lapse | Dedicated modes | Not a clean MLV raw equivalent in this stack | **No** — omit from v1 |
| Timecode / slate / metadata | Extensive | No SMPTE timecode I/O, no R5 C-style slate; MLV keeps basic metadata | **No parity** — elapsed record time only |
| Audio | 4-channel, multiple inputs, phantom, separate gains, low-cut, etc. | ML / Camera 70D audio: two channels; analog gain, AGC, input, wind filter, mic power, headphone; `mlv_snd` enable/sample rate/delay | **Partial** — build an AUDIO tab from what exists |
| Raw preview | Not applicable in the same way | `Auto`, `Real-time`, `Framing`, `Frozen LV`; high-res crop modes can have broken/cropped preview | **Yes** — first-class setting in MONITOR |
| Zebra / false colour / histogram / waveform / vectorscope | In Assistance Functions | ML has all of these; see below | **Yes** — simplified toggles plus advanced options |
| Focus peaking / focus guide / magnification | Yes | ML has Focus Peak and Magic Zoom; no exact Focus Guide equivalent | **Partial** — expose peaking + Magic Zoom |
| Frame guides / grids / safe areas | Very extensive | ML `cropmarks` overlays exist, but far less customisable | **Partial** — basic guides only |
| 3D LUT preview | Yes | Not present in this ML stack | **No** — omit LUTS tab |
| External monitor routing / clean feed | Independent LCD/HDMI/VF options | Not available as a clean independent output stack | **No** — internal LCD only |
| Network / FTP / browser remote | Yes | Not part of this build | **No** |
| Fan / power / card W-Fi / GPS | System Setup | No active-cooling controls; irrelevant or unavailable | **No** — only battery/temperature status |
| Assignable buttons / My Menu | Yes | Not a one-to-one system; our UI owns the keys | **No** — replace with this UI's own control map and later presets |

### The useful 70D-only feature R5 C does not give us this way

**SD interface overclocking.** This is part of the 70D build, not a cinema-camera feature.
In `peva3/magiclantern_70D`, `sd_uhs.c` restricts the 70D to:

- `OFF`
- `160 MHz` — the source describes this as about **70 MB/s on 70D (stable)**
- `192 MHz` and `240 MHz` are explicitly disabled for 70D: marked unsafe, may corrupt data

There is also an `Access mode` choice (`SDR50` / `SDR104`, default SDR104) and the setting
needs a camera restart to apply. The module's own update can report that the SD fell back to
Camera's safe mode (about 48 MHz / 21 MB/s).

This belongs on the **MEDIA** screen, not inside a debug menu. It needs a confirmation prompt
and a persistent `Restart required` flag. Never make it changeable during recording, and never
show the unsafe speeds on a 70D.

## 3. Proposed screen architecture

There are only two levels: **Live HUD** and **Dashboard**. Nothing deeper than a value tray
unless it is genuinely an advanced option.

### A. Live HUD — the normal shooting screen

Keep the image big. The HUD is thin, static and does not animate during recording.

```text
┌─────────────────────────────────────────────────────────────────────┐
│ RAW 1920 · 24.00p              00:00:00:00             83%  43°C   │
│  24.00p      1/48        f/2.8       400        5600K      ● REC    │
│  FPS         SHUTTER     IRIS        ISO        WB                  │
│                                                                     │
│                                                                     │
│                     LiveView / RAW preview                          │
│                                                                     │
│                                                                     │
│  Q  Dashboard                        INFO  HUD        SET  Adjust   │
└─────────────────────────────────────────────────────────────────────┘
```

- The format line is status, not a menu. If a crop or off-speed override is active, it is shown
  here in the actual selected values.
- `FPS / SHUTTER / IRIS / ISO / WB` are selectable. The chosen one can be adjusted in place
  without leaving LiveView.
- Time becomes a red elapsed timer while recording. The red record dot and optional border are
  enough; avoid large animated elements.
- Hint text fades after the first few seconds of input.
- On a small 720 × 480 screen, use two HUD rows and larger type rather than all six values on
  one row.

**Adjustment tray** (up from the bottom, image remains visible):

```text
┌─ ISO ───────────────────────────────────────────────────────────────┐
│  200       400      [ 800 ]      1600       3200       6400         │
│  ─────────────────────●───────────────────────────────────────      │
│                    ◀ 800 ▶                                          │
└─────────────────────────────────────────────────────────────────────┘
```

Only the selected item uses the blue accent. Values come from the backend; unsupported or
unavailable choices are hidden, not shown greyed-out as a permanent tease.

### B. Dashboard — Q / MENU

Five tabs, in the Pocket's order as closely as possible:

```text
 RECORD    MONITOR    AUDIO    MEDIA    SETUP
 ───────
```

The **MEDIA** tab is the one addition to the Pocket's order. On this camera, SD speed and
remaining raw capacity are important enough to be one tap away.

#### RECORD

Group fields the way a cinematographer thinks, not the way ML's modules are organised:

1. **CAPTURE** — a short row of validated 70D capture presets. These are combinations of
   camera movie mode + crop sensor readout + raw width/frame rate. This is where the user picks
   a *look/crop* such as normal 1080p raw or a crop preset. It should not be a raw dump of
   `crop_rec` strings.
   - Examples present in the peva3 `crop_rec` source include `1920 1:1`,
     `1920 50/60 3x3`, `1080p45/1040p48 3x3`, `3K 1:1`, `UHD 1:1`,
     `4K 1:1 half-fps`, and `3K 1:1 centered x5`.
   - Several are explicitly noted as **preview broken** or **cropped preview** in the source.
     Show a small `PREVIEW` warning on those presets and keep the actual raw preview mode
     separate.
   - **Do not hard-code marketing resolutions until each combination is measured on the
     camera.** The UI should read the selected raw width/height and actual FPS from the
     backend.
2. **PROJECT FPS** — the playback/normal rate (Camera base, e.g. 24/25/30/50/60 depending on
   selected video mode/region).
3. **OFF-SPEED** — off, or an FPS-override target. Show `24 → 30` style text and a small
   warning icon. ML's own help says FPS override disables sound automatically and alters
   shutter speeds. Never silently combine it with normal audio.
4. **RAW QUALITY** — a segmented row:
   `14-bit lossless` · `12-bit lossless` · `11…8-bit lossless` · `14-bit` · `12-bit` · `10-bit`.
   Put the rarely needed variants under ADVANCED if the row becomes too wide.
5. **PRE-RECORD** — simple On/Off plus memory length. Advanced/timing submenu only if needed.
6. **ADVANCED →** — raw width/fine adjustment, aspect ratio, pre-record details, rec trigger,
   card warm-up, SRM memory, small hacks, graph, sync beep. These stay out of the main flow.

No codec picker: the format is always raw/MLV. No bitrate slider, no proxy/sub-record options,
no still-photo quality settings.

#### MONITOR

This is where the excellent BMPCC-style monitoring toggles live.

1. **RAW PREVIEW** — `Auto` · `Real-time` · `Framing` · `Frozen LV`. Explain in one line:
   - Real-time = Camera LiveView, colour and speed, framing not always exact.
   - Framing = slow, low-res, correct framing.
   - Frozen LV = best speed, uses Framing when Global Draw is on.
   - Auto = ML chooses.
2. **HUD** — `Full` · `Minimal` · `Clean`.
3. **Overlay tiles** — large toggles, each opening its own short options tray when selected:
   - Zebra (`On/Off`, thresholds)
   - Focus Peak (`On/Off`, colour/threshold only in submenu)
   - Magic Zoom (`On/Off`, size/position only in submenu)
   - False Color (`On/Off`, palette in submenu)
   - Histogram
   - Waveform
   - Vectorscope
   - Guides/crop marks
   - Spotmeter / level indicator if wanted later
4. Show only a few at once on the 720 × 480 screen. If scopes and guides are on, the HUD should
   automatically go Minimal and the user should be able to turn them off with one action.

**Important:** `mlv_lite`'s Framing preview requires ML Global Draw to be on. Do not copy
M-Film's blanket "disable ML overlays while my UI is active" hook. Separate *ML's clutter*
from *the raw preview* and suppress only the former.

#### AUDIO

Only the audio this camera can actually do:

- MLV sound: `Off/On`
- Input: internal, external, stereo, etc. as exposed by the 70D audio backend
- Analog gain and digital gain (digital gain is a last resort / monitoring aid)
- AGC: off by preference, toggle present
- Wind filter
- Mic power (internal mic may require it)
- Headphone volume
- Sample rate: `96 / 48 / 44.1 / 22 / 11 / 8 kHz`
- Audio delay: advanced, experimental (frame delay)

Always show left/right bars on this screen. The HUD may show a slim stereo pair at the edge if
the user enables it in MONITOR. Do not invent 4-channel/XLR/phantom controls.

#### MEDIA

This is the storage and SD-overclock screen.

- Card name/capacity/free space and estimated remaining raw time.
- Current measured raw write speed; `Benchmark` action if it is safe to run while idle.
- **SD interface:** `Standard` / `160 MHz (overclock)`.
  - Supporting text: `70D: ~70 MB/s at 160 MHz. Requires restart. May risk card data.`
  - Destructive-ish action warning: tell the user to copy/back up clips first, and do not let
    it run while recording or while the buffer is active.
  - After change: persistent `Restart to apply` badge.
  - Advanced: `Access mode: SDR104 (default) / SDR50` for cards that need it.
  - Do not show 192/240 MHz on 70D. The backend disables them for safety.
- Buffer state / overflow warning. During recording this is also visible in the HUD if it goes
  unhealthy.
- Advanced: card warm-up (applies at next startup), autotune/benchmark, maybe raw graph
  diagnostic. No card formatting in v1.

#### SETUP

Keep this boring and small:

- LCD brightness / screen dim timeout (whatever ML can control cleanly on this body).
- HUD opacity or safe-area style if implemented.
- Button hints On/Off, beep On/Off.
- Save / reset UI settings; later, named capture presets.
- Diagnostics: debug log on/off, firmware/ML version, temperature, battery detail.

No network, GPS, date/language, fan, custom buttons, still-photo setup. Those belong to
Camera's systems and are clutter for this product.

## 4. Hiding stills

There are three layers:

1. **The UI never contains still-photo concepts.** No photo quality, metering modes, drive
   modes, playback of JPEG/CR2, picture styles or stills exposure modes.
2. **Gate on movie mode.** The Video OS is active only when the camera is in movie/movie-LV
   mode. Outside it, show a single full-screen gate such as `VIDEO MODE ONLY — turn the mode
   dial to the movie position`, not the normal menu. Never let MENU fall through to Camera or
   ML menus. Half-shutter and the shutter/rec button keep their record-related job.
3. **Playback and capture stay video-only.** PLAY opens MLV clips (or is disabled until we can
   hide Camera's photo playback); the release button only starts/stops raw recording. Nothing
   should write stills.

Limits: ML loads after Camera has already drawn its boot splash. You cannot hide the first
moment of Camera's startup screen without a much deeper firmware replacement. “Video only” here
means the UI and available actions, not erasing still hardware support from Camera's firmware.
Also, never change the mode dial while recording; stop first.

## 5. Controls

Design for the physical controls; optional touch is a bonus.

- **Live HUD:** joystick/left-right selects a value; main/top dial changes it; SET opens the
  detailed tray if more precision is needed.
- **Q:** open Dashboard at the last tab. **MENU:** open Dashboard at RECORD.
- **INFO:** cycle HUD density.
- **CANCEL / half-shutter:** leave a tray/dashboard; half-shutter retains its existing focus
  and raw-preview override behaviour rather than being stolen for navigation.
- **Shutter/rec:** start/stop raw exactly through the existing MLV path.
- **Top and back dials:** keep their ML/Camera exposure assignments where possible so the UI
  does not become a second, conflicting exposure controller.
- Do not rely on touch-only gestures. BMPCC's one-tap HUD is the hierarchy to copy, not its
  swipe/drag gestures.

## 6. Why this layout fits ML better than R5 C's

- R5 C is organised by **feature categories**, because it has hundreds of settings.
- The 70D should be organised by **frequency of use**:
  1. Exposure, already on the image.
  2. Capture mode for this clip.
  3. Monitoring to see it.
  4. Audio.
  5. Storage health.
  6. Deep settings.
- Everything that is genuinely ML-only/experimental — crop presets, off-speed FPS, SD
  overclock — is given a clear home and an honest warning, rather than being made to look like
  native Cinema EOS behaviour.

## 7. Build order

1. A headless `video_state` layer: read/write existing ML variables and settle on a validated
   list of capture presets. Prove raw start/stop and state reporting on the 70D.
2. Live HUD + record indicator. No full screen takeover in movie LV until it holds the display
   reliably.
3. RECORD and MEDIA screens (including SD overclock, behind a confirmation).
4. MONITOR overlay toggles, carefully preserving ML raw preview.
5. AUDIO, then SETUP.
6. Stills gate and non-movie-mode hardening; long recording tests, LCD sleep/wake, dial moves,
   buffer warnings, card-overclock restart flow.

