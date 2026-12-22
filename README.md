# Video OS design — cinema-style menu study

Design repository for the video-only Magic Lantern settings menu and related
record-page explorations for the EOS M, EOS 70D, EOS 6D, and experimental
EOS 700D.

The active firmware implementation now covers **EOS 70D, EOS 6D, and
experimental EOS 700D** in
[`muen-labs/magiclantern-video-os-firmware`](https://github.com/muen-labs/magiclantern-video-os-firmware).
700D remains an experimental port; the 70D remains the primary design target.

## Current design

The clickable prototype lives in [`prototype/`](prototype/). Its default screen
is **VIDEO MENU**, the video-only settings menu in the regular camera-MENU
shape:

- icon tabs + numbered pages
- flat two-column rows (label | status)
- one inline choice menu at a time; other rows hide
- orange outline around the active item + dropdown
- rounded green vertical indicator on the selected option
- direct toggle switches for ON/OFF settings
- My Menu star tab of live shortcuts
- orange brand accent; Roboto Condensed Regular at 400, page numbers at 500

See [`prototype/VIDEO-MENU.md`](prototype/VIDEO-MENU.md) for the complete
ML-to-menu map, inclusion/exclusion rules, and the fastest 70D 1×3 test recipe.

![Video-only cinema-style menu](prototype/screenshots/v9-01-video-menu-record-format.png)

## Run

```bash
cd prototype
pnpm install
pnpm dev
# http://127.0.0.1:5173
```

Append `?experimental=1` to reveal experimental locked sensor modes.
`pnpm build` runs TypeScript plus the Vite production build.

## Other views

The prototype still includes the earlier **CONCEPT** (BMPCC-style record page),
**CAMERA 1:1**, **CAMERA HUD**, and **MENU STUDY** workspaces under its MODE
switch. Supporting design notes in this folder:

- [70D-video-ui-design.md](70D-video-ui-design.md)
- [BMPCC-UI-DIFF.md](BMPCC-UI-DIFF.md)
- [EOS-M-first-plan.md](EOS-M-first-plan.md)
- [LVGL-UI-ASSESSMENT.md](LVGL-UI-ASSESSMENT.md)

The firmware-side work (LVGL menu renderer, `mlv_lite` etc.) lives in the
`video-os-ui` branch of the Magic Lantern Simplified fork.
