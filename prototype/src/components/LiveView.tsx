import type { CSSProperties } from "react";
import forest from "../assets/forest.jpg";
import ridge from "../assets/ridge.jpg";
import { exposureStops, type SceneId, type Settings } from "../model";

export const SCENES: Record<SceneId, { label: string; src: string }> = {
  forest: { label: "Forest", src: forest },
  ridge: { label: "Ridge", src: ridge },
};

const HISTOGRAM = [
  8, 14, 22, 36, 52, 68, 82, 74, 63, 56, 62, 74, 68, 59, 48, 42, 38, 44, 51, 43, 33, 24, 15, 8,
];

const WAVEFORM_PATHS = [0, 1, 2].map((line) => {
  const points: string[] = [];
  for (let x = 0; x <= 168; x += 3) {
    const base = 30 + Math.sin((x / 168) * Math.PI * 2 + line * 0.7) * 10;
    const grain = Math.sin(x * 2.7 + line * 4.1) * 5 + Math.cos(x * 1.3) * 3;
    points.push(`${x},${Math.max(3, Math.min(53, base + grain + line * 2)).toFixed(1)}`);
  }
  return points.join(" ");
});

const VECTOR_TARGETS = [
  { label: "R", x: 28, y: 14 },
  { label: "M", x: 40, y: 17 },
  { label: "B", x: 44, y: 35 },
  { label: "C", x: 36, y: 49 },
  { label: "G", x: 24, y: 46 },
  { label: "Y", x: 20, y: 29 },
] as const;

function VectorTarget({ label, x, y }: { label: string; x: number; y: number }) {
  const bracket = [
    `M${x - 4} ${y - 2}v-2h2`,
    `M${x + 2} ${y - 4}h2v2`,
    `M${x + 4} ${y + 2}v2h-2`,
    `M${x - 2} ${y + 4}h-2v-2`,
  ].join(" ");

  return (
    <g className="vector-target">
      <path d={bracket} />
      <text x={x} y={y + 1.5}>{label}</text>
    </g>
  );
}

interface LiveViewProps {
  scene: SceneId;
  settings: Settings;
  trayOpen: boolean;
  recording: boolean;
}

export function LiveView({ scene, settings, trayOpen, recording }: LiveViewProps) {
  const brightness = Math.min(
    1.55,
    Math.max(0.55, Math.pow(2, exposureStops(settings) * 0.36)),
  );
  const imageStyle: CSSProperties = {
    filter: `brightness(${brightness.toFixed(3)}) saturate(0.94) contrast(1.03)`,
  };

  const scopeVisible =
    !trayOpen && (settings.histogram || settings.waveform || settings.vectorscope);
  const assistVisible =
    !trayOpen && (settings.peaking || settings.zebra || settings.falseColor || settings.magicZoom);

  return (
    <div className={`live-view ${recording ? "is-recording" : ""}`} aria-hidden="true">
      <img className="live-image" src={SCENES[scene].src} alt="" style={imageStyle} />
      <div className="live-vignette" />

      {settings.guides && !trayOpen ? (
        <div className="guides">
          <span className="guide-v guide-v1" />
          <span className="guide-v guide-v2" />
          <span className="guide-h guide-h1" />
          <span className="guide-h guide-h2" />
          <span className="guide-center guide-center-h" />
          <span className="guide-center guide-center-v" />
        </div>
      ) : null}

      {assistVisible ? (
        <div className="assist-strip">
          {settings.peaking ? <span>PEAK {settings.peakingLevel}%</span> : null}
          {settings.zebra ? <span>ZEBRA {settings.zebraLevel}%</span> : null}
          {settings.falseColor ? <span>FALSE COLOR</span> : null}
          {settings.magicZoom ? <span>MAG 2×</span> : null}
        </div>
      ) : null}

      {scopeVisible ? (
        <div className={`scope-dock ${assistVisible ? "scope-dock--offset" : ""}`}>
          {settings.histogram ? (
            <div className="scope scope-histogram">
              <span className="scope-label">HIST</span>
              <div className="histogram-bars">
                {HISTOGRAM.map((height, index) => (
                  <span key={index} style={{ height: `${height}%` }} />
                ))}
              </div>
            </div>
          ) : null}
          {settings.waveform ? (
            <div className="scope scope-waveform">
              <span className="scope-label">WFM</span>
              <svg viewBox="0 0 168 56" preserveAspectRatio="none">
                <line x1="0" y1="18" x2="168" y2="18" />
                <line x1="0" y1="38" x2="168" y2="38" />
                {WAVEFORM_PATHS.map((points, index) => (
                  <polyline
                    key={index}
                    points={points}
                    className={index === 1 ? "wave-main" : "wave-soft"}
                  />
                ))}
              </svg>
            </div>
          ) : null}
          {settings.vectorscope ? (
            <div className="scope scope-vector">
              <span className="scope-label">VEC</span>
              <svg viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="28" className="vector-graticule" />
                <g className="vector-axes">
                  <line x1="4" y1="32" x2="60" y2="32" />
                  <line x1="32" y1="4" x2="32" y2="60" />
                  <line x1="32" y1="32" x2="17" y2="9" className="vector-skin" />
                </g>
                {VECTOR_TARGETS.map((target) => (
                  <VectorTarget key={target.label} {...target} />
                ))}
                <circle cx="38" cy="25" r="8" className="vector-cloud" />
                <circle cx="24" cy="39" r="4.5" className="vector-cloud vector-cloud-b" />
              </svg>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
