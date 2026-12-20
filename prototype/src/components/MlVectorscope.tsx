const TARGETS = [
  { label: "R", x: 28, y: 14, color: "#ff3b30" },
  { label: "M", x: 40, y: 17, color: "#e64bd9" },
  { label: "B", x: 44, y: 35, color: "#3b9cff" },
  { label: "C", x: 36, y: 49, color: "#26d9df" },
  { label: "G", x: 24, y: 46, color: "#3bd95c" },
  { label: "Y", x: 20, y: 29, color: "#ffe046" },
] as const;

function VectorTarget({ label, x, y, color }: { label: string; x: number; y: number; color: string }) {
  const half = 3.2;
  const arm = 1.25;
  const d = [
    `M${x - half} ${y - half + arm}V${y - half}H${x - half + arm}`,
    `M${x + half - arm} ${y - half}H${x + half}V${y - half + arm}`,
    `M${x + half} ${y + half - arm}V${y + half}H${x + half - arm}`,
    `M${x - half + arm} ${y + half}H${x - half}V${y + half - arm}`,
  ].join(" ");

  return (
    <g className="mln-vector-target">
      <path d={d} stroke={color} />
      <text x={x} y={y + 1.6} fill={color}>{label}</text>
    </g>
  );
}

/**
 * Prototype of the native ML vectorscope overlay: a transparent orange
 * graticule with crosshair, six large color-coded R/M/B/C/G/Y targets and a
 * warm skin-tone guide aimed between R and Y. The colored trace sits over
 * the targets so a hit remains visible.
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
