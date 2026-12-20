import dashboardMonitor from "../assets/bmpcc/dashboard-monitor.jpg";
import dashboardRecord from "../assets/bmpcc/dashboard-record.jpg";
import hudMonitor from "../assets/bmpcc/hud-monitor.jpg";
import hudShutter from "../assets/bmpcc/hud-shutter.jpg";

export type BmpccReferenceId =
  | "hud-shutter"
  | "hud-monitor"
  | "dashboard-record"
  | "dashboard-monitor";

export const BMPCC_REFERENCES: {
  id: BmpccReferenceId;
  label: string;
  caption: string;
  src: string;
  alt: string;
}[] = [
  {
    id: "hud-shutter",
    label: "HUD · SHUTTER",
    caption: "HUD · shutter angle selected",
    src: hudShutter,
    alt: "Blackmagic Pocket Cinema Camera 6K Pro HUD with shutter angle selected",
  },
  {
    id: "hud-monitor",
    label: "HUD · MONITOR",
    caption: "HUD · monitoring tray",
    src: hudMonitor,
    alt: "Blackmagic Pocket Cinema Camera 6K Pro HUD with monitoring controls open",
  },
  {
    id: "dashboard-record",
    label: "DASHBOARD · RECORD",
    caption: "Dashboard · record settings",
    src: dashboardRecord,
    alt: "Blackmagic Pocket Cinema Camera dashboard on the RECORD tab",
  },
  {
    id: "dashboard-monitor",
    label: "DASHBOARD · MONITOR",
    caption: "Dashboard · monitoring settings",
    src: dashboardMonitor,
    alt: "Blackmagic Pocket Cinema Camera dashboard on the MONITOR tab",
  },
];

interface BmpccReferenceProps {
  referenceId: BmpccReferenceId;
  onReferenceChange: (id: BmpccReferenceId) => void;
  scale: number;
}

export function BmpccReference({
  referenceId,
  onReferenceChange,
  scale,
}: BmpccReferenceProps) {
  const reference =
    BMPCC_REFERENCES.find((item) => item.id === referenceId) ?? BMPCC_REFERENCES[0];

  return (
    <section className="camera-frame bmpcc-frame" aria-label="BMPCC 6K Pro reference">
      <div className="screen-caption">
        <span className="screen-caption-label">
          <span className="screen-caption-dot bmpcc-caption-dot" aria-hidden="true" />
          BMPCC 6K PRO · REFERENCE
        </span>
        <span className="screen-caption-note">{reference.caption} · official screenshot</span>
      </div>

      <div className="screen-fit bmpcc-screen-fit" style={{ height: `${480 * scale}px` }}>
        <div className="camera-screen bmpcc-screen" style={{ transform: `scale(${scale})` }}>
          <img className="bmpcc-reference-image" src={reference.src} alt={reference.alt} />
        </div>
      </div>

      <div className="bmpcc-reference-bar" role="group" aria-label="Choose BMPCC reference view">
        {BMPCC_REFERENCES.map((item) => {
          const selected = item.id === referenceId;
          return (
            <button
              key={item.id}
              type="button"
              className={`bmpcc-reference-tab ${selected ? "is-selected" : ""}`}
              aria-pressed={selected}
              onClick={() => onReferenceChange(item.id)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
