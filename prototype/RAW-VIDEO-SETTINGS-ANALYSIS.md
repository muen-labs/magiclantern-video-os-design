# 70D ML RAW video — settings table analysis

Working notes for turning ML's RAW video screen into something a camera user can
reason about. This is analysis only; no menu change is implied yet.

**Basis:** `mlv_lite` in the installed `video-os-camera-menu` branch, stock 70D
full-width 3×3 readout, `FULL WIDTH` sensor mode. Crop-mood/crop_rec
high-resolution presets are a different branch and are **not** assumed here.

Confidence labels used below:

- **Measured** — seen in real 70D MLV clips already inspected in this workspace.
- **Code** — calculated straight from `mlv_lite.c` / `raw.c`.
- **Needs camera test** — plausible, but not proven on this 70D.

## 1. The short version

ML asks for three separate things: **width**, **aspect ratio**, and **data
format**. Height and effective crop are consequences, but ML displays them as
if they were independent choices. That is the main reason the screen feels
technical.

- **12 width presets** (640…5796), plus hidden 16-pixel fine-tuning. At the
  measured full-width 1080p 24p mode, only 640, 960, 1280, 1600 and the
  fine-tuned maximum 1832 fit. The eight presets from 1920 to 5796 are above
  the live limit and should not be offered as ordinary choices in this mode.
- **18 aspect ratios**. At width 1832 the sensor gives at most 1222 lines
  high. Ratios taller than 3:2 (4:3, 1.2:1, 1.175:1, 1:1, 1:2) get clamped to
  about 1832×1222 — the menu may say "4:3" while producing ~3:2. To really get
  4:3 you have to lower the width; e.g. 1600×1200.
- **6 data formats** mix three different concepts: uncompressed vs lossless,
  14 vs 12 vs 10 bits, and automatic 11…8-bit for higher ISO. Most people
  want one quality answer, not a compression lecture.
- **"Resolution" is a raw sensor readout width, not the finished video
  resolution.** 1832×1030 at 16:9 is ~1.89 MP: 1080p-class, but not
  1920×1080. Height is derived from width and aspect ratio.
- **The 1.61× figure is an effective focal-length multiplier, not a switch.**
  The 70D is APS-C; ML computes approximately `1.62 × (5472/3) / width`.
  Narrowing the readout climbs toward 1.84× (1600) or 2.30× (1280) and reduces
  the field of view. It is a trade-off to show, not a setting to pick.
- **Frame rate is owned by the camera movie mode**, not by the ML RAW rows.
  The 70D has 1080p24/25/30 and 720p50/60, with no 1080p60. A camera-style
  screen should display the current Camera mode, not pretend 60p is available
  at every width/aspect.

## 1a. Native modes, "1080p", and open gate — terminology check

- Camera's own movie modes on the 70D are 1080p at 23.976/25/29.97 fps and
  720p at 50/59.94 fps (plus the small 640×480 mode). That short list is the
  camera-user mental model.
- Camera's H.264 **1080p** mode writes 1920×1080. ML RAW does **not** pad up to
  that: the verified 16:9 RAW maximum is **1832×1030**, about 1.89 MP. It is
  1080p-class, not literally 1920×1080. It is still a full-width 3×3 readout,
  not an extra "1.6× crop mode".
- The **1.61×** is the normal APS-C focal-length multiplier (70D sensor is
  5472×3648, Camera's crop factor ~1.6). ML reports it more precisely from the
  current sampled width. Narrowing the RAW width below the full-width readout
  raises the multiplier (1.84× at 1600, 2.30× at 1280). So: 1.61× = normal
  70D field of view, not a penalty invented by ML RAW.
- **3:2 at 1832×1222 is the open-gate mode.** It uses the full sensor shape
  (5472×3648 ÷3 is about 1824×1216; active-area rounding gives 1832×1222),
  just at 3×3-binned resolution. It is the natural "record everything the
  sensor sees, choose aspect in post" choice. 16:9 is the same readout with
  rows cropped to 1030. This is a better name than "3:2 photo".
- **4K / 5.5K are not ordinary stock 70D modes.** The installed branch's
  stock `mlv_lite` tops out around 1832 wide. Experimental 70D `crop_rec`
  forks list names such as `1:1 UHD` (3840×2160, often preview-broken),
  `4K 1:1 half-fps`, `3K 1:1`, and `1x3 5.5K`. The last stores roughly
  1832×1816 and is meant to be stretched 3× horizontally to ~5.5K wide — an
  anamorphic research mode, not a plug-and-play 5K setting. Their advertised
  "K" is a readout/geometry label, and many are short-take experiments. Keep
  them out of the simple camera-like menu (and out of the stock 70D list until
  a crop build is deliberately chosen).

## 1b. Evidence from the recordings already on this card

The mounted 70D card has 21 `.MLV` files. I read their MLV headers (read-only)
and checked the video frame numbers in the longest files. Everything below is
measured, not the 60% compression guess in the estimate tables.

| Clip | Stored format | Actual frame | Video frames | Single-file duration | Average stream incl. overhead |
|---|---|---:|---:|---:|---:|
| M20-0243 | **14-bit lossless**, LJ92, bpp14 | **1832×1222** | **1085** | **45.3s @23.97p** | **54.6 MB/s** |
| M19-0323 | 14-bit lossless, LJ92 | 1832×1030 | 557 | 23.2s @23.97p | 42.8 MB/s |
| M19-2346 | 12-bit uncompressed | 1832×1220 | **1800** | **75.1s @23.97p** | **80.6 MB/s** |
| M19-2335 | 12-bit uncompressed | 1832×1028 | 1106 | 46.1s @23.97p | 68.1 MB/s |

The checked video frame numbers are consecutive (0 → last, zero gaps). M20-0243
is the actual open-gate maximum: one file on this card contains 1085 sequential
video frames (45.3s) at that setting. This proves a45s take, not infinite
recording headroom. The 12-bit-uncompressed long take proves the card can sustain
about81 MB/s. There is no30p file yet: all21 clips are23.97p.

This supports the shooter default below. A30p open-gate14-bit-lossless stream
would be about 2.279MB/frame ×29.97 = **~68MB/s** using M20-0243’s measured
frame size — below the81MB/s the card has already sustained. That is promising
but still needs one real30p confirmation because camera processing/FPS limits
are separate from raw write throughput.

## 1c. Agreed shooter-first menu: one decision, no aspect trap

The shooter priorities settle the earlier questions: **best quality + stability,
no pixel/crop decisions, crop in post**.

- **Frame is always Open gate3:2 at maximum full width:1832×1222.**
  There is no Widescreen/Cinema/4:3 option in the main screen. At a fixed width
  these only delete sensor rows; they do not add horizontal pixels. 16:9 at
  1832×1030 is a subset of the3:2 open gate and can be cropped in post.
- **Quality is always14-bit lossless.** It preserves the full14-bit data like
  uncompressed14-bit but writes smaller frames. ML itself defaults to it. The
  uncompressed14-bit mode has no quality advantage and a heavier stream.
- **Frame rate is the only primary picker:24p,25p,30p.** These map to the70D's
  native1080p modes (23.976/25/29.97). 30p is included. Keep720p60 in its own
  slow-motion area; it is not an open-gate frame rate.
- **No Size/stability picker on the main screen.** Use the maximum open gate
  and14-bit lossless; one45s open-gate take is already on this card. **No live
  buffer/stability indicator:** on this70D setup ML's live preview is not
  used. The shooter monitors with Camera's own HUD or a clean/no-HUD display.
  Stability is therefore a pre-validated preset property, shown as a
  before-leaving-menu note (e.g. "45s take verified on this card at24p"), not
  a live overlay.
- **No Sensor Mode row.** Full width only; experimental crop modes stay out.
- **No Preview, HUD or overlay controls** in the simple RAW screen. Those
  belong to Advanced and are not needed when shooting Camera-HUD or clean.
- **Advanced RAW controls** can still expose the legacy ML list for experiment.
  Nothing there is needed for normal shooting.

Proposed screen, then:

```text
RAW VIDEO   ON

Frame        24p · 25p · 30p      ›    ← only choice
Quality      14-bit lossless          (fixed, bit-exact, smaller than uncompressed)
Frame        Open gate 3:2 · 1832 × 1222  (fixed maximum; crop later in post)
Stream       ~55 MB/s at24p est. ·45s verified on this card

[Advanced RAW controls ›]
```

If30p cannot sustain the open-gate maximum on the camera, the right response is
to show a warning for that one mode, not to bring back a resolution matrix. The
first confirmation clip should be30p,1832×1222,14-bit lossless.

### Final simplification: guides, not format modes

There is only **one acquisition format**: open gate3:2 at maximum width.
Aspect ratios are not capture choices at all. A Widescreen/Cinema "mode" on
this camera is simply the same sensor readout with rows thrown away before
recording; it adds no pixels and no image quality. Its only benefit is a
smaller stream, which is not the priority here.

If framing guides are useful, they are **view-only overlays**: draw16:9,
2.39:1 or a grid over the full open-gate frame to compose; never change what
is recorded. The file stays1832×1222 and contains the pixels for every crop in
post. Because ML's live preview/HUD is not used on this70D, guides belong in
post or in a future external-monitor overlay — do not add a Guides row to the
camera RAW screen now.

## 2. Current controls: what they really mean

> **Decision note:** Sections 1b–1c record the agreed shooter-first direction:
> always open gate3:2,14-bit lossless, frame rate the only choice. The option
> menus in sections 2–6 are retained as background for why the legacy lists are
> being hidden, not as a proposal to expose them in the simple screen.


| ML row | Naive interpretation | What it actually does | Catch | Simple-screen proposal |
|---|---|---|---|---|
| Resolution | Pick a finished video resolution | Picks raw readout **width**; height comes from aspect; fine-tune moves in 16px steps up to the live maximum | Shows 12 presets far above the live maximum; a too-wide value is clamped and warned | **Capture size**: Maximum (default) / Balanced / Light, with the resulting pixels shown under it. Raw width list in Advanced |
| Aspect ratio | Pick a frame shape | Chooses width:height numerator/denominator; height is cut to `max_res_y` | At full width, tall ratios collide with the 1222-line ceiling and drift/fall back | Four labelled shapes + More; disable shapes that cannot fit at the chosen width |
| Data format | Just a quality slider | Trade of bits per pixel, optional lossless compression, CPU load and file size | Names describe mechanism, not the outcome; some choices are really ISO-dependent | **Quality**: Recommended 14-bit lossless / Highest fidelity uncompressed / Smaller files, plus Advanced raw list |
| Frame Rate (our prototype row) | An ML raw setting | Camera movie-mode frame rate; ML merely follows it and calculates the readout | 70D has no 1080p60; 60p is a 720p-class line-skipped mode needing different framing maths | **Read-only Camera mode** value + where to change it; do not make a fake FPS picker |
| Sensor Mode (our prototype row) | A normal ML RAW option | Not in stock `mlv_lite` RAW rows. 1:1 and 1×3 are experimental crop/crop-new territory; this installed branch has no 70D crop handler | Makes unavailable experimental look like a core setting | Hide from the simple RAW screen until supported on 70D |

## 3. Width presets at the measured 1080p 23.976p full-width mode

Measured on the card: real 14-bit-lossless MLVs at **1832×1030** (16:9) and
**1832×1222** (3:2), both 23.976 fps. (The 12-bit uncompressed version of the
same mode aligns height differently: 1832×1028 and 1832×1220.) Code: the live
limit here is **width 1832, height 1222**; height rounding depends on the
data format. The table below is the 14-bit-lossless path. Crop factor =
`162 × (5472/3) / width`, integer-rounded like ML.

Estimated stream uses ML's default 14-bit lossless assumption of ~60% of
uncompressed size at 23.976p. **MB = 10^6 bytes; estimates exclude container
overhead; both compression and card write speed vary.** They rank the choices;
they do not promise a clip duration.

| Width | 16:9 result | 3:2 result | Crop factor | Est. 14-bit lossless at 24p* | Verdict at this mode |
|---:|---|---|---:|---:|---|
| 640 | 640×360 | 640×426 | 4.61× | ~5.8 MB/s | Works in principle; tiny frame/tight field. Draft/recon mode |
| 960 | 960×540 | 960×640 | 3.07× | ~13.1 MB/s | Light |
| 1280 | 1280×720 | 1280×854 | 2.30× | ~23.2 MB/s | Light/balanced; familiar 720-class 16:9 |
| 1600 | 1600×900 | 1600×1066 | 1.84× | ~36.3 MB/s | Balanced candidate |
| **1832** | **1832×1030** | **1832×1222** | **1.61×** | **~47.5 / 56.4 MB/s** | **Maximum verified full width** (not one of the 12 presets; fine-tune lands here) |
| 1920, 2240, 2560, 2880, 3072, 3520, 4096, 5796 (8 presets) | — | — | — | — | **Above the live 1832 max in this mode.** ML warns, but the actual width is clamped. Treat as unavailable, not high-res choices |

\* 16:9 rate shown in the table. For reference at 16:9, uncompressed 14-bit is
~79.2 MB/s at 1832 and ~60.4 MB/s at 1600. The 3:2/1222p frame is larger:
~56.4 MB/s with the same 14-bit-lossless estimate.

The maximum is live, not a universal 70D constant: ML derives it from the
current camera movie mode and readout. Other fps/crop modes still need a quick
measurement before we hard-code their valid lists. The eight high presets can
become valid only in another readout setup — not in this ordinary full-width
mode.

## 4. Aspect ratios

### Everyday shapes — proposed first tier

| Shape | Result at maximum width 1832 | Field/use | Trade-off | Proposed placement |
|---|---:|---|---|---|
| 16:9 | 1832×1030 | Standard widescreen video | Widest practical frame with good height | **Primary: Widescreen** |
| 3:2 | 1832×1222 | Still-photo shape / largest frame | 18% more pixels and stream load than 16:9 1030; uses the whole allowed height | **Primary: Photo 3:2** |
| 2.39:1 | 1832×766 | Cinema scope | 26% less data than 16:9 at 1832 (est. ~35.3 vs 47.5 MB/s); trims top/bottom, same width/FOV; expect letterbox workflow | **Primary: Cinema** |
| 1.85:1 | 1832×990 | Flat cinema | Less extreme than 2.39; close to16:9 and likely redundant for a simple menu | Secondary / More |
| 4:3 | Needs width ≤ approx 1628; at **1600** gives **1600×1200** | Classic / photo shape | Cannot be delivered at1832 with only1222 lines; lowering width tightens FOV to1.84× and raises load | **Primary: Classic**, but apply it by reducing width, not by silently clamping |
| 1:1 | Needs lower width; **1222×1222** fits | Square/social | Very tight ~2.41× field; lower pixel count but heavy per pixel; niche | Secondary / More |

### What happens to the remaining ratios at maximum width

The table below covers the remaining ratios plus 4:3 and 1:1 again, because those
common shapes are clamped at maximum width and need to be called out explicitly.

Formula from `calc_res_y`: width × denominator / numerator, +1, rounded down
to an even line count, then clamped to 1222. At width 1832:

| Ratio | Height if unclamped | Actual result at 1832 | What it means |
|---|---:|---:|---|
| 5:3 (1.67) | 1100 | 1832×1100 | Fits, but nearly identical to16:9; clutter |
| 2.20:1 | 833 | 1832×832 | Niche 70mm-like wide; fits |
| 2.50:1 | 733 | 1832×732 | Fits; extreme |
| 2.67:1 | 688 | 1832×688 | Fits; extreme |
| 2.35:1 | 780 | 1832×780 | Fits; only 14 lines different from2.39:1 — redundant |
| 4:1 | 459 | 1832×458 | Fits; very thin strip |
| 5:1 | 367 | 1832×366 | Fits; very thin strip |
| 3:1 | 611 | 1832×610 | Fits; thin strip |
| 2:1 | 917 | 1832×916 | Fits; niche |
| **4:3 (1.333)** | 1374 | **clamped to 1832×1222 (~3:2)** | **Not actually4:3 at max width** |
| **1.2:1** | 1526 | **clamped to 1832×1222 (~3:2)** | **Not actually1.2:1 at max width** |
| **1.175:1** | 1559 | **clamped to 1832×1222 (~3:2)** | **Not actually1.175:1 at max width** |
| **1:1** | 1832 | **clamped to 1832×1222 (~3:2)** | **Not square at max width** |
| **1:2** | 3664 | **clamped to 1832×1222 (~3:2)** | **Portrait shape is impossible this way at max width** |

So at width 1832, the "4:3", "1.2:1", "1.175:1", "1:1" and "1:2" entries all
collapse to the same ~1832×1222 frame. ML warns when the requested ratio does
not match its guessed ratio, but a simple menu should not present those as
valid at that width in the first place.

### Practical takeaway

Offer **16:9, 3:2, 2.39:1, 4:3** as named shapes. Put 1.85:1, 5:3, 1:1 and
the extreme ratios behind **More ratios**. If the chosen shape does not fit at
the current width, either lower the width automatically and state the new
frame/crop, or mark the shape unavailable. Never silently claim a4:3 frame that
is actually3:2.

## 5. Data formats — what the six actually trade

`output_format` default in ML is **14-bit lossless**.

| Format | Bits / mechanism | Approx. size vs 14-bit uncompressed | Benefit | Cost | Proposed simple label |
|---|---|---:|---|---|---|
| 14-bit (uncompressed) | Native uncompressed 14-bit | 100% | Maximum fidelity; no compression CPU work | Biggest files/write load; least recording headroom | **Highest fidelity (short takes)** |
| 12-bit (uncompressed) | 12-bit uncompressed, 2 LSB trimmed (ML help: nearly lossless on current sensor) | 85% | Less data than14-bit, no compression CPU | Slight loss in last two levels; file still big | Advanced only |
| 10-bit (uncompressed) | 10-bit uncompressed, 4 LSB trimmed; ML help warns of shadow detail loss | ~70% | Smaller, useful for higher fps/bursts | Real reduction in shadow gradation | Advanced / smaller-faster |
| **14-bit lossless** | Camera lossless JPEG; bit-preserving | ~60% estimate (measured varies) | ML's recommended default: full14-bit data with substantially smaller files | Compression CPU and variable frame size; still heavy at largest frames | **Recommended quality** |
| 12-bit lossless | Lossless path with reduced precision/digital scaling | ~52% estimate | More recording headroom than14-bit lossless | Not the full14-bit signal; ML's help maps it to ISO100–1600 | Advanced / longer-running option |
| 11…8-bit lossless | Auto-selected effective bit depth (roughly11 down to8) with compression | ~50% estimate | Smallest lossless stream; useful when higher ISO/noise already limits precision | Lowest tonal precision; ML's help ties it to ISO ranges | Advanced only |

Notes: "lossless" means the compression itself does not throw away the stored
bits; it is not the same as the lower-bit modes, which intentionally quantize.
The percentages are ML's own on-screen estimates (`~60%`, `~52%`, `~50%`) and
are updated from measurements while running. Treat them as ranking, not a
promise.

## 6. Candidate camera-style screen

Instead of the current three parallel ML tables, start with **what the shot
needs**:

```text
RAW VIDEO   ON

Shape        Widescreen 16:9             ›
Quality      14-bit lossless · Recommended ›
Size         Maximum for this mode        ›   ← 1832×1030
Camera       1080p 24p (Camera mode)       i

Result       1832 × 1030 · 1.61× · ~48 MB/s est.
             [Advanced RAW controls ›]
```

- **Shape:** Widescreen 16:9 / Photo 3:2 / Cinema 2.39:1 / Classic 4:3;
  every other ML ratio lives under More ratios.
- **Quality:** three named outcomes, not six mechanisms. Start with Recommended
  (14-bit lossless), Highest fidelity (14-bit uncompressed), and Smaller files
  (12-bit lossless or10-bit — to decide after tests). Leave all six names in
  Advanced.
- **Size:** default **Maximum for this mode**, then candidate tiers
  **Balanced 1600 / Light 1280 / Draft 640**, each showing the derived frame.
  The raw width fine-tune and12 presets stay in Advanced.
- **Camera mode:** read-only current Camera mode; a short instruction to change
  it in Camera's own movie menu. Do not offer1080p60; 70D cannot.
- **Result line:** always show what the choice really gives: width×height,
  aspect, focal multiplier and estimated load. Hide/disable impossible choices
  for the live mode.
- **Remove Sensor Mode from the simple screen.** Full width is the real stock
  70D mode; 1:1/1×3 are experimental and unsupported here.

### Candidate starting recipes (23.976p, 14-bit lossless estimate)

| Intent | Shape + size | Actual frame | Focal multiplier | Est. load | Why |
|---|---|---|---:|---:|---|
| Normal wide | 16:9 · Maximum | 1832×1030 | 1.61× | ~47.5 MB/s | Widest practical field; verified dimensions |
| Most vertical detail | 3:2 · Maximum | 1832×1222 | 1.61× | ~56.4 MB/s | 18% more pixels than 16:9 at max; heavier |
| Cinema look | 2.39:1 · Maximum | 1832×766 | 1.61× | ~35.3 MB/s | Full width, less data, top/bottom crop |
| Safer/faster widescreen | 16:9 · Light/Balanced | 1280×720 or1600×900 | 2.30× / 1.84× | ~23.2 / ~36.3 MB/s | Much less load; tighter field |
| Classic 4:3 | 4:3 · width ≤1624 | 1600×1200 | 1.84× | ~48.3 MB/s | True4:3 requires giving up width |
| Square social | 1:1 · lower width | 1222×1222 | 2.41× | ~37.6 MB/s | Niche; tighter field |
| Slo-mo/60p | Camera720p60 mode | different line-skipped readout | — | — | Separate mode; needs its own validation and framing check |

## 7. What to test on the camera before shipping the simplification

The tables above separate code facts from assumptions. To turn “probably
works” into a usable menu, record a short clip for each candidate and note the
actual MLV dimensions, fps, duration, whether it stopped/froze, estimated
write speed and buffer behaviour.

| Test | Camera mode | Shape | Width | Format | Result to record |
|---:|---|---|---:|---|---|
| 1 | 1080p23.976 | 16:9 | 1280 | 14-bit lossless | actual dims; seconds until stop; freeze? |
| 2 | 1080p23.976 | 16:9 | 1600 | 14-bit lossless | same |
| 3 | 1080p23.976 | 16:9 | 1832 (max) | 14-bit lossless | expected1832×1030; stress point |
| 4 | 1080p23.976 | 3:2 | 1832 (max) | 14-bit lossless | expected1832×1222; stress point |
| 5 | 1080p23.976 | 16:9 | 1600 | 12-bit lossless | load/duration vs14-bit lossless |
| 6 | 1080p23.976 | 16:9 | 1600 | 10-bit uncompressed | load/duration vs above |
| 7 | 1080p30 / 25 / 720p60 | 16:9 | start at1280 | 14-bit lossless | learn live max for that mode before populating its list |
| 8 | 1080p23.976 | 4:3 | 1600 | 14-bit lossless | confirm1600×1200 actual, not clamped |

If these pass, the simple screen can be populated from measured limits per
Camera mode instead of ML's global preset list.

## 8. Questions to settle together

1. Should the default always be **Maximum for this mode**, or should Balanced
   be the default for more reliable long takes?
2. Should Quality expose only **Recommended / Highest Fidelity / Smaller** in
   the simple screen, or just Recommended with everything else in Advanced?
3. Should choosing4:3 automatically pick the widest4:3 (about1600×1200) and
   say so, or leave the shape greyed until the user lowers width?
4. Do you want1:1 and cinema ratios on the first screen, or only in More?
5. Is the primary aim for this redesign **quick safe recording** (favour
   Predictable, conservative defaults) or **exploring the maximum look**
   (keep more choices visible)? That decides how aggressive the hiding is.

---

### Source anchors

- `firmware/lvgl-videoos/modules/raw_video/mlv_lite/mlv_lite.c` — width presets,
  aspect list, `calc_res_y`, limit warnings, crop formula, data-format help and
  compression estimates.
- `firmware/lvgl-videoos/src/raw.c` — 70D `sensor_crop = 162`; normal video
  `binning_x = 3`.
- `product/epics/mlv-bridge-build.md` — actual70D MLV measurements: sensor
  5472×3648, clips1832×1030 and1832×1222 at23.976 fps.
- `video-ui/prototype/VIDEO-MENU.md` — earlier design notes; its 30p/60p
  resolution examples are prototype assumptions, not measurements, and should
  not be used as a validated limit table.
