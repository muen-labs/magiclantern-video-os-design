import { Settings as SettingsIcon } from "lucide-react";
import {
  fpsLabel,
  irisLabel,
  qualityLabel,
  shutterAngle,
  timecode,
  wbLabel,
  type CapturePreset,
  type RecordField,
  type Settings,
} from "../model";

interface RecordHudProps {
  settings: Settings;
  preset: CapturePreset;
  activeField: RecordField | null;
  recording: boolean;
  overlaySheetOpen: boolean;
  elapsedMs: number;
  onSelectField: (field: RecordField) => void;
  onOpenOverlaySheet: () => void;
  onOpenSettings: () => void;
}

// Illustrative measured card speed; matches the Media page.
const WRITE_SPEED_MBPS = 62.4;
const AUDIO_LEFT_DBFS = -12.4;
const AUDIO_RIGHT_DBFS = -14.1;

function BatteryGlyph() {
  return (
    <svg className="battery-glyph" viewBox="0 0 26 12" aria-hidden="true">
      <rect x="0.75" y="0.75" width="21.5" height="10.5" rx="2" />
      <rect x="3" y="3" width="16" height="6" rx="0.75" className="battery-fill" />
      <path d="M23.5 4.2v3.6" />
    </svg>
  );
}

/** BMPCC-style monitor glyph: a rounded LCD frame with four inner corner brackets. */
function MonitorGlyph() {
  return (
    <svg
      className="record-overlay-button__icon"
      viewBox="0 0 24 20"
      width="19"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="1.35" y="1.35" width="21.3" height="17.3" rx="2.7" />
      <path d="M7 9.1V7h3.1M14 7h3v2.1M17 10.9V13h-3M10 13H7v-2.1" />
    </svg>
  );
}

const FIELD_LABELS: Record<RecordField, string> = {
  mode: "RESOLUTION",
  fps: "FPS",
  shutter: "SHUTTER",
  iris: "IRIS",
  iso: "ISO",
  wb: "WHITE BAL",
};

export function RecordHud({
  settings,
  preset,
  activeField,
  recording,
  overlaySheetOpen,
  elapsedMs,
  onSelectField,
  onOpenOverlaySheet,
  onOpenSettings,
}: RecordHudProps) {
  const fieldReadout = (field: RecordField): string => {
    switch (field) {
      case "mode":
        return `${preset.short}, ${preset.family}, ${preset.note}`;
      case "fps":
        return `${fpsLabel(settings.fps)} frames per second${
          settings.offSpeed ? `, off-speed target ${settings.offSpeedFps.toFixed(3)}` : ""
        }`;
      case "shutter":
        return settings.shutter === "Auto"
          ? "AUTO"
          : `${shutterAngle(settings.shutter, settings.fps)}, ${settings.shutter} second`;
      case "iris":
        return irisLabel(settings.iris);
      case "iso":
        return String(settings.iso);
      case "wb":
        return `${wbLabel(settings.wb)} white balance`;
    }
  };

  const field = (id: RecordField, value: string) => (
    <button
      key={id}
      type="button"
      className={`record-field record-field--${id} ${activeField === id ? "is-active" : ""}`}
      aria-label={`${FIELD_LABELS[id]}: ${fieldReadout(id)}. Open value picker.`}
      aria-pressed={activeField === id}
      onClick={() => onSelectField(id)}
    >
      <span className="record-field__label">{FIELD_LABELS[id]}</span>
      <span className="record-field__value">{value}</span>
    </button>
  );

  const overlays = [
    { label: "Zebra", active: settings.zebra },
    { label: "False colour", active: settings.falseColor },
    { label: "Peaking", active: settings.peaking },
    { label: "Frame or grid", active: settings.guides },
  ];
  const overlaySummary = overlays
    .map(({ label, active }) => `${label} ${active ? "on" : "off"}`)
    .join(", ");
  const activeOverlayCount = overlays.filter(({ active }) => active).length;

  return (
    <div className="record-hud">
      <div className="record-hud__controls">
        {field("mode", preset.short)}
        {field("fps", fpsLabel(settings.fps))}
        {field("shutter", shutterAngle(settings.shutter, settings.fps))}

        <div className="record-hud__clock">
          <div className={`record-hud__timecode ${recording ? "is-recording" : ""}`}>
            {recording ? <span className="rec-dot" /> : null}
            <span>{timecode(elapsedMs, settings.fps)}</span>
          </div>
          {recording ? (
            <div
              className="record-hud__rec-info"
              data-health="good"
              aria-label={`Recording. SD write speed is green: ${WRITE_SPEED_MBPS.toFixed(1)} megabytes per second`}
            >
              <span className="record-hud__rec-label">SD</span>
              <span className="record-hud__rec-speed">
                {WRITE_SPEED_MBPS.toFixed(1)} MB/s
              </span>
            </div>
          ) : (
            <div className="record-hud__quality">
              <span className="record-hud__raw">RAW</span>
              <span>{qualityLabel(settings.quality)}</span>
            </div>
          )}
        </div>

        {field("iris", irisLabel(settings.iris))}
        {field("iso", String(settings.iso))}
        {field("wb", wbLabel(settings.wb))}

        <button
          type="button"
          className={`record-overlay-button ${activeOverlayCount > 0 ? "is-active" : ""} ${overlaySheetOpen ? "is-open" : ""}`}
          aria-label={`Overlays: ${overlaySummary}. Open overlay controls.`}
          aria-expanded={overlaySheetOpen}
          aria-haspopup="dialog"
          title="Overlay controls"
          onClick={onOpenOverlaySheet}
        >
          <MonitorGlyph />
          <span className="record-overlay-button__label" aria-hidden="true">
            OVL
          </span>
          {activeOverlayCount > 0 ? (
            <span className="record-overlay-button__count" aria-hidden="true">
              {activeOverlayCount}
            </span>
          ) : null}
        </button>

        <div className="record-hud__utility">
          <div className="record-hud__status-right">
            <span className="record-hud__battery">
              <BatteryGlyph />
              <span>82%</span>
            </span>
            <button
              type="button"
              className="record-settings-button"
              aria-label="Open Video OS settings"
              title="Open settings"
              onClick={onOpenSettings}
            >
              <SettingsIcon size={16} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div
        className={`record-vu ${recording && settings.audioEnabled ? "is-live" : ""} ${
          settings.audioEnabled ? "" : "is-off"
        }`}
        role="img"
        aria-label={
          settings.audioEnabled
            ? `Audio meters: left ${AUDIO_LEFT_DBFS.toFixed(1)} dBFS, right ${AUDIO_RIGHT_DBFS.toFixed(1)} dBFS.`
            : "Audio meters: muted, left and right silent."
        }
      >
        <div className="record-vu__row">
          <span className="record-vu__channel" aria-hidden="true">
            L
          </span>
          <span className="record-vu__track" aria-hidden="true">
            <span className="record-vu__fill record-vu__fill--l" />
            <span className="record-vu__tick record-vu__tick--12" />
            <span className="record-vu__tick record-vu__tick--3" />
          </span>
        </div>
        <div className="record-vu__row">
          <span className="record-vu__channel" aria-hidden="true">
            R
          </span>
          <span className="record-vu__track" aria-hidden="true">
            <span className="record-vu__fill record-vu__fill--r" />
            <span className="record-vu__tick record-vu__tick--12" />
            <span className="record-vu__tick record-vu__tick--3" />
          </span>
        </div>
      </div>
    </div>
  );
}
