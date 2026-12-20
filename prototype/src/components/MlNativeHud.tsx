import { Fragment } from "react";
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
  vuMode?: "auto" | "full";
  vuHot?: boolean;
  onOpenSettings?: () => void;
}

const SCENE_SRC: Record<SceneId, string> = { forest, ridge };

// Geometry and labels are taken from the user's native-ML HUD photo:
// two-line audio meter at top-left, dot row, RAW/Alo/temp/FPS/timer on the
// right, thin AF corner brackets, and one condensed status line at the foot.
// Only the VU fill/peak colour is deliberately changed, to orange.

export function MlNativeHud({ scene, recording, vuSize = "standard", temperatureC = 26, batteryPercent = 58, vuMode = "auto", vuHot = false, onOpenSettings }: MlNativeHudProps) {
  // ML audio-common.c: solid bar from fast level, detached 16px peak block,
  // dB maps linearly from -40..0. Bar colors below are ML's thresholds; the
  // two blue peak levels are intentionally substituted with orange.
  const levels = vuHot
    ? [
        { label: "L INT", value: "−01", fast: -2, peak: -1 },
        { label: "R INT", value: "−03", fast: -4, peak: -3 },
      ]
    : recording
      ? [
          { label: "L INT", value: "−35", fast: -38, peak: -35 },
          { label: "R INT", value: "−34", fast: -36, peak: -34 },
        ]
      : [
          { label: "L INT", value: "−25", fast: -30, peak: -25 },
          { label: "R INT", value: "−20", fast: -28, peak: -20 },
        ];
  // Auto mode keeps the top-left clear while the signal is quiet. ML calls
  // red from -3 dB upward (both bar and peak); only then do the meters appear.
  const showVu = vuMode === "full" || vuHot;
  const meterPct = (db: number) => Math.max(0, Math.min(100, ((db + 40) / 40) * 100));
  const barColour = (db: number) => db < -25 ? "#efefef" : db < -12 ? "#168b32" : db < -3 ? "#ffd83b" : "#aa4734";
  const peakColour = (db: number) => db < -12 ? "#ff8b1f" : db < -3 ? "#ffe044" : "#ff493f";

  const footer = ["24mm", "f/2.8", "N/A", "ISOA1600", "5000K", "22cm", "AF", "-1.0"];
  const battery = Math.max(0, Math.min(100, Math.round(batteryPercent)));
  const batteryState = battery <= 10 ? "is-critical" : battery <= 20 ? "is-low" : "";

  return (
    <div className={`mln-screen mln-vu-${vuSize}`} data-recording={recording}>
      <div className="mln-image" style={{ backgroundImage: `url(${SCENE_SRC[scene]})` }} />

      <div className="mln-topbar">
        {showVu ? (
          <>
            <div className="mln-audio" aria-label="Audio VU meters">
              {levels.map((meter, index) => (
                <Fragment key={meter.label}>
                  <div className="mln-meter-row">
                    <span className="mln-meter-label">{meter.label} {meter.value}</span>
                    <span className="mln-meter-track">
                      <span className="mln-meter-fill" style={{ width: `${meterPct(meter.fast)}%`, background: barColour(meter.fast) }} />
                      <span className="mln-meter-peak" style={{ left: `${meterPct(meter.peak)}%`, background: peakColour(meter.peak) }} />
                    </span>
                  </div>
                  {index === 0 ? <span className="mln-meter-ticks" aria-hidden="true" /> : null}
                </Fragment>
              ))}
            </div>
            <span className="mln-dots" aria-hidden="true">{Array.from({ length: 6 }, (_, index) => <i key={index} />)}</span>
          </>
        ) : null}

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
