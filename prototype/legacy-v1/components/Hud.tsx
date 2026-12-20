import {
  fpsLabel,
  fpsP,
  irisLabel,
  timecode,
  wbLabel,
  type CapturePreset,
  type HudDensity,
  type HudField,
  type Settings,
} from "../model";
import { HUD_FIELDS } from "../model";

interface HudProps {
  settings: Settings;
  density: HudDensity;
  activeField: HudField | null;
  onSelectField: (field: HudField) => void;
  recording: boolean;
  elapsedMs: number;
  preset: CapturePreset;
}

function BatteryGlyph() {
  return (
    <svg className="battery-glyph" viewBox="0 0 26 12" aria-hidden="true">
      <rect x="0.75" y="0.75" width="21.5" height="10.5" rx="2" />
      <rect x="3" y="3" width="16" height="6" rx="0.75" className="battery-fill" />
      <path d="M23.5 4.2v3.6" />
    </svg>
  );
}

function FieldValue({ field, settings }: { field: HudField; settings: Settings }) {
  switch (field) {
    case "fps":
      return <>{fpsLabel(settings.fps)}</>;
    case "shutter":
      return <>{settings.shutter}</>;
    case "iris":
      return <>{irisLabel(settings.iris)}</>;
    case "iso":
      return <>{settings.iso}</>;
    case "wb":
      return <>{wbLabel(settings.wb)}</>;
  }
}

export function Hud({
  settings,
  density,
  activeField,
  onSelectField,
  recording,
  elapsedMs,
  preset,
}: HudProps) {
  if (density === "clean" && !recording) return null;
  if (density === "clean" && recording) {
    return (
      <div className="hud hud--clean" aria-live="polite">
        <div className="hud-clean-rec">
          <span className="rec-dot" />
          <span>REC</span>
          <span className="hud-clean-time">{timecode(elapsedMs, settings.fps)}</span>
        </div>
      </div>
    );
  }

  const compact = density === "minimal";
  const frameRate = settings.offSpeed
    ? `${fpsP(settings.fps)} → ${settings.offSpeedFps.toFixed(3)}`
    : fpsP(settings.fps);

  return (
    <div className={`hud hud--${density}`}>
      {!compact ? (
        <div className="hud-status">
          <div className="hud-format">
            <span className="raw-badge">RAW</span>
            <span className="hud-preset">{preset.short}</span>
            <span className="hud-sep">·</span>
            <span>{frameRate}</span>
          </div>
          <div
            className={`hud-timecode ${recording ? "is-recording" : ""}`}
            aria-label={recording ? `Recording, ${timecode(elapsedMs, settings.fps)}` : "Standby"}
          >
            {recording ? <span className="rec-dot" /> : null}
            <span>{recording ? timecode(elapsedMs, settings.fps) : "STBY"}</span>
          </div>
          <div className="hud-status-right">
            <span className="hud-temp">38°C</span>
            <span className="hud-battery">
              <BatteryGlyph />
              <span>82%</span>
            </span>
          </div>
        </div>
      ) : recording ? (
        <div className="hud-minimal-rec">
          <span className="rec-dot" />
          <span>{timecode(elapsedMs, settings.fps)}</span>
        </div>
      ) : null}

      <div className="hud-values">
        {HUD_FIELDS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            className={`hud-field ${activeField === id ? "is-active" : ""}`}
            aria-label={`Adjust ${label}: ${String(
              id === "fps"
                ? fpsLabel(settings.fps)
                : id === "shutter"
                  ? settings.shutter
                  : id === "iris"
                    ? irisLabel(settings.iris)
                    : id === "iso"
                      ? settings.iso
                      : wbLabel(settings.wb),
            )}`}
            aria-pressed={activeField === id}
            onClick={() => onSelectField(id)}
          >
            <span className="hud-field-label">{label}</span>
            <span className="hud-field-value">
              <FieldValue field={id} settings={settings} />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
