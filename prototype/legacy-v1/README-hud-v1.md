# EOS M Video OS — React prototype

An interactive design prototype for a video-only, BMPCC-inspired interface on the Canon EOS M.
It runs at the camera's real **720 × 480** design resolution and is scaled up for easy review.

This is the **M0 design surface**. It does not talk to Magic Lantern yet; camera values and
card figures are illustrative. The next milestone is the on-camera shell on Danne's EOS M
source, using the same interaction model.

![HUD over the forest preview](screenshots/01-hud-forest.png)

## Run it

```bash
cd video-ui/prototype
pnpm install
pnpm dev
```

Open the printed local URL (normally `http://127.0.0.1:5173`).

Production check:

```bash
pnpm build
```

## Try these

- Click any HUD value (`FPS`, `SHUTTER`, `IRIS`, `ISO`, `WB`) to open its adjustment tray.
  Pick a preset, drag the slider, or use the −/+ steps. The preview brightness responds to
  ISO, aperture and shutter changes.
- **MENU** opens the Dashboard. **MENU** again / **LIVE** returns to the image.
- **REC** toggles recording: red frame, pulsing red dot and running timecode. RECORD and
  MEDIA controls lock while recording.
- **INFO** cycles HUD density: `Full → Minimal → Clean`. When Clean and recording, only a
  small REC/time pill and the red frame remain.
- In **RECORD**, turn **OFF-SPEED** on and click the target value to cycle it; the status
  line changes from `23.976p` to `23.976p → 29.970`.
- In **MONITOR**, switch on **GUIDES**, **FOCUS PEAK**, **HISTOGRAM**, **WAVEFORM** and
  **VECTORSCOPE** and return to Live. These render representative overlays over the scene.
- In **MEDIA**, select **160 MHz**. The confirmation explains the restart/risk; applying it
  shows the persistent `RESTART REQUIRED` notice. `SDR104 / SDR50` is under Access Mode.
  The 192/240 MHz choices are deliberately absent.
- The header's **Forest / Ridge** switch lets you judge HUD contrast on a dark and a bright
  photograph.

Keyboard for design review: `M` Dashboard, `I` HUD density, `Space` REC, `Esc` close tray /
back to Live. When a button has focus, its normal Space activation takes precedence.

## State and interactions

All state is local React state in `src/App.tsx`. Nothing is persisted between reloads.

The mock state covers:

- exposure: FPS, shutter, iris, ISO, WB Kelvin + tint
- capture: EOS M-family label placeholders (to be replaced with Danne's validated EOS M list
  in M2), raw quality, off-speed target, pre-record
- monitoring: raw preview mode, eight overlay toggles, HUD density
- audio: MLV audio enable, sample rate, input, analog gain, AGC, wind filter, delay
- media: SD interface standard / 160 MHz, restart requirement, access mode, simulated buffer
  and dropped-frame status
- setup: HUD density, dimming, touch feedback, REC tally, reset

The capture card labels, capacity, remaining time, measured write speed, audio levels and
buffer figures are design-placeholder values. They are not claims about EOS M performance.
Use `references/VIDEO-UI-REFERENCES.md`, `src/model.ts`, and the M2 adapter step for the real
backend values.

## Project shape

```text
src/
  App.tsx                  prototype page, state, keyboard, timer
  model.ts                 typed settings + mock options
  styles.css               design tokens and all component styles
  components/
    LiveView.tsx           preview image, exposure response, guides/scopes
    Hud.tsx                live HUD and recording states
    AdjustmentTray.tsx     bottom in-place adjustment surface
    Segmented.tsx          two-to-six option horizontal selector
    ToggleCard.tsx         switch tile
    Dashboard.tsx          five-tab container and live return
    tabs/                  RecordTab, MonitorTab, AudioTab, MediaTab, SetupTab
  assets/                  two preview photographs
screenshots/               captured reference states from the prototype
DESIGN.md                  visual system and component contracts
```

## Design rules in one place

1. The image is the primary surface; HUD and tray never replace it for exposure changes.
2. Blue is selection/focus. Red is recording. Amber is risk/restart. Nothing else uses those
   colours decoratively.
3. No photo features, no ML tabs, no module list, no settings tree.
4. Touch targets stay large for the 720 × 480 display; the whole UI is legible at 1×.
5. Features the EOS M does not have are omitted, not greyed out. See the feature map in
   [`video-ui/EOS-M-first-plan.md`](../EOS-M-first-plan.md) and the 70D analysis for the
   equivalent reasoning.

## Preview photograph credit

The live-view backgrounds are Unsplash photographs used as sample imagery:

- forest: `photo-1441974231531-c6227db76b6e`
- ridge: `photo-1470071459604-3b5ec3a7fe05`

They ship only as prototype scene backgrounds and are not part of the camera UI itself.
