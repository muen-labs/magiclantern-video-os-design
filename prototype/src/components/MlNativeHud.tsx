import { useEffect, useState } from "react";
import { Settings } from "lucide-react";
import forest from "../assets/forest.jpg";
import ridge from "../assets/ridge.jpg";
import type { SceneId } from "../model";
import { MlVectorscope } from "./MlVectorscope";

export type VuMeterSize = "compact" | "standard" | "large";

interface MlNativeHudProps {
  scene: SceneId;
  recording: boolean;
  vuSize?: VuMeterSize;
  temperatureC?: number;
  batteryPercent?: number;
  vuMode?: "auto" | "full";
  vuHot?: boolean;
  vectorscope?: boolean;
  onOpenSettings?: () => void;
}

const SCENE_SRC: Record<SceneId, string> = { forest, ridge };

// Geometry and labels follow the user's native-ML HUD photo: thin AF corner
// brackets and one condensed status bar at the foot. Header feedback is the
// R5C-style centre state + RAW. Audio is the 70D-style camera segmented L/R meter.

const VU_SEGMENTS = 20;
const VU_PEAK_HOLD_MS = 1500;

export function MlNativeHud({ scene, recording, vuSize = "standard", temperatureC = 26, batteryPercent = 58, vuMode = "auto", vuHot = false, vectorscope = false, onOpenSettings }: MlNativeHudProps) {
  // Camera-style L/R only: no INT/EXT labels. dB maps linearly -40..0 to20 blocks.
  const levels = vuHot
    ? [{ label: "L", db: -1 }, { label: "R", db: -3 }]
    : recording
      ? [{ label: "L", db: -35 }, { label: "R", db: -34 }]
      : [{ label: "L", db: -25 }, { label: "R", db: -20 }];
  const showVu = vuMode === "full" || vuHot;
  const litCount = (db: number) => Math.max(0, Math.min(VU_SEGMENTS, Math.round(((db + 40) / 40) * VU_SEGMENTS)));
  const signalKey = levels.map((meter) => `${meter.label}:${meter.db}`).join("|");

  // The highest white block flashes orange on a new peak and is held for1.5s.
  const [heldPeaks, setHeldPeaks] = useState<Array<number | null>>([null, null]);
  useEffect(() => {
    if (!showVu) {
      setHeldPeaks([null, null]);
      return;
    }
    setHeldPeaks(levels.map((meter) => {
      const count = litCount(meter.db);
      return count > 0 ? count - 1 : null;
    }));
    const id = window.setTimeout(() => setHeldPeaks([null, null]), VU_PEAK_HOLD_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signalKey, showVu]);

  const footer = ["24mm", "f/2.8", "N/A", "ISOA1600", "5000K", "22cm", "AF", "-1.0"];
  const battery = Math.max(0, Math.min(100, Math.round(batteryPercent)));
  const batteryState = battery <= 10 ? "is-critical" : battery <= 20 ? "is-low" : "";

  return (
    <div className={`mln-screen mln-vu-${vuSize}`} data-recording={recording}>
      <div className="mln-image" style={{ backgroundImage: `url(${SCENE_SRC[scene]})` }} />

      <div className="mln-topbar">
        {showVu ? (
          <div className="mln-audio mln-camera-vu" aria-label="Camera-style L and R audio level meter">
            <div className="mln-camera-scale" aria-hidden="true">
              <span className="mln-camera-scale-start">−dB 40</span>
              <span className="mln-camera-scale-12">12</span>
              <span className="mln-camera-scale-0">0</span>
            </div>
            {levels.map((meter, rowIndex) => {
              const count = litCount(meter.db);
              return (
                <div className="mln-camera-row" key={meter.label}>
                  <span className="mln-camera-channel">{meter.label}</span>
                  <span className="mln-camera-squares">
                    {Array.from({ length: VU_SEGMENTS }, (_, index) => {
                      const levelClass = index >= VU_SEGMENTS - 1 ? "is-red" : index >= 14 ? "is-yellow" : "is-lit";
                      return (
                        <i
                          key={index}
                          className={index === heldPeaks[rowIndex] ? "is-peak" : index < count ? levelClass : undefined}
                        />
                      );
                    })}
                  </span>
                </div>
              );
            })}
            <span className="mln-camera-target-line" aria-hidden="true" />
          </div>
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

      {vectorscope ? <MlVectorscope /> : null}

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
