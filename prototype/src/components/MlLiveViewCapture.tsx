import { useEffect, useMemo, useState } from "react";
import forest from "../assets/forest.jpg";
import ridge from "../assets/ridge.jpg";
import type { SceneId } from "../model";

type FieldId = "shutter" | "aperture" | "iso" | "wb";

const SCENE_SRC: Record<SceneId, string> = { forest, ridge };

const FIELDS: Array<{ id: FieldId; label: string; left: number }> = [
  { id: "shutter", label: "SHUTTER", left: 12 },
  { id: "aperture", label: "APERTURE", left: 188 },
  { id: "iso", label: "ISO", left: 364 },
  { id: "wb", label: "WHITE BALANCE", left: 540 },
];

const SHUTTER_VALUES = ["1/20", "1/25", "1/30", "1/33", "1/40", "1/50", "1/60", "1/80", "1/100"];
const ISO_VALUES = [
  "ISOA1600D+",
  "ISOA2000D+",
  "ISOA2500D+",
  "ISOA3000D+",
  "ISOA3200D+",
];

interface MlLiveViewCaptureProps {
  scene: SceneId;
  recording: boolean;
}

// This is a measured reconstruction of the current native ML LiveView HUD.
// Geometry comes from src/videoos_hud.c and the native camera code:
// 720x480, 16:9 LiveView area y=37..442, cards x=12/188/364/540 y=394,
// each 170x76.  It is intentionally NOT the old BMPCC-style concept.
export function MlLiveViewCapture({ scene, recording }: MlLiveViewCaptureProps) {
  const [active, setActive] = useState<FieldId | null>(null);
  const [shutterIndex, setShutterIndex] = useState(3);
  const [isoIndex, setIsoIndex] = useState(2);
  const [wb, setWb] = useState(6500);

  useEffect(() => {
    setIsoIndex(recording ? 3 : 2);
    setActive(null);
  }, [recording]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  const value = useMemo(() => {
    return {
      shutter: SHUTTER_VALUES[shutterIndex],
      aperture: "",
      iso: ISO_VALUES[isoIndex],
      wb: `${wb}K`,
    } satisfies Record<FieldId, string>;
  }, [isoIndex, shutterIndex, wb]);

  const adjust = (field: FieldId, sign: number) => {
    if (field === "shutter") {
      setShutterIndex((i) => Math.max(0, Math.min(SHUTTER_VALUES.length - 1, i + sign)));
    } else if (field === "iso") {
      setIsoIndex((i) => Math.max(0, Math.min(ISO_VALUES.length - 1, i + sign)));
    } else if (field === "wb") {
      setWb((k) => Math.max(3200, Math.min(10000, k + sign * 100)));
    }
  };

  const audio = recording
    ? { left: -35, right: -34 }
    : { left: -25, right: -20 };
  const topItems = recording
    ? ["27°C", "MVI_0003", "23.973", "13:15"]
    : ["23°C", "29.958", "236.8GB"];

  return (
    <div
      className="mlc-screen"
      data-recording={recording}
      onClick={() => setActive(null)}
    >
      <div className="mlc-image" style={{ backgroundImage: `url(${SCENE_SRC[scene]})` }} />
      <div className="mlc-letterbox mlc-letterbox--top" />
      <div className="mlc-letterbox mlc-letterbox--bottom" />

      <div className="mlc-topbar" aria-hidden="true">
        <div className="mlc-meter">
          {[
            { label: "L INT", value: audio.left },
            { label: "R INT", value: audio.right },
          ].map((row) => (
            <div className="mlc-meter-row" key={row.label}>
              <span className="mlc-meter-label">
                {row.label} {row.value.toString().padStart(2, "0").replace("-", "−")}
              </span>
              <span className="mlc-meter-bar">
                <span className="mlc-meter-fill" />
                <span className="mlc-meter-peak" />
              </span>
            </div>
          ))}
          <span className="mlc-meter-ticks" />
        </div>

        <div className="mlc-top-items">
          {topItems.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      </div>

      <div className="mlc-center-marker" aria-hidden="true">
        <span className="mlc-center-square" />
        <span>{recording ? "25%" : "21%"}</span>
      </div>

      {FIELDS.map((field) => (
        <button
          type="button"
          key={field.id}
          className={`mlc-card ${active === field.id ? "is-active" : ""}`}
          style={{ left: field.left }}
          aria-label={`${field.label}: ${value[field.id] || "no value"}`}
          onClick={(event) => {
            event.stopPropagation();
            setActive((current) => (current ? null : field.id));
          }}
        >
          <span className="mlc-card-label">{field.label}</span>
          <span className={`mlc-card-value ${field.id === "iso" ? "is-warn" : ""}`}>
            {value[field.id]}
          </span>
        </button>
      ))}

      {/* ML's RGB histogram, at its native 128x54 position.  It overlaps the
          WHITE BALANCE card exactly as in the camera photos. */}
      <svg className="mlc-histogram" viewBox="0 0 128 54" aria-hidden="true">
        <rect x="0" y="0" width="128" height="54" fill="#020202" />
        <path
          d="M2 53 L2 46 L8 48 L14 35 L20 31 L26 26 L32 29 L38 20 L44 28 L50 30 L56 22 L62 26 L68 18 L74 13 L80 7 L86 4 L92 6 L98 2 L104 7 L110 4 L116 10 L121 7 L126 13 L126 53 Z"
          fill="#f4f4f4"
        />
        <path
          d="M2 53 L10 51 L20 47 L30 42 L40 43 L50 38 L60 39 L70 27 L80 17 L90 8 L100 4 L110 7 L120 5 L126 11 L126 53 Z"
          fill="#2fbf57"
          opacity="0.78"
        />
        <path
          d="M88 53 L94 43 L99 30 L103 14 L107 25 L111 8 L115 18 L119 5 L123 18 L127 9 L127 53 Z"
          fill="#52d6ff"
          opacity="0.86"
        />
        <path
          d="M105 53 L110 43 L115 28 L119 38 L121 20 L124 30 L127 17 L127 53 Z"
          fill="#f24b3d"
          opacity="0.94"
        />
        <rect x="-0.5" y="-0.5" width="129" height="55" fill="none" stroke="#cfcfcf" />
      </svg>

      {active ? (
        <div
          className="mlc-editor"
          role="dialog"
          aria-label={`${FIELDS.find((field) => field.id === active)?.label} editor`}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="mlc-editor-title">
            {FIELDS.find((field) => field.id === active)?.label}
          </div>
          <div className="mlc-editor-value">{value[active]}</div>
          <button
            type="button"
            className="mlc-editor-button"
            aria-label="Decrease"
            onClick={() => adjust(active, -1)}
          >
            −
          </button>
          <button
            type="button"
            className="mlc-editor-button"
            aria-label="Increase"
            onClick={() => adjust(active, 1)}
          >
            +
          </button>
        </div>
      ) : null}
    </div>
  );
}
