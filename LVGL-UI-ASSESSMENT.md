# LVGL UI branch — evaluation

**Repo:** [anibarro/magiclantern_simplified, branch `lvgl_ui`](https://github.com/anibarro/magiclantern_simplified/tree/lvgl_ui)  
**Inspected:** 19 Dec 2026, local clone `references/anibarro-lvgl-ui` (head `2bc9651`, 1 Dec 2026)  
**Status:** experimental ML branch, not merged into `dev`; user says it came from the official ML Discord.

## What it is

A module/renderer that replaces how ML's **existing** menu is drawn using LVGL. The menu model
and controller in `src/menu.c` remain; menus, navigation, buttons, editable values and
module-added entries keep working. On non-touch and touch cameras the same ML key events
drive it.

- Runs on physical **EOS M, 6D and M50** (per its README/design note, 30 Nov 2026).
- GPL-2.0; LVGL is MIT; Montserrat font is OFL.
- Needs a core rebuilt from the same branch: `menu_renderer` hooks plus matching
  `autoexec.bin` and `<CAM>.sym`.
- Ship `ML/modules/lvgl_ui.mo` and `ML/SETTINGS/lvgl_ui.en`. Delete the `.en` to restore the
  classic menu. Rough cost quoted by the README: 117 kB code, 13 kB data, 40 kB heap.
- It is not merged to ML `dev`; its own design note says parts were LLM-written and expects
  human review per `LLM_POLICY.md`.
- Still a conventional ML menu: seven visible tabs in the host test, orange pill selection,
  dense rows. The renderer is the foundation, not our completed Video OS design.

## Host rendering (no camera, no ROMs)

`modules/lvgl_ui/host_test` builds the real module code with LVGL against stubs and renders
37 menu states to 720 × 480 PPMs. We ran it in the Linux Docker container (macOS ld lacks
GNU `--wrap`). LVGL must be fetched once with `./fetch_lvgl.sh`; build-time fonts need
`python3-pil`.

Outputs were copied to `references/anibarro-lvgl-ui/screenshots-host/`:
`raw/*.ppm`, converted `*.png`, and `contact-all.jpg`. That means visual iterations can be
tried and inspected entirely on the Mac, without needing the camera ROM dump or QEMU.

Example: `01_overlay.png` (Overlay tab, 720 × 480).

## QEMU boot confirmed (19 Dec 2026)

We built this branch's EOS M core with `CONFIG_QEMU=y` and its `lvgl_ui` module,
written the FAT32 boot flags (`EOS_DEVELOP` at boot-sector offset `0x47`,
`BOOTDISK` at `0x5C`), wrapped the card in an MBR partition, and booted the
qemu-eos v4.2.1 EOS M model with the clean `ROM0.BIN`/`ROM1.BIN` (three GDB
patch words applied to a copy of ROM1) and `SFDATA.BIN`.

The actual ML first-run page and the LVGL-rendered Expo page appeared in
`screendump` captures. They are in `references/qemu-shots-lvgl/`:
`01-ml-first-run.png`, `02-lvgl-expo.png`.

This validates a no-camera loop for visual work: edit the branch, rebuild, boot
the virtual card, and capture 720 × 480 frames. QEMU still cannot verify real
sensor/LiveView/recording behaviour.

## Why this looks like the stronger base for Video OS

1. **Settings-only scope matches.** It changes the menu renderer, not the recording path,
   live view or Camera GUI screen ownership. Our earlier dangerous HUD work is not involved.
2. **It keeps ML's proven state machine.** Every menu entry's callbacks, dependencies,
   warnings and submenus remain; redesign can be a presentation change first.
3. **Real framework instead of hand-laid rectangles.** Flex, labels, tabs, bars, switches
   already exist; the renderer converts to the EOS M 8-bit palette.
4. **Fast iteration route already works.** The host test rendered 37 frames, without camera
   or QEMU. QEMU is still useful for integration but no longer blocks visual design.
5. **Portable.** One module covers EOS M, 6D and M50 already; better start for later bodies.

Trade-offs: experimental branch; no 5-tab IA yet (ML menus drive the tab list); needs core
rebuild; memory headroom fine for EOS M but not low-memory cams; UI still looks like a
technical settings list until our visual layer changes that.

## Recommendation

Make the LVGL UI branch the **primary design base**, keep the FilmGate fork for its crop
presets and IR-remote work as reference (or selectively port those ideas). First design pass:
theme tokens in LVGL + reduce/organize the top tabs and row language toward Prototype 02,
checking every step with the host-test renders. Then use QEMU/physical camera only for
integration and stability checks.

We have not yet created a fork of this second project; awaiting the user's go-ahead to make
it the base (and decide whether to keep the FilmGate fork too).
