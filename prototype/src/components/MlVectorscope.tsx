const TARGETS = [
  { name: "red", x: 28, y: 14, color: "#ff3b30" },
  { name: "magenta", x: 40, y: 17, color: "#e64bd9" },
  { name: "blue", x: 44, y: 35, color: "#3b9cff" },
  { name: "cyan", x: 36, y: 49, color: "#26d9df" },
  { name: "green", x: 24, y: 46, color: "#3bd95c" },
  { name: "yellow", x: 20, y: 29, color: "#ffe046" },
] as const;

/**
 * Prototype of the native ML vectorscope overlay: a transparent orange
 * graticule with six solid hue targets and a warm skin-tone guide aimed
 * between R and Y. The colored trace sits over the targets so a hit remains
 * visible.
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
          <rect
            key={target.name}
            className="mln-vector-target"
            x={target.x - 1.625}
            y={target.y - 1.625}
            width="3.25"
            height="3.25"
            fill={target.color}
          />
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
