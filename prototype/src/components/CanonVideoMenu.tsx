import { useEffect, useRef, useState, type ReactNode } from "react";
import { createLucideIcon, ChevronDown, Film, Star, TvMinimal, Video, Volume2, X } from "lucide-react";
import { cardSd } from "@lucide/lab";
import { SCENES } from "./LiveView";
import type { SceneId } from "../model";

/* ------------------------------------------------------------------ */
/* 70D video-only menu in the shape of Canon's regular MENU.           */
/* The video settings below are collected from the installed ML tree.  */
/* Stills-only menus (Shoot, trap focus, ETTR, silent, timelapse...)   */
/* are deliberately not represented here.                              */
/* ------------------------------------------------------------------ */

// Lucide Lab's card-sd icon (the main lucide-react set has no SD-card icon).
const CardSd = createLucideIcon("card-sd", cardSd);

type VideoTabId = "exposure" | "look" | "record" | "audio" | "monitor" | "media" | "mymenu";
type RowKind = "toggle" | "choice" | "action" | "info" | "stepper";

interface VideoRowDef {
  id: string;
  label: string;
  kind: RowKind;
  options?: string[];
  help: string;
  /** Optional ON-gate: row is visible only while this value is ON. */
  showIf?: string;
}

interface VideoPageDef {
  label: string;
  rows: VideoRowDef[];
}

interface VideoTabDef {
  id: VideoTabId;
  title: string;
  help: string;
  pages: VideoPageDef[];
}

interface DisplayChoice {
  value: string;
  label: string;
  detail?: string;
  locked?: boolean;
  color?: string;
}

const PRE_RECORD = ["OFF", "1 second", "2 seconds", "3 seconds", "4 seconds", "5 seconds", "6 seconds", "7 seconds", "8 seconds", "9 seconds", "10 seconds"];
// ML modules/raw_video/mlv_lite/mlv_lite.c: resolution_presets_x,
// aspect_ratio_choices and the format's choices. 1832 is the current
// fine-tuned width from the user's saved config, so keep it selectable too.
const RESOLUTION_WIDTHS = ["640", "960", "1280", "1600", "1832", "1920", "2240", "2560", "2880", "3072", "3520", "4096", "5796"];
const ASPECT_RATIOS = ["5:1", "4:1", "3:1", "2.67:1", "2.50:1", "2.39:1", "2.35:1", "2.20:1", "2:1", "1.85:1", "16:9", "5:3", "3:2", "4:3", "1.2:1", "1.175:1", "1:1", "1:2"];
const DATA_FORMATS = ["14-bit", "12-bit", "10-bit", "14-bit lossless", "12-bit lossless", "11...8-bit lossless"];
const GUIDE_COLOURS = ["OFF", "Red", "Yellow", "Green", "Blue"] as const;
const GUIDE_HEX: Record<string, string> = {
  Red: "#ff5147",
  Yellow: "#ffd60a",
  Green: "#35d65a",
  Blue: "#42a5ff",
};
const GUIDE_ROWS = new Set(["guide43", "guide169", "guide239"]);
const REC_TRIGGERS = ["OFF", "Half-shutter: start/pause", "Half-shutter: hold", "Half-shutter: pre only"];

const INITIAL_VALUES: Record<string, string> = {
  rawVideo: "ON",
  sensor: "full",
  resolution: "1832",
  aspect: "3:2",
  fps: "24",
  dataFormat: "14-bit lossless",
  guide43: "OFF",
  guide169: "Yellow",
  guide239: "OFF",
  grid3x3: "ON",
  preview: "Real-time",
  preRecord: "OFF",
  recTrigger: "OFF",
  h264Proxy: "OFF",
  digitalDolly: "OFF",
  cardWarmUp: "OFF",
  useSrm: "OFF",
  smallHacks: "OFF",
  showGraph: "OFF",
  syncBeep: "OFF",
  showEdmac: "OFF",

  recKey: "OFF",
  benchmark: "OFF",
  longPress: "OFF",
  recKeyAction: "Start/Stop",
  movieRestart: "OFF",
  recNotify: "OFF",
  forceLiveView: "OFF",
  shutterLock: "OFF",
  movieLogging: "OFF",
  timeIndicator: "OFF",

  whiteBalance: "5600 K",
  iso: "Auto",
  shutter: "180.00°",
  aperture: "f/2.8",
  expoLock: "OFF",
  expoPresets: "OFF",
  minMovieAutoIso: "100",
  maxMovieAutoIso: "6400",
  aIsoSmoothness: "8",
  expoOverride: "OFF",
  gradualExposure: "OFF",
  rampingSpeed: "1 EV / 32 frames",
  hdrVideo: "OFF",
  hdrIsoA: "100",
  hdrIsoB: "800",

  pictureStyle: "Standard",
  vignetting: "OFF",
  blackLevel: "0",
  shutterFineTune: "0",

  soundEnabled: "ON",
  sampleRate: "48kHz",
  audioDelay: "0",

  globalDraw: "ON, all modes",
  zebras: "OFF",
  focusPeak: "OFF",
  magicZoom: "OFF",
  ghostImage: "OFF",
  levelIndicator: "OFF",
  falseColor: "OFF",
  histogram: "OFF",
  waveform: "OFF",
  vectorscope: "OFF",
  spotmeter: "OFF",
  cropmarks: "OFF",
  zebraOver: "95%",
  zebraUnder: "OFF",
  zebraColorSpace: "Luma",
  zebraWhenRecording: "Hide",
  focusPeakThreshold: "5%",
  waveformSize: "Small",
  histogramType: "YUV-based, Luma",

  playback: "Last clip",
  sdFrequency: "160MHz",
  accessMode: "SDR104",
};

const TABS: VideoTabDef[] = [
  {
    id: "exposure",
    title: "Exposure",
    help: "Exposure and WB. Stills-only bracketing, bulb timer and metering menus are omitted.",
    pages: [
      {
        label: "EXPOSURE",
        rows: [
          {
            id: "whiteBalance",
            label: "White Balance",
            kind: "choice",
            options: ["Auto", "5600 K", "Daylight", "Cloudy", "Shade", "Tungsten", "Fluorescent"],
            help: "Video white balance - Auto, Kelvin or Canon preset.",
          },
          {
            id: "iso",
            label: "ISO",
            kind: "choice",
            options: ["Auto", "100", "200", "400", "800", "1600", "3200", "6400", "12800"],
            help: "Manual ISO or Auto ISO in movie mode.",
          },
          {
            id: "shutter",
            label: "Shutter",
            kind: "choice",
            options: ["180.00°", "90.00°", "45.00°", "270.00°", "360.00°"],
            help: "Shutter angle; 180° is the normal movie starting point.",
          },
          {
            id: "aperture",
            label: "Aperture",
            kind: "choice",
            options: ["f/1.4", "f/2.8", "f/4", "f/5.6", "f/8", "f/11", "f/16"],
            help: "Lens aperture used while recording.",
          },
          { id: "expoLock", label: "Expo. Lock", kind: "toggle", help: "Lock the exposure relationship in manual mode." },
          {
            id: "expoPresets",
            label: "Expo. Presets",
            kind: "choice",
            options: ["OFF", "Preset A", "Preset B"],
            help: "Toggle between two exposure presets: ISO, shutter, aperture, Kelvin.",
          },
        ],
      },
      {
        label: "AUTO ISO / OVERRIDE",
        rows: [
          {
            id: "minMovieAutoIso",
            label: "Min Movie AutoISO",
            kind: "choice",
            options: ["100", "200", "400", "800", "1600", "3200"],
            help: "Lowest ISO Auto ISO may choose while recording.",
          },
          {
            id: "maxMovieAutoIso",
            label: "Max Movie AutoISO",
            kind: "choice",
            options: ["800", "1600", "3200", "6400", "12800"],
            help: "Highest ISO Auto ISO may choose while recording.",
          },
          {
            id: "aIsoSmoothness",
            label: "A-ISO smoothness",
            kind: "choice",
            options: ["1", "2", "4", "8", "16", "30"],
            help: "How smoothly Auto ISO transitions between values.",
          },
          { id: "expoOverride", label: "Expo. Override", kind: "toggle", help: "Low-level manual exposure controls, bypassing Canon limits." },
          { id: "gradualExposure", label: "Gradual Exposure", kind: "toggle", help: "Smooth exposure changes by ramping ISO, shutter and aperture." },
          {
            id: "rampingSpeed",
            label: "Ramping speed",
            kind: "choice",
            options: ["1 EV / 8 frames", "1 EV / 16 frames", "1 EV / 32 frames", "1 EV / 64 frames", "1 EV / 128 frames", "1 EV / 256 frames", "1 EV / 512 frames"],
            help: "How quickly Gradual Exposure transitions between values.",
          },
        ],
      },
      {
        label: "HDR VIDEO",
        rows: [
          { id: "hdrVideo", label: "HDR video", kind: "toggle", help: "Record two alternating ISOs for higher highlight detail. Experimental." },
          {
            id: "hdrIsoA",
            label: "HDR ISO A",
            kind: "choice",
            options: ["100", "200", "400", "800", "1600", "3200"],
            help: "First exposure of the HDR video pair. Requires HDR video ON. Not Dual ISO.",
            showIf: "hdrVideo",
          },
          {
            id: "hdrIsoB",
            label: "HDR ISO B",
            kind: "choice",
            options: ["100", "200", "400", "800", "1600", "3200"],
            help: "Second exposure of the HDR video pair. Requires HDR video ON. Not Dual ISO.",
            showIf: "hdrVideo",
          },
        ],
      },
    ],
  },
  {
    id: "look",
    title: "Look",
    help: "Image look controls that also reach video. Still shooting modes are not listed.",
    pages: [
      {
        label: "IMAGE LOOK",
        rows: [
          {
            id: "pictureStyle",
            label: "Picture Style",
            kind: "choice",
            options: ["Standard", "Portrait", "Landscape", "Neutral", "Faithful", "Monochrome", "User Def. 1"],
            help: "Canon picture style applied to movie recording.",
          },
          { id: "vignetting", label: "Vignetting", kind: "toggle", help: "Vignetting correction or a stylistic vignette." },
          {
            id: "blackLevel",
            label: "Black level",
            kind: "choice",
            options: ["-2", "-1", "0", "1", "2"],
            help: "Subtle DIGIC black-level fine-tuning; 0 is neutral.",
          },
          { id: "shutterFineTune", label: "Shutter fine-tuning", kind: "stepper", help: "Use ←/→ to trim shutter timing in ±1 steps (range −500…+500). 0 is OFF. Adjust until the shutter reads 180°." },
        ],
      },
    ],
  },
  {
    id: "record",
    title: "Recording / Media Setup",
    help: "Always open gate 3:2 at 1832×1222, 14-bit lossless. Pick the frame rate. Legacy ML controls live on page 2.",
    pages: [
      {
        label: "RAW VIDEO",
        rows: [
          { id: "rawVideo", label: "RAW video", kind: "toggle", help: "Enable MLV recording. Requires LiveView and Movie mode." },
          { id: "fps", label: "Frame rate", kind: "choice", help: "24p, 25p or 30p — native Canon movie-mode frame rates. The open-gate frame stays 3:2." },
          { id: "captureInfo", label: "Frame", kind: "info", help: "Open gate 3:2 at maximum width — 1832×1222. No aspect is burned in; crop later in post." },
          { id: "qualityInfo", label: "Quality", kind: "info", help: "14-bit lossless — full 14-bit data in smaller files than uncompressed. Fixed for shooting." },
        ],
      },
      {
        label: "ADVANCED RAW",
        rows: [
          { id: "sensor", label: "Sensor Mode", kind: "choice", help: "Legacy ML readout control. FULL WIDTH is the tested 3×3 mode." },
          { id: "resolution", label: "Resolution", kind: "choice", help: "Legacy ML width override; can differ from the simple Open gate preset." },
          { id: "aspect", label: "Aspect ratio", kind: "choice", help: "Legacy ML aspect override; the simple RAW screen uses only open gate 3:2." },
          {
            id: "dataFormat",
            label: "Data format",
            kind: "choice",
            options: DATA_FORMATS,
            help: "Legacy MLV bit depth/compression override; the simple RAW screen uses 14-bit lossless.",
          },
        ],
      },
      {
        label: "AUX",
        rows: [
          {
            id: "preview",
            label: "Preview",
            kind: "choice",
            options: ["Real-time", "Auto", "Framing", "Frozen LV"],
            help: "Real-time is fast; Framing has correct geometry but is slow.",
          },
          {
            id: "preRecord",
            label: "Pre-record",
            kind: "choice",
            options: PRE_RECORD,
            help: "Keep up to 10 seconds of frames in memory before pressing REC.",
          },
          {
            id: "recTrigger",
            label: "Rec trigger",
            kind: "choice",
            options: REC_TRIGGERS,
            help: "Start, pause or pre-record with the shutter button.",
          },
        ],
      },
      {
        label: "MLV ADVANCED",
        rows: [
          {
            id: "cardWarmUp",
            label: "Card warm-up",
            kind: "choice",
            options: ["OFF", "16 MB", "32 MB", "64 MB", "128 MB", "256 MB", "512 MB", "1 GB"],
            help: "Write a large file at camera start-up to warm the card.",
          },
          { id: "useSrm", label: "Use SRM memory", kind: "toggle", help: "Allocate additional MLV buffers from Canon's SRM memory." },
          { id: "smallHacks", label: "Small hacks", kind: "toggle", help: "Slow the Canon GUI, disable auto exposure and white balance." },
          {
            id: "showGraph",
            label: "Show graph",
            kind: "choice",
            options: ["OFF", "Buffers", "Buffer usage"],
            help: "Buffer-usage graph and expected remaining frames.",
          },
          { id: "syncBeep", label: "Sync beep", kind: "toggle", help: "Beep at recording start for easier sync." },
          { id: "showEdmac", label: "Show EDMAC", kind: "toggle", help: "Diagnostic plot of RAW memory read/write pointers." },
        ],
      },
      {
        label: "MOVIE TOOLS",
        rows: [
          { id: "recKey", label: "REC key", kind: "choice", options: ["OFF", "HalfShutter"], help: "Start recording from a wired remote's half-shutter." },
          { id: "longPress", label: "Require long press", kind: "toggle", help: "Hold the half-shutter for one second to start recording." },
          { id: "recKeyAction", label: "Allowed actions", kind: "choice", options: ["Start/Stop", "Start only", "Stop only"], help: "Which recording actions the half-shutter is allowed to do." },
          { id: "movieRestart", label: "Movie Restart", kind: "toggle", help: "Auto-restart movie recording if Canon stops unexpectedly." },
          { id: "recNotify", label: "REC/STBY notify", kind: "choice", options: ["OFF", "Red Crossout", "REC/STBY", "Blue LED"], help: "Visual recording / standby notification." },
          { id: "forceLiveView", label: "Force LiveView", kind: "choice", options: ["OFF", "Start & CPUlens", "Always"], help: "Keep LiveView available with manual lenses and after lens swaps." },
          { id: "shutterLock", label: "Shutter Lock", kind: "toggle", help: "Lock shutter speed in movie mode so it cannot change by accident." },
          { id: "movieLogging", label: "Movie Logging", kind: "toggle", help: "Save per-clip metadata in an .LOG file." },
          { id: "timeIndicator", label: "Time Indicator", kind: "choice", options: ["OFF", "Elapsed", "Remain.Card", "Remain.4GB"], help: "Recording time readout on screen." },
        ],
      },
    ],
  },
  {
    id: "audio",
    title: "Audio",
    help: "MLV sound recording. Analog gain, AGC, wind filter, mic power and headphone controls belong to Canon's menu on 70D.",
    pages: [
      {
        label: "MLV SOUND",
        rows: [
          { id: "soundEnabled", label: "Enable sound", kind: "toggle", help: "Record sound into the MLV file with mlv_snd." },
          {
            id: "sampleRate",
            label: "Sampling rate",
            kind: "choice",
            options: ["48kHz", "44.1kHz", "22kHz", "11kHz", "8kHz"],
            help: "MLV audio sample rate.",
          },
          {
            id: "audioDelay",
            label: "Audio delay",
            kind: "choice",
            options: ["0", "1", "2", "4", "8", "16", "32"],
            help: "Delay audio by this many frames (experimental).",
          },
        ],
      },
    ],
  },
  {
    id: "monitor",
    title: "Screen",
    help: "3 pages: Cropmarks, Overlays, Scopes. Overlay tuning rows appear beneath their master toggle while it is ON; display-only.",
    pages: [
      {
        label: "CROPMARKS",
        rows: [
          { id: "guide43", label: "4:3 cropmark", kind: "choice", options: [...GUIDE_COLOURS], help: "Display a 4:3 cropmark. Pick Red, Yellow, Green or Blue, or turn it OFF. Never recorded." },
          { id: "guide169", label: "16:9 cropmark", kind: "choice", options: [...GUIDE_COLOURS], help: "Display a 16:9 cropmark. Pick Red, Yellow, Green or Blue, or turn it OFF. Never recorded." },
          { id: "guide239", label: "2.39:1 cropmark", kind: "choice", options: [...GUIDE_COLOURS], help: "Display a 2.39:1 cinema cropmark. Pick Red, Yellow, Green or Blue, or turn it OFF. Never recorded." },
          { id: "grid3x3", label: "3×3 grid", kind: "toggle", help: "Rule-of-thirds grid across the full open-gate frame. Display-only; never recorded." },
          { id: "previewGuides", label: "Preview cropmarks", kind: "action", help: "Open the full-screen cropmark preview. This is a display aid only; none of the cropmark lines are recorded." },
        ],
      },
      {
        label: "OVERLAYS",
        rows: [
          { id: "globalDraw", label: "Global Draw", kind: "choice", options: ["ON, all modes", "LiveView", "QuickReview", "OFF"], help: "Master ML overlay switch. OFF hides all ML graphics." },
          { id: "zebras", label: "Zebras", kind: "toggle", help: "Stripe overexposed and underexposed areas. Turn ON to show its tuning rows below." },
          {
            id: "zebraOver",
            label: "Zebra overexposure",
            kind: "choice",
            options: ["70%", "80%", "90%", "95%", "100%"],
            help: "Zebra highlight threshold. Requires Zebras ON.",
            showIf: "zebras",
          },
          {
            id: "zebraUnder",
            label: "Zebra underexposure",
            kind: "choice",
            options: ["OFF", "5%", "10%", "15%", "20%"],
            help: "Zebra shadow threshold. Requires Zebras ON.",
            showIf: "zebras",
          },
          {
            id: "zebraColorSpace",
            label: "Zebra Color Space",
            kind: "choice",
            options: ["Luma", "RGB", "Luma Fast"],
            help: "Luma stripes or channel-aware RGB stripes. Requires Zebras ON.",
            showIf: "zebras",
          },
          { id: "zebraWhenRecording", label: "When recording", kind: "choice", options: ["Hide", "Show"], help: "Hide or show zebras while recording. Requires Zebras ON.", showIf: "zebras" },
          { id: "focusPeak", label: "Focus peaking", kind: "toggle", help: "Highlight in-focus edges. Turn ON to show its Peaking threshold below." },
          {
            id: "focusPeakThreshold",
            label: "Peaking threshold",
            kind: "choice",
            options: ["5%", "10%", "20%", "30%", "50%"],
            help: "Focus peaking threshold; higher shows only stronger focus edges. Requires Focus peaking ON.",
            showIf: "focusPeak",
          },
          { id: "magicZoom", label: "Magic Zoom", kind: "toggle", help: "Magnified focus inset drawn from the video stream." },
          { id: "ghostImage", label: "Ghost image", kind: "toggle", help: "Blend a previous frame over LiveView for framing." },
          { id: "levelIndicator", label: "Level Indicator", kind: "toggle", help: "Electronic horizon in LiveView." },
        ],
      },
      {
        label: "SCOPES",
        rows: [
          { id: "falseColor", label: "False color", kind: "toggle", help: "Exposure map with false colours." },
          { id: "histogram", label: "Histogram", kind: "toggle", help: "Brightness distribution of the image. Turn ON to show its type below." },
          {
            id: "histogramType",
            label: "Histogram type",
            kind: "choice",
            options: ["YUV-based, Luma", "YUV-based, RGB", "RAW-based (RGB)", "RAW HistoBar (MAX)"],
            help: "YUV-based or RAW-based histogram. Requires Histogram ON.",
            showIf: "histogram",
          },
          { id: "waveform", label: "Waveform", kind: "toggle", help: "Overall brightness waveform (video monitoring). Turn ON to show its size below." },
          {
            id: "waveformSize",
            label: "Waveform size",
            kind: "choice",
            options: ["Small", "Large", "FullScreen"],
            help: "Size of the waveform overlay. Requires Waveform ON.",
            showIf: "waveform",
          },
          { id: "vectorscope", label: "Vectorscope", kind: "toggle", help: "Chroma and saturation scope." },
          { id: "spotmeter", label: "Spotmeter", kind: "toggle", help: "Meter a small spot against middle grey." },
        ],
      },
    ],
  },
  {
    id: "media",
    title: "Media & Playback",
    help: "Media controls used by movie recording. File Manager, module loaders and debug tools are outside this video menu.",
    pages: [
      {
        label: "MEDIA",
        rows: [
          { id: "playback", label: "Playback", kind: "action", help: "Play the last raw video clip with mlv_play." },
          {
            id: "sdFrequency",
            label: "SD Frequency",
            kind: "choice",
            options: ["OFF", "160MHz", "192MHz", "240MHz"],
            help: "SD overclock. Restart the camera to apply.",
          },
          {
            id: "accessMode",
            label: "Access Mode",
            kind: "choice",
            options: ["SDR50", "SDR104"],
            help: "SDR104 is needed above 100 MHz. Some cards prefer SDR50.",
          },
          {
            id: "benchmark",
            label: "Benchmarks",
            kind: "toggle",
            help: "Enable ML Benchmarks to test the card. The actions appear below when ON.",
          },
          {
            id: "benchmarkQuick",
            label: "Quick R/W benchmark (1 min)",
            kind: "action",
            showIf: "benchmark",
            help: "Check card read/write speed with a 16 MB buffer. Uses a 1 GB temp file. For RAW video, run it in movie mode or PLAY mode.",
          },
          {
            id: "benchmarkBuffer",
            label: "Buffer R/W benchmark (5 min)",
            kind: "action",
            showIf: "benchmark",
            help: "Checks various buffer sizes. You do not need it for RAW video benchmarks; it is for optimizing video buffering.",
          },
          {
            id: "benchmarkWrite",
            label: "Buffer write benchmark (inf)",
            kind: "action",
            showIf: "benchmark",
            help: "Experiment for finding optimal write buffer sizes. Results are saved in BENCH.LOG.",
          },
        ],
      },
    ],
  },
];

// ML's My Menu is a star-icon page of starred entries; entries keep the same
// values as their source row. These shortcuts mirror the video-relevant
// entries in the user's saved MENUS.CFG.
const SHORTCUT_SOURCES: Array<[VideoTabId, number, string]> = [
  ["record", 0, "rawVideo"],
  ["record", 1, "resolution"],
  ["record", 1, "aspect"],
  ["record", 1, "dataFormat"],
  ["record", 4, "recKey"],
  ["record", 4, "recNotify"],
  ["look", 0, "shutterFineTune"],
  ["monitor", 1, "globalDraw"],
  ["media", 0, "sdFrequency"],
];

const myMenuRows = SHORTCUT_SOURCES.flatMap(([tabId, pageIndex, rowId]) => {
  const source = TABS.find((item) => item.id === tabId)?.pages[pageIndex].rows.find((row) => row.id === rowId);
  return source ? [{ ...source }] : [];
});

TABS.push({
  id: "mymenu",
  title: "My Menu",
  help: "Live shortcuts. These mirror the starred setting pages; change a value here and it changes the source setting.",
  pages: [{ label: "SHORTCUTS", rows: myMenuRows }],
});

const TAB_ICON: Record<VideoTabId, ReactNode> = {
  exposure: <Video size={20} strokeWidth={1.7} />,
  look: <span className="mcam-cp-mark">CP</span>,
  record: <Film size={20} strokeWidth={1.7} />,
  audio: <Volume2 size={20} strokeWidth={1.7} />,
  monitor: <TvMinimal size={21} strokeWidth={1.7} />,
  media: <CardSd size={21} strokeWidth={1.7} />,
  mymenu: <Star size={19} strokeWidth={1.7} />,
};

function optionsFor(row: VideoRowDef, values: Record<string, string>): DisplayChoice[] {
  if (row.id === "sensor") {
    const modes: DisplayChoice[] = [
      { value: "full", label: "FULL WIDTH", detail: "3×3 · standard video field of view" },
      { value: "crop", label: "1:1 CROP · 3X", detail: "requires crop_new", locked: true },
      { value: "anamorphic", label: "1×3 ANAMORPHIC", detail: "read all lines · bin 3 cols · requires crop_new", locked: true },
    ];
    return modes;
  }
  if (row.id === "resolution") {
    return RESOLUTION_WIDTHS.map((value) => ({ value, label: value }));
  }
  if (row.id === "aspect") {
    return ASPECT_RATIOS.map((value) => ({ value, label: value }));
  }
  if (row.id === "fps") {
    return ["24", "25", "30"].map((value) => ({
      value,
      label: `${value}p`,
    }));
  }
  if (GUIDE_ROWS.has(row.id)) {
    return GUIDE_COLOURS.map((value) => ({
      value,
      label: value,
      color: GUIDE_HEX[value],
    }));
  }
  if (row.id === "dataFormat") {
    return DATA_FORMATS.map((value) => ({ value, label: value }));
  }
  if (row.id === "recTrigger") {
    return REC_TRIGGERS.map((value) => ({ value, label: value }));
  }
  if (row.id === "preRecord") {
    return PRE_RECORD.map((value) => ({ value, label: value }));
  }
  return (row.options ?? []).map((value) => ({ value, label: value }));
}

function FramingGuides({ values }: { values: Record<string, string> }) {
  const colour43 = GUIDE_HEX[values.guide43];
  const colour169 = GUIDE_HEX[values.guide169];
  const colour239 = GUIDE_HEX[values.guide239];
  const grid = values.grid3x3 === "ON";
  return (
    <div className="mcam-guides" aria-hidden="true">
      <svg viewBox="0 0 720 480" preserveAspectRatio="none">
        {colour43 ? (
          <g style={{ color: colour43 }} className="mcam-guide mcam-guide--43">
            <rect x="41" y="1" width="638" height="478" />
            <text x="49" y="25">4:3</text>
          </g>
        ) : null}
        {colour169 ? (
          <g style={{ color: colour169 }} className="mcam-guide mcam-guide--169">
            <rect x="1" y="38.5" width="718" height="403" />
            <text x="9" y="57">16:9</text>
          </g>
        ) : null}
        {colour239 ? (
          <g style={{ color: colour239 }} className="mcam-guide mcam-guide--239">
            <rect x="1" y="90" width="718" height="300" />
            <text x="9" y="108">2.39:1</text>
          </g>
        ) : null}
        {grid ? (
          <g className="mcam-guide-grid">
            <path d="M240 0V480 M480 0V480 M0 160H720 M0 320H720" />
          </g>
        ) : null}
      </svg>
    </div>
  );
}

export function CanonVideoMenu({ scene }: { scene: SceneId }) {
  const [values, setValues] = useState<Record<string, string>>({ ...INITIAL_VALUES });
  const [tabId, setTabId] = useState<VideoTabId>("record");
  const [page, setPage] = useState(0);
  const [focusRow, setFocusRow] = useState("rawVideo");
  const [openRow, setOpenRow] = useState<string | null>(null);
  const [optionCursor, setOptionCursor] = useState(0);
  const [note, setNote] = useState("");
  const [guidePreview, setGuidePreview] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const tab = TABS.find((item) => item.id === tabId) ?? TABS[2];
  const currentPage = tab.pages[page] ?? tab.pages[0];
  const visibleRows = currentPage.rows.filter((row) => !row.showIf || values[row.showIf] === "ON");

  useEffect(() => {
    listRef.current?.scrollTo({ top: 0, left: 0 });
  }, [tabId, page]);

  const chooseTab = (next: VideoTabId) => {
    const nextTab = TABS.find((item) => item.id === next);
    if (!nextTab) return;
    setTabId(next);
    setPage(0);
    setOpenRow(null);
    setOptionCursor(0);
    setFocusRow(nextTab.pages[0].rows[0].id);
    setNote("");
  };

  const choosePage = (next: number) => {
    setPage(next);
    setOpenRow(null);
    setOptionCursor(0);
    setFocusRow(tab.pages[next].rows[0].id);
    setNote("");
  };

  const openChoice = (row: VideoRowDef) => {
    const options = optionsFor(row, values);
    const appliedIndex = options.findIndex((option) => option.value === values[row.id]);
    setOptionCursor(appliedIndex >= 0 ? appliedIndex : 0);
    setFocusRow(row.id);
    setOpenRow(row.id);
    setNote("");
  };

  const toggleRow = (row: VideoRowDef) => {
    setFocusRow(row.id);
    setNote("");
    if (row.kind === "action" || row.kind === "info") {
      setOpenRow(null);
      if (row.id === "previewGuides") {
        setGuidePreview(true);
        return;
      }
      setNote(row.help);
      return;
    }
    if (row.kind === "choice" && openRow !== row.id) {
      openChoice(row);
      return;
    }
    setOpenRow(null);
  };

  const chooseValue = (row: VideoRowDef, value: string) => {
    if (row.id === "sensor") {
      if (value === "crop") {
        setNote("1:1 CROP is not verified in this build. It needs the experimental crop_rec path.");
        return;
      }
      if (value === "anamorphic") {
        setNote("1×3 is anamorphic — read every line, bin 3 columns. Needs crop_new; not in this build.");
        return;
      }
      setValues((current) => ({ ...current, sensor: value }));
      setOpenRow(null);
      setNote("");
      return;
    }
    if (row.id === "fps") {
      setValues((current) => ({ ...current, fps: value }));
      setOpenRow(null);
      setNote("");
      return;
    }
    setValues((current) => ({ ...current, [row.id]: value }));
    setOpenRow(null);
    setNote("");
  };

  const toggleValue = (row: VideoRowDef) => {
    setFocusRow(row.id);
    setValues((current) => ({ ...current, [row.id]: current[row.id] === "ON" ? "OFF" : "ON" }));
    setOpenRow(null);
    setNote("");
  };

  const resolution = (() => {
    const width = Number(values.resolution);
    const [ratioWidth, ratioHeight] = values.aspect.split(":").map(Number);
    // mlv_lite calc_res_y: floor(width × den / num) + 1, clamp to the live
    // vertical max for this 1080p readout (1222), then align to the format's
    // EDMAC rule. 14-bit lossless (the simple-path default) rounds even, so
    // 3:2 gives the measured 1832×1222.
    let height = Math.min(Math.floor((width * ratioHeight) / ratioWidth) + 1, 1222);
    if (values.dataFormat.includes("lossless")) {
      height &= ~1;
    } else {
      const bpp = values.dataFormat === "14-bit" ? 14 : values.dataFormat === "12-bit" ? 12 : 10;
      const remainder = Math.floor((width * bpp) / 8) % 8;
      if (remainder === 0) height &= ~1;
      else if (remainder === 4) height &= ~3;
      else height &= ~7;
    }
    return `${width} × ${height}`;
  })();

  const focusedDef = visibleRows.find((row) => row.id === focusRow);
  const bottomHelp =
    note ||
    (openRow ? visibleRows.find((row) => row.id === openRow)?.help : focusedDef?.help) ||
    tab.help;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (guidePreview) {
        if (event.key === "Escape" || event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          setGuidePreview(false);
        }
        return;
      }

      const row = openRow ? visibleRows.find((item) => item.id === openRow) : undefined;

      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const delta = event.key === "ArrowDown" ? 1 : -1;
        if (row?.kind === "choice") {
          // D-pad moves ONE cursor: its row background and the rounded green
          // marker travel together. The displayed value changes only on Enter.
          const count = optionsFor(row, values).length;
          setOptionCursor((cursor) => Math.max(0, Math.min(count - 1, cursor + delta)));
        } else {
          const count = visibleRows.length;
          const index = visibleRows.findIndex((item) => item.id === focusRow);
          if (count === 0) return;
          const next = (index + delta + count) % count;
          const nextRow = visibleRows[next];
          setFocusRow(nextRow.id);
          setOpenRow(null);
          setNote("");
          requestAnimationFrame(() => {
            listRef.current?.querySelector(`[data-row="${nextRow.id}"]`)?.scrollIntoView({
              block: "nearest",
            });
          });
        }
        return;
      }

      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        if (row) return;
        const focusedStepper = visibleRows.find((item) => item.id === focusRow);
        if (focusedStepper?.kind === "stepper") {
          event.preventDefault();
          const delta = event.key === "ArrowRight" ? 1 : -1;
          setValues((current) => {
            const next = Math.max(-500, Math.min(500, Number(current[focusedStepper.id] || 0) + delta));
            return { ...current, [focusedStepper.id]: String(next) };
          });
          setNote("");
          return;
        }
        if (tab.pages.length < 2) return;
        event.preventDefault();
        const delta = event.key === "ArrowRight" ? 1 : -1;
        choosePage((page + delta + tab.pages.length) % tab.pages.length);
        return;
      }

      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (row?.kind === "choice") {
          const option = optionsFor(row, values)[optionCursor];
          if (option) chooseValue(row, option.value);
          return;
        }
        const focused = visibleRows.find((item) => item.id === focusRow);
        if (!focused) return;
        if (focused.kind === "toggle") toggleValue(focused);
        else toggleRow(focused);
        return;
      }

      if (event.key === "Escape" || event.key === "Backspace") {
        if (row) {
          event.preventDefault();
          setOpenRow(null);
          setNote("");
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openRow, optionCursor, focusRow, visibleRows, currentPage, values, page, tab, guidePreview]);

  const displayValue = (row: VideoRowDef) => {
    if (row.id === "resolution") return resolution;
    if (row.id === "captureInfo") {
      return values.resolution === "1832" && values.aspect === "3:2" && values.sensor === "full"
        ? "Open gate 3:2"
        : `Custom · ${values.aspect}`;
    }
    if (row.id === "qualityInfo") return values.dataFormat;
    if (row.id === "sensor") {
      return values.sensor === "full"
        ? "FULL WIDTH"
        : values.sensor === "crop"
          ? "1:1 CROP · 3X"
          : "1×3 ANAMORPHIC";
    }
    if (row.id === "fps") return `${values.fps}p`;
    if (row.kind === "stepper") {
      const n = Number(values[row.id] || 0);
      return n === 0 ? "OFF" : `${n > 0 ? "+" : "−"}${Math.abs(n)} units`;
    }
    return values[row.id];
  };

  const isToggleOn = (row: VideoRowDef) => row.kind === "toggle" && values[row.id] === "ON";

  if (guidePreview) {
    return (
      <div className="mms-screen mcam-screen mcam-full mcam-guide-preview">
        <div className="mcam-live" style={{ backgroundImage: `url(${SCENES[scene].src})` }} aria-hidden="true" />
        <div className="mcam-scrim" aria-hidden="true" />
        <FramingGuides values={values} />
        <div className="mcam-guide-preview-bar">
          <span className="mcam-guide-preview-title">Cropmarks preview</span>
          <span className="mcam-guide-preview-note">Screen only · never recorded</span>
          <button type="button" className="mcam-guide-preview-back" onClick={() => setGuidePreview(false)}>
            Back to menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mms-screen mcam-screen mcam-full">
      <div className="mcam-live" style={{ backgroundImage: `url(${SCENES[scene].src})` }} aria-hidden="true" />
      <div className="mcam-scrim" aria-hidden="true" />

      <div className="mcam-tabs" role="tablist" aria-label="Video settings tabs">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === tabId}
            aria-label={`${item.title} settings`}
            title={item.title}
            className={`mcam-tab ${item.id === tabId ? "is-active" : ""}`}
            onClick={() => chooseTab(item.id)}
          >
            {TAB_ICON[item.id]}
          </button>
        ))}
        <button
          type="button"
          className="mcam-x"
          aria-label="Preview cropmarks"
          title="Preview cropmarks without the menu"
          onClick={() => setGuidePreview(true)}
        >
          <X size={22} strokeWidth={1.6} />
        </button>
      </div>

      <div className="mcam-pagebar">
        <div className="mcam-pages" role="tablist" aria-label={`${tab.title} pages`}>
          {tab.pages.map((item, index) => (
            <button
              key={item.label}
              type="button"
              role="tab"
              aria-selected={page === index}
              title={item.label}
              aria-label={`Page ${index + 1}: ${item.label}`}
              className={`mcam-page ${page === index ? "is-active" : ""}`}
              onClick={() => choosePage(index)}
            >
              {index + 1}
            </button>
          ))}
        </div>
        <span className="mcam-page-title">{tab.title}</span>
      </div>

      <div
        className={`mcam-list mcam-list--full ${openRow ? "is-active" : ""}`}
        ref={listRef}
      >
        {visibleRows.map((row) => {
          const isOpen = openRow === row.id;
          const isChoiceOpen = isOpen && row.kind === "choice";
          const isFocus = focusRow === row.id;
          return (
            <div
              className={`mcam-field ${isFocus ? "is-focused" : ""} ${isOpen ? "is-open" : ""} ${row.showIf ? "is-child" : ""}`}
              data-row={row.id}
              key={row.id}
            >
              <button
                type="button"
                className={`mcam-row ${isFocus ? "is-focused" : ""} ${isOpen ? "is-open" : ""} ${row.kind === "info" ? "is-info" : ""}`}
                aria-expanded={row.kind === "choice" ? isOpen : undefined}
                onClick={() => (row.kind === "toggle" ? toggleValue(row) : toggleRow(row))}
              >
                <span className="mcam-row-main">
                  <span className="mcam-row-leading" aria-hidden="true" />
                  <span className="mcam-row-label">{row.label}</span>
                  <span
                    className={`mcam-row-value ${isToggleOn(row) ? "is-on" : ""}`}
                    style={!isFocus && GUIDE_HEX[values[row.id]] ? { color: GUIDE_HEX[values[row.id]] } : undefined}
                  >
                    {displayValue(row)}
                    {row.id === "captureInfo" ? (
                      <span className="mcam-row-meta">{" "}{resolution} px</span>
                    ) : null}
                  </span>
                  {row.kind === "choice" ? (
                    <ChevronDown
                      className={`mcam-row-chevron ${isOpen ? "is-flipped" : ""}`}
                      size={17}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  ) : row.kind === "toggle" ? (
                    <span
                      className={`mcam-switch ${isToggleOn(row) ? "is-on" : ""}`}
                      aria-hidden="true"
                    >
                      <i />
                    </span>
                  ) : row.kind === "action" ? (
                    <span className="mcam-row-action-mark" aria-hidden="true">
                      ›
                    </span>
                  ) : null}
                </span>
              </button>

              {isChoiceOpen ? (
                <div className="mcam-accordion">
                  <div className="mcam-options">
                    {optionsFor(row, values).map((option, optionIndex) => {
                      const selected = values[row.id] === option.value;
                      const isCursor = optionCursor === optionIndex;
                      const extraClass = row.id === "sensor" ? option.value : "";
                      return (
                        <button
                          key={option.value}
                          type="button"
                          aria-pressed={selected}
                          aria-current={isCursor ? "true" : undefined}
                          aria-disabled={option.locked || undefined}
                          className={`mcam-option ${extraClass ? `mcam-option--${extraClass}` : ""} ${
                            isCursor ? "is-cursor" : ""
                          } ${option.locked ? "is-locked" : ""} ${option.detail ? "has-detail" : ""}`}
                          onPointerMove={() => setOptionCursor(optionIndex)}
                          onClick={() => chooseValue(row, option.value)}
                        >
                          <span className="mcam-option-main">
                            <span
                              className="mcam-option-label"
                              style={option.color ? { color: option.color } : undefined}
                            >
                              {option.label}
                            </span>
                            {option.detail ? (
                              <span className="mcam-option-detail">{option.detail}</span>
                            ) : null}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="mcam-bottom" aria-live="polite">
        <span className={`mcam-hint ${note ? "is-warning" : ""}`}>{bottomHelp}</span>
        <span className="mcam-output">
          {resolution} · {values.fps}p
        </span>
      </div>
    </div>
  );
}
