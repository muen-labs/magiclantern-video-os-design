export type TabId = "record" | "monitor" | "audio" | "media" | "setup";

export type RecordField = "mode" | "fps" | "shutter" | "iris" | "iso" | "wb";

export type SceneId = "forest" | "ridge";

export type SdFrequency = "standard" | "160";

export type AccessMode = "SDR104" | "SDR50";

export type PreviewMode = "Auto" | "Real-time" | "Framing" | "Frozen LV";

export interface CapturePreset {
  id: string;
  name: string;
  note: string;
  short: string;
  family: string;
}

export interface Option<T> {
  value: T;
  label: string;
  sublabel?: string;
}

export interface Settings {
  fps: number;
  shutter: string;
  iris: number;
  iso: number;
  wb: number;
  tint: number;

  capturePreset: string;
  quality: string;
  offSpeed: boolean;
  offSpeedFps: number;
  preRecord: boolean;

  previewMode: PreviewMode;
  zebra: boolean;
  zebraLevel: number;
  peaking: boolean;
  peakingLevel: number;
  magicZoom: boolean;
  falseColor: boolean;
  histogram: boolean;
  waveform: boolean;
  vectorscope: boolean;
  guides: boolean;

  audioEnabled: boolean;
  audioInput: string;
  analogGain: number;
  agc: boolean;
  windFilter: boolean;
  sampleRate: string;
  audioDelay: number;

  sdFrequency: SdFrequency;
  sdAccessMode: AccessMode;
  sdRestartRequired: boolean;

  screenDim: string;
  menuAutoExit: string;
  touchBeep: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  fps: 23.976,
  shutter: "1/48",
  iris: 2.8,
  iso: 400,
  wb: 5600,
  tint: 0,

  capturePreset: "hd1080",
  quality: "14lossless",
  offSpeed: false,
  offSpeedFps: 29.97,
  preRecord: false,

  previewMode: "Auto",
  zebra: false,
  zebraLevel: 95,
  peaking: false,
  peakingLevel: 50,
  magicZoom: false,
  falseColor: false,
  histogram: false,
  waveform: false,
  vectorscope: false,
  guides: false,

  audioEnabled: true,
  audioInput: "Internal stereo",
  analogGain: 17,
  agc: false,
  windFilter: false,
  sampleRate: "48 kHz",
  audioDelay: 0,

  sdFrequency: "standard",
  sdAccessMode: "SDR104",
  sdRestartRequired: false,

  screenDim: "30 sec",
  menuAutoExit: "60 sec",
  touchBeep: true,
};

// Prototype shortlist only. The production picker must show only presets that
// have been verified on EOS M; raw crop controls never belong on this surface.
export const CAPTURE_PRESETS: CapturePreset[] = [
  { id: "hd1080", name: "HD 1080p", short: "HD 1080p", note: "Balanced crop", family: "1×1" },
  { id: "1x3-45", name: "4.5K 1×3", short: "4.5K 1×3", note: "Anamorphic", family: "1×3" },
  { id: "1x1-3k", name: "3K 1×1", short: "3K 1×1", note: "Pixel crop", family: "1×1" },
  { id: "fullres", name: "Full-Res LV", short: "Full-Res", note: "Open gate", family: "1×3" },
];

export const FRAME_RATES: Option<number>[] = [
  { value: 23.976, label: "23.976" },
  { value: 24, label: "24.000" },
  { value: 25, label: "25.000" },
  { value: 29.97, label: "29.970" },
];

export const OFF_SPEED_RATES = [25, 29.97, 30, 50, 59.94];

export const SHUTTER_OPTIONS = ["Auto", "1/24", "1/30", "1/48", "1/60", "1/100", "1/125"];

export const IRIS_OPTIONS = [1.8, 2, 2.8, 4, 5.6, 8];

export const ISO_OPTIONS = [100, 200, 400, 800, 1600, 3200, 6400];

export const WB_OPTIONS = [3200, 4300, 5600, 6500];

export const QUALITY_OPTIONS: Option<string>[] = [
  { value: "14lossless", label: "14-bit lossless" },
  { value: "12lossless", label: "12-bit lossless" },
  { value: "11-8lossless", label: "11…8 lossless" },
  { value: "14", label: "14-bit" },
  { value: "12", label: "12-bit" },
  { value: "10", label: "10-bit" },
];

export const PREVIEW_OPTIONS: Option<PreviewMode>[] = [
  { value: "Auto", label: "Auto" },
  { value: "Real-time", label: "Real-time" },
  { value: "Framing", label: "Framing" },
  { value: "Frozen LV", label: "Frozen LV" },
];

export const PREVIEW_NOTES: Record<PreviewMode, string> = {
  Auto: "ML chooses for the active capture mode.",
  "Real-time": "Camera LiveView · colour and speed · framing may drift in crop modes.",
  Framing: "ML-rendered · slower and low-res · correct framing in supported presets.",
  "Frozen LV": "Freezes LiveView for speed · framing preview while Global Draw is on.",
};

export const AUDIO_INPUTS: Option<string>[] = [
  { value: "Internal stereo", label: "Internal" },
  { value: "External stereo", label: "External" },
  { value: "Auto", label: "Auto" },
];

export const SAMPLE_RATES = ["48 kHz", "44.1 kHz", "22 kHz"];

export const ANALOG_GAINS = [0, 10, 17, 20, 23, 26, 29, 32];

export const SCREEN_DIMS = ["Never", "30 sec", "60 sec"];

export const MENU_AUTO_EXITS = ["Off", "30 sec", "60 sec"];

export const MAX_RECORDING_SECONDS = 3600;

export function fpsLabel(fps: number): string {
  if (Number.isInteger(fps)) return fps.toFixed(3);
  return fps.toFixed(3);
}

export function fpsP(fps: number): string {
  return `${fps.toFixed(3)}p`;
}

export function irisLabel(iris: number): string {
  return `f/${iris.toFixed(1)}`;
}

export function wbLabel(wb: number): string {
  return `${wb}K`;
}

export function shutterAngle(shutter: string, fps: number): string {
  if (shutter === "Auto") return "AUTO";
  const denominator = Number(shutter.split("/")[1]);
  if (!Number.isFinite(denominator) || !denominator) return "";
  return `${Math.round((360 * fps) / denominator)}°`;
}

export function qualityLabel(value: string): string {
  return QUALITY_OPTIONS.find((item) => item.value === value)?.label ?? value;
}

export function exposureStops(settings: Settings): number {
  const isoStops = Math.log2(settings.iso / 400);
  const irisStops = 2 * Math.log2(2.8 / settings.iris);
  const denominator = Number(settings.shutter.split("/")[1]);
  const shutterStops = denominator ? Math.log2(denominator / 48) : 0;
  return isoStops + irisStops + shutterStops;
}

export function timecode(ms: number, fps: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const frames = Math.floor(((ms % 1000) / 1000) * fps);
  return [hours, minutes, seconds, frames].map((n) => String(n).padStart(2, "0")).join(":");
}
