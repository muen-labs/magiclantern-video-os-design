import forest from "../assets/forest.jpg";
import ridge from "../assets/ridge.jpg";
import type { SceneId } from "../model";

export type VuMeterSize = "compact" | "standard" | "large";

interface MlNativeHudProps {
  scene: SceneId;
  recording: boolean;
  vuSize?: VuMeterSize;
}

const SCENE_SRC: Record<SceneId, string> = { forest, ridge };

// Geometry and labels are taken from the user's native-ML HUD photo:
// two-line audio meter at top-left, dot row, RAW/Alo/temp/FPS/timer on the
// right, thin AF corner brackets, and one condensed status line at the foot.
// Only the VU fill/peak colour is deliberately changed, to orange.

export function MlNativeHud({ scene, recording, vuSize = "standard" }: MlNativeHudProps) {
  const levels = recording
    ? [
        { label: "L INT", value: "−35", pct: 29 },
        { label: "R INT", value: "−34", pct: 36 },
      ]
    : [
        { label: "L INT", value: "−25", pct: 55 },
        { label: "R INT", value: "−20", pct: 63 },
      ];

  const footer = ["Mv", "3x3", "24mm", "f/2.8", "N/A", "ISOA1600", "5000K", "22cm", "AF", "-1.0"];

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
          {/* ALO is hidden: this shoot uses RAW with Canon ALO set to OFF. */}
          <span>26°C</span>
          <span>23.971</span>
          <span className={`mln-timer ${recording ? "is-recording" : ""}`}>{recording ? <i className="mln-rec-dot" aria-hidden="true" /> : null}{recording ? "00:04" : "00:00"}</span>
        </div>
      </div>

      <div className="mln-brackets" aria-hidden="true">
        <i className="mln-corner mln-corner--tl" />
        <i className="mln-corner mln-corner--tr" />
        <i className="mln-corner mln-corner--bl" />
        <i className="mln-corner mln-corner--br" />
      </div>

      <div className="mln-bottombar">
        {footer.map((item) => <span key={item}>{item}</span>)}
        <span className="mln-battery" aria-label="Battery 58 percent"><i /></span>
        <span>58%</span>
      </div>
    </div>
  );
}
