const TARGETS = [
  { label: "R", x: 28, y: 14, labelX: 26.4, labelY: 8.9 },
  { label: "M", x: 40, y: 17, labelX: 42.2, labelY: 12 },
  { label: "B", x: 44, y: 35, labelX: 49.8, labelY: 36 },
  { label: "C", x: 36, y: 49, labelX: 37.3, labelY: 54.9 },
  { label: "G", x: 24, y: 46, labelX: 20.7, labelY: 51.3 },
  { label: "Y", x: 20, y: 29, labelX: 14, labelY: 27.8 },
] as const;

const TARGET_COLOR = "#ffd23f";

function VectorTarget({ label, x, y, labelX, labelY }: { label: string; x: number; y: number; labelX: number; labelY: number }) {
  const half = 2.1;
  const arm = 0.8;
  const d = [
    `M${x - half + arm} ${y - half}H${x - half}V${y + half}H${x - half + arm}`,
    `M${x + half - arm} ${y - half}H${x + half}V${y + half}H${x + half - arm}`,
  ].join(" ");

  return (
    <g className="mln-vector-target">
      <path d={d} stroke={TARGET_COLOR} />
      <text x={labelX} y={labelY + 1.9} fill={TARGET_COLOR}>{label}</text>
    </g>
  );
}

/**
 * Prototype of the native ML vectorscope overlay: a transparent orange
 * graticule with crosshair, six large yellow R/M/B/C/G/Y labels beside small
 * target brackets, and a warm skin-tone guide aimed between R and Y. The
 * colored trace sits over the targets so a hit remains visible.
 */
export function MlVectorscope() {
  return (
    <div className="mln-vectorscope" aria-label="Vectorscope reference overlay">
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="28" className="mln-vector-graticule" />
        <g className="mln-vector-axes">
          <line x1="4" y1="32" x2="60" y2="32" />
          <line x1="32" y1="4" x2="32" y2="60" />
        </g>
        <line x1="32" y1="32" x2="12.2" y2="12.2" className="mln-vector-skin" />
        {TARGETS.map((target) => (
          <VectorTarget key={target.label} {...target} />
        ))}
        <g className="mln-vector-trace">
          <circle cx="24.2" cy="21.2" r="4.8" />
          <circle cx="26.4" cy="23.6" r="3.2" />
          <circle cx="22.5" cy="18.4" r="2.2" />
        </g>
      </svg>
    </div>
  );
}
