# EOS M should be the first Video UI target

> **Direction update — 19 Dec 2026:** The first on-camera HUD trial froze during operation.
> The active direction now **keeps Danne's stock ML record screen and redesigns only the
> settings menu**. See `product/epics/eosm-video-os.md` and the settings-only Prototype 02
> in `video-ui/prototype/`. HUD, exposure-tray and custom recording-display ideas below are
> historical research unless explicitly said otherwise.

## Why EOS M moves to the front

The 70D is the camera already being used for raw video, but **EOS M is the better first product**:

- much larger active community and stronger YouTube/visual-demo reach;
- the original M is where M-Film was developed, so the custom 720 × 480 UI engine,
  palette handling, screen-ownership and key mapping are already proven on that exact body;
- Danne's EOS M raw-video builds are widely used and reported stable;
- touch-first fits the BMPCC-style HUD/adjustment-tray design better than a dial-first DSLR;
- a smaller, cheaper body makes it easier for viewers/testers to try the build.

70D remains the personal production camera and the second port. 700D shares much of the M's
platform but has M-Film's unresolved screen-glitch issue. 6D should come after those.

## What Danne has already proved

The linked thread, `topic=25781`, is the older **Danne's crop_rec_4k experiments for EOS M**.
The newer UX work described as "video first, but still Magic Lantern" is his **Crop mood**
fork (`magiclantern_hg_02`, released as `eosm crop mood tweaks`). Source was inspected from
`references/danne-magiclantern_hg_02/`.

His fork already gives us a large amount of the backend and interaction research:

- a stable EOS M raw stack: crop presets, `mlv_lite`, `mlv_snd`, `mlv_play`, `sd_uhs`;
- frequently used settings moved into the **Movie** ML menu tab;
- custom Movie entries for bit depth, shutter range, preset frame rate/aspect ratio and FPS
  modifier;
- custom physical-button assignments (SET, INFO, half-shutter, arrows);
- touch-display shortcuts for shutter exposure, aperture exposure, ISO exposure, false colour
  and the preset list;
- custom capture presets/modes already organised for video users.

This is important: **we do not need to rediscover EOS M raw recording or its controls.**
We should use Danne's proven backend and interaction lessons, and not present a renamed ML
menu as a new product.

## The gap is the product layer, not the recorder

Danne's UI is still recognisably Magic Lantern:

- it is a tree of ML menu pages and settings;
- its touch shortcuts reuse the ML menu/overlay language;
- the user still thinks in terms of ML tabs and options;
- it rearranges features rather than changing the operating model.

That is why it can be stable and still leave room for a video-first product. The proposed
Video OS keeps his backend but changes the model:

```text
Danne / ML backend             Video OS front end
-----------------             ------------------
mlv_lite recording      →     RECORD
crop presets/FPS        →     CAPTURE row + OFF-SPEED toggle
zebra, peaking, scopes →     MONITOR toggles
audio, gain/AGC         →     AUDIO
sd_uhs, card speed      →     MEDIA
raw pipeline + keys     →     stock ML record screen retained
```

Video Settings replaces only the menu surface: no ML tabs, no help pages and no path through a
generic settings tree. Danne's record screen, exposure HUD and recording feedback stay stock.
The 70D feature map in `70D-video-ui-design.md` is a content source of truth; the active
settings-only scope is defined in the epic.

## EOS M interaction model

Active (settings-only) direction — EOS M is **touch-first**:

- Danne's stock ML movie screen keeps its exposure HUD, overlays and record feedback;
- MENU opens a settings menu only from idle, with large touch targets and no tiny submenu
  arrows — the M has few physical buttons;
- MENU / CAMERA returns to the stock screen; Settings closes first if REC is pressed and is
  locked while ML is recording;
- use Danne's tested touch regions as the starting point; do not invent touch gestures before
  checking what ML receives on this body;
- keep the physical shutter/rec control and custom-button mappings available to ML.

The older touch-HUD and bottom-tray interaction model is archived in
`video-ui/prototype/legacy-v1/` for history.

The same five Dashboard tabs apply: **RECORD · MONITOR · AUDIO · MEDIA · SETUP**.

### EOS M-specific deltas

- It has a 3.5 mm stereo microphone input and built-in stereo mic, so basic AUDIO controls are
  relevant. It has no headphone output; hide headphone volume on this body.
- It has no built-in EVF and fewer direct controls; touch is the main route.
- Its raw presets and aspect-ratio choices are the EOS M/Danne set, not the 70D's. Preserve
  his validated capture presets behind a small curated CAPTURE row.
- SD-overclock options must be body-specific. Only show options the EOS M module and tested
  cards support; keep the same warning/restart treatment as the 70D.
- Keep the implementation as a module/fork so boot-time memory remains within the EOS M's
  known limit; M-Film's documentation found roughly 727 KB at boot for that body.

## Product path

1. **EOS M first:** a settings-only Video Settings menu built on Danne's raw backend, with
   Danne's stock ML record screen retained for every clip.
2. **70D second:** reuse the portable UI widget/state layer; adapt the camera glue and peva3
   backend. Add dial control and the 70D capture-preset list.
3. **700D third:** same sensor family as M/70D; first resolve display ownership rather than
   spending time on UI.
4. **6D later:** same front end, its own backend quirks and full-frame-specific presets.

Do not let the multi-camera roadmap dilute the first release. A genuinely clean, video-only
EOS M interface is a much better YouTube demo and a stronger first deliverable than a
partially polished UI on four bodies.

## Attribution / licence

Magic Lantern, M-Film's camera-side code, and Danne's fork are GPL-2.0. Reuse is compatible
with an open, GPL-2.0 Video OS, with credit. Coordinate with Danne before shipping a fork
that carries his changes; preserve his copyright notices and make the backend provenance
clear on the download page.
