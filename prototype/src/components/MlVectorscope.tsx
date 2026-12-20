const TARGETS = [
  { label: "R", inner: [-4, -18], outer: [-5.5, -24], labelAt: [-1, -22], color: "#ea0001" },
  { label: "M", inner: [14.25, -16.25], outer: [19, -21.75], labelAt: [19.25, -17], color: "#c9009a" },
  { label: "B", inner: [18.5, 2.25], outer: [24.75, 2.75], labelAt: [20.5, 6], color: "#0042d4" },
  { label: "C", inner: [4.5, 19], outer: [5.75, 25], labelAt: [1.25, 22.5], color: "#20bbd9" },
  { label: "G", inner: [-14, 17.25], outer: [-18.75, 22.75], labelAt: [-18, 18.25], color: "#01ad01" },
  { label: "Y", inner: [-18.25, -1.25], outer: [-24.5, -1.75], labelAt: [-20, -5.75], color: "#d1c000" },
] as const;

function tiltedSquare(dx: number, dy: number, half: number): string {
  const length = Math.hypot(dx, dy);
  const ux = dx / length;
  const uy = dy / length;
  const tx = -uy;
  const ty = ux;
  return [[1, 1], [1, -1], [-1, -1], [-1, 1]]
    .map(([radial, tangent]) =>
      `${32 + dx + half * (radial * ux + tangent * tx)},${32 + dy + half * (radial * uy + tangent * ty)}`,
    )
    .join(" ");
}

const INNER_HEXAGON = TARGETS.map(({ inner: [x, y] }) => `${32 + x},${32 + y}`).join(" ");

/**
 * Prototype of the native ML vectorscope overlay using the Premiere-style
 * reference: white outer circle, skin-tone axis and inner hexagon; six pairs
 * of hollow colored target boxes tilted along their hue radius; white labels
 * and a small centre reticle. The white trace sits over the guides.
 */
export function MlVectorscope() {
  return (
    <div className="mln-vectorscope" aria-label="Vectorscope reference overlay">
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="31.5" className="mln-vector-ring" />
        <polygon points={INNER_HEXAGON} className="mln-vector-link" />
        <line x1="32" y1="32" x2="14.75" y2="5.75" className="mln-vector-skin" />

        {TARGETS.map((target) => (
          <g key={target.label}>
            <polygon
              className="mln-vector-box mln-vector-box--outer"
              points={tiltedSquare(target.outer[0], target.outer[1], 1.625)}
              stroke={target.color}
            />
            <polygon
              className="mln-vector-box mln-vector-box--inner"
              points={tiltedSquare(target.inner[0], target.inner[1], 1)}
              stroke={target.color}
            />
            <text
              className="mln-vector-label"
              x={32 + target.labelAt[0]}
              y={32 + target.labelAt[1] + 1.9}
            >
              {target.label}
            </text>
          </g>
        ))}

        <g className="mln-vector-trace">
          <circle cx="24.2" cy="21.2" r="4.8" />
          <circle cx="26.4" cy="23.6" r="3.2" />
          <circle cx="22.5" cy="18.4" r="2.2" />
        </g>

        <g className="mln-vector-reticle">
          <path d="M30.5 32H33.5M32 30.5V33.5" />
          <circle cx="32" cy="32" r="0.62" />
        </g>
      </svg>
    </div>
  );
}
