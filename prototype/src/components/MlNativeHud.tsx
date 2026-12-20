import { Settings } from "lucide-react";
import forest from "../assets/forest.jpg";
import ridge from "../assets/ridge.jpg";
import type { SceneId } from "../model";

export type VuMeterSize = "compact" | "standard" | "large";

interface MlNativeHudProps {
  scene: SceneId;
  recording: boolean;
  vuSize?: VuMeterSize;
  temperatureC?: number;
  batteryPercent?: number;
  onOpenSettings?: () => void;
}

const SCENE_SRC: Record<SceneId, string> = { forest, ridge };

// Geometry and labels are taken from the user's native-ML HUD photo:
// two-line audio meter at top-left, dot row, RAW/Alo/temp/FPS/timer on the
// right, thin AF corner brackets, and one condensed status line at the foot.
// Only the VU fill/peak colour is deliberately changed, to orange.

export function MlNativeHud({ scene, recording, vuSize = "standard", temperatureC = 26, batteryPercent = 58, onOpenSettings }: MlNativeHudProps) {
  const levels = recording
    ? [
        { label: "L INT", value: "−35", pct: 29 },
        { label: "R INT", value: "−34", pct: 36 },
      ]
    : [
        { label: "L INT", value: "−25", pct: 55 },
        { label: "R INT", value: "−20", pct: 63 },
      ];

  const footer = ["24mm", "f/2.8", "N/A", "ISOA1600", "5000K", "22cm", "AF", "-1.0"];
  const battery = Math.max(0, Math.min(100, Math.round(batteryPercent)));
  const batteryState = battery <= 10 ? "is-critical" : battery <= 20 ? "is-low" : "";

  return (
    <div className={`mln-screen mln-vu-${vuSize}`} data-recording={recording}>
      <div className="mln-image" style={{ backgroundImage: `url(${SCENE_SRC[scene]})` }} />

      <div className="mln-topbar">
        <div className="mln-audio" aria-label="Audio VU meters">
          {levels.map((meter) => (
            <div className="mln-meter-row" key={meter.label}>
              <span className="mln-meter-label">{meter.label} {meter.value}</span>
              <span className="mln-meter-track">
                <span className="mln-meter-fill" style={{ width: `${meter.pct}%` }} />
                <span className="mln-meter-peak" style={{ left: `${meter.pct}%` }} />
              </span>
            </div>
          ))}
        </div>

        <span className="mln-dots" aria-hidden="true">{Array.from({ length: 6 }, (_, index) => <i key={index} />)}</span>

        <div className="mln-top-status">
          <span className="mln-raw">RAW</span>
          {/* ALO, temperature and FPS are hidden in normal use. Temperature
              returns only as an overheating warning (ML: 50°C orange, 60°C red). */}
          {temperatureC >= 50 ? (
            <span className={`mln-temp-warning ${temperatureC >= 60 ? "is-hot" : ""}`}>{temperatureC}°C</span>
          ) : null}
        </div>

        {recording ? (
          <span className="mln-state is-recording" aria-label="Recording">
            <i className="mln-rec-dot" aria-hidden="true" />
            <span>REC</span>
            <span className="mln-timecode">00:00:00:00</span>
          </span>
        ) : (
          <span className="mln-state is-standby">
            <span>STBY</span>
            <span className="mln-timecode">00:00:00:00</span>
          </span>
        )}
      </div>

      <div className="mln-brackets" aria-hidden="true">
        <i className="mln-corner mln-corner--tl" />
        <i className="mln-corner mln-corner--tr" />
        <i className="mln-corner mln-corner--bl" />
        <i className="mln-corner mln-corner--br" />
      </div>

      <div className="mln-bottombar">
        {/* The orange settings gear replaces Mv/3x3 inside the bottom bar.
            It is the single-tap route into the ML menu; no Trash or Q needed. */}
        <button
          type="button"
          className="mln-settings-button"
          aria-label="Open ML settings and menu"
          title="ML settings"
          onClick={onOpenSettings}
        >
          <span className="mln-settings-glyph">
            <Settings aria-hidden="true" size={21} strokeWidth={2} />
          </span>
        </button>
        {footer.map((item) => <span key={item} className={item.startsWith("ISO") ? "mln-iso" : undefined}>{item}</span>)}
        <span className={`mln-battery-group ${batteryState}`} aria-label={`Battery ${battery} percent${battery <= 10 ? ", critically low" : battery <= 20 ? ", low" : ""}`}>
          <span className="mln-battery"><i style={{ width: `${battery}%` }} /></span>
          <span>{battery}%</span>
        </span>
      </div>
    </div>
  );
}
