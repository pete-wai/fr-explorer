import { useRef, useState } from "react";
import { RotateCcw, RotateCw, Layers3 } from "lucide-react";
export type Part = {
  key: string;
  label: string;
  name: string;
  count: number;
  state?: string;
  force?: string;
};
export type Shelf = { title: string; parts: Part[]; selected: string };
type Pt = [number, number];
const inks = [
  ["#356366", "#579496", "#a1d4c9"],
  ["#3d6171", "#7196a3", "#c4d8da"],
  ["#38585c", "#6f9595", "#b3cfbe"],
];
export default function Assembly({
  shelves,
  onPick,
}: {
  shelves: Shelf[];
  onPick: (layer: number, key: string) => void;
}) {
  const [turn, setTurn] = useState(-0.7),
    [spread, setSpread] = useState(1),
    [hover, setHover] = useState(""),
    [solo, setSolo] = useState(-1);
  const drag = useRef<{ x: number; a: number; moved: boolean } | null>(null);
  const project = (x: number, y: number, z: number): Pt => [
    310 + x * Math.cos(turn) - y * Math.sin(turn),
    (solo < 0 ? 415 : 275) +
      (x * Math.sin(turn) + y * Math.cos(turn)) * (solo < 0 ? 0.44 : 0.79) -
      z,
  ];
  const pts = (p: Pt[]) =>
    p.map((v) => v.map((n) => n.toFixed(2)).join(",")).join(" ");
  const quad = (x: number, y: number, w: number, d: number, z: number) => [
    project(x, y, z),
    project(x + w, y, z),
    project(x + w, y + d, z),
    project(x, y + d, z),
  ];
  function slab(
    x: number,
    y: number,
    w: number,
    d: number,
    z: number,
    h: number,
    palette: string[],
    alpha = 1,
  ) {
    const top = quad(x, y, w, d, z + h),
      bottom = quad(x, y, w, d, z);
    const sides = [0, 1, 2, 3]
      .map((i) => ({ i, depth: bottom[i][1] + bottom[(i + 1) % 4][1] }))
      .sort((a, b) => a.depth - b.depth);
    return (
      <g opacity={alpha}>
        {sides.map(({ i }) => (
          <polygon
            key={i}
            points={pts([
              bottom[i],
              bottom[(i + 1) % 4],
              top[(i + 1) % 4],
              top[i],
            ])}
            fill={palette[i % 2]}
            stroke={palette[2]}
            strokeWidth=".65"
          />
        ))}
        <polygon
          points={pts(top)}
          fill={palette[1]}
          stroke={palette[2]}
          strokeWidth="1.1"
        />
      </g>
    );
  }
  function pick(layer: number, key: string) {
    if (!drag.current?.moved) {
      onPick(layer, key);
      if (solo >= 0 && layer < 2) setSolo(layer + 1);
    }
  }
  const limits = solo < 0 ? [142, 115, 102] : [165, 165, 165],
    zAt = (i: number) => (solo < 0 ? i * 138 * spread : 0);
  const selectedCenters: Pt[] = [];
  const hovered = shelves.flatMap((s) => s.parts).find((p) => p.key === hover);
  return (
    <div className="drawing">
      <div className="layer-switch" role="group" aria-label="Isolate layer">
        {["Assembly", "Rulesets", "Subsets", "Rules"].map((label, i) => (
          <button
            key={label}
            onClick={() => setSolo(i - 1)}
            aria-pressed={solo === i - 1}
          >
            {label}
          </button>
        ))}
      </div>
      <svg
        className="assembly"
        viewBox="0 0 640 520"
        role="group"
        aria-label="Exploded CR26 rule assembly"
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          drag.current = { x: e.clientX, a: turn, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || !(e.buttons & 1)) return;
          if (Math.abs(e.clientX - d.x) > 4) {
            d.moved = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            setTurn(d.a + (e.clientX - d.x) * 0.007);
          }
        }}
        onPointerUp={(e) => {
          if (e.currentTarget.hasPointerCapture?.(e.pointerId))
            e.currentTarget.releasePointerCapture(e.pointerId);
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
      >
        <defs>
          <pattern
            id="dot-field"
            width="15"
            height="15"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1" cy="1" r=".7" fill="#4d6562" />
          </pattern>
        </defs>
        <rect width="640" height="520" fill="url(#dot-field)" opacity=".68" />
        <g stroke="#314141" strokeWidth=".8">
          {Array.from({ length: 13 }, (_, i) => {
            const k = (i - 6) * 25;
            return (
              <g key={k}>
                <polyline
                  fill="none"
                  points={pts([project(-150, k, -15), project(150, k, -15)])}
                />
                <polyline
                  fill="none"
                  points={pts([project(k, -150, -15), project(k, 150, -15)])}
                />
              </g>
            );
          })}
        </g>
        {solo < 0 &&
          [-1, 1].flatMap((i) =>
            [-1, 1].map((j) => (
              <polyline
                key={i + ":" + j}
                points={pts(
                  limits.map((r, k) => project(i * r, j * r, zAt(k))),
                )}
                fill="none"
                stroke="#789792"
                strokeWidth=".8"
                strokeDasharray="3 6"
              />
            )),
          )}
        {shelves.map((s, k) => {
          if (solo >= 0 && solo !== k) return null;
          const r = limits[k],
            z = zAt(k),
            n = s.parts.length,
            cols = Math.max(1, Math.ceil(Math.sqrt(n * 1.25))),
            rows = Math.ceil(n / cols),
            side = 2 * r - 18,
            gap = 4,
            cw = (side - gap * (cols - 1)) / cols,
            cd = (side - gap * (rows - 1)) / Math.max(rows, 1);
          const tiles = s.parts
            .map((p, i) => {
              const x = -r + 9 + (i % cols) * (cw + gap),
                y = -r + 9 + Math.floor(i / cols) * (cd + gap);
              return { p, x, y, depth: project(x + cw / 2, y + cd / 2, 0)[1] };
            })
            .sort((a, b) => a.depth - b.depth);
          const anchor = project(0, 0, z);
          const selected = tiles.find((t) => t.p.key === s.selected)!;
          const center = project(
            selected.x + cw / 2,
            selected.y + cd / 2,
            z +
              (k === 2 ? 9 : Math.min(23, 5 + Math.sqrt(selected.p.count) * 3)),
          );
          selectedCenters.push(center);
          return (
            <g
              key={
                s.title + ":" + s.parts.map((p) => p.key).join("/") + ":" + solo
              }
              className="shelf"
            >
              {slab(
                -r,
                -r,
                2 * r,
                2 * r,
                z - 5,
                5,
                ["#273839", "#344849", "#7f9994"],
                0.95,
              )}
              {tiles.map(({ p, x, y }) => {
                const active = p.key === s.selected,
                  hot = hover === p.key,
                  h = k === 2 ? 9 : Math.min(23, 5 + Math.sqrt(p.count) * 3);
                const palette = active
                  ? ["#aa583e", "#db8058", "#ffe0a3"]
                  : p.state === "Changed"
                    ? ["#967b45", "#baa66b", "#ecdda4"]
                    : p.state?.includes("only")
                      ? ["#467581", "#78b7bd", "#cef0e3"]
                      : inks[k];
                const center = project(x + cw / 2, y + cd / 2, z + h + 1);
                return (
                  <g
                    key={p.key}
                    role="button"
                    tabIndex={0}
                    aria-label={[
                      p.label,
                      solo >= 0 && cw > 45
                        ? k === 2
                          ? p.force
                          : p.count + " " + (p.count === 1 ? "rule" : "rules")
                        : "",
                      s.title,
                      p.name,
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    aria-pressed={active}
                    className={"atlas-part" + (active ? " is-active" : "")}
                    onFocus={() => setHover(p.key)}
                    onBlur={() => setHover("")}
                    onPointerEnter={() => setHover(p.key)}
                    onPointerLeave={() => setHover("")}
                    onClick={() => pick(k, p.key)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onPick(k, p.key);
                        if (solo >= 0 && k < 2) setSolo(k + 1);
                      }
                    }}
                  >
                    <title>
                      {p.name}
                      {p.state ? " · " + p.state : ""}
                    </title>
                    {slab(x, y, cw, cd, z, h, palette)}
                    <polygon
                      className="part-outline"
                      fill={hot ? "#ffffff24" : "none"}
                      points={pts(
                        quad(x + 2, y + 2, cw - 4, cd - 4, z + h + 0.6),
                      )}
                      stroke={active ? "#fff0bb" : hot ? "white" : palette[2]}
                      strokeWidth={active ? 1.8 : 0.65}
                    />
                    <text
                      x={center[0]}
                      y={center[1] + 2.7}
                      textAnchor="middle"
                      fill={active ? "#432313" : "#142627"}
                      className="tile-code"
                      fontSize={Math.min(11, cw / 3.7)}
                    >
                      {p.label}
                    </text>
                    {solo >= 0 && cw > 45 && (
                      <text
                        x={center[0]}
                        y={center[1] + 15}
                        textAnchor="middle"
                        className="tile-code"
                        fontSize="8.4"
                        fill="#172b28"
                      >
                        {k === 2
                          ? p.force
                          : p.count + " " + (p.count === 1 ? "rule" : "rules")}
                      </text>
                    )}
                  </g>
                );
              })}
              {solo < 0 && (
                <>
                  <path
                    d={`M 40 ${anchor[1] - 9} h 46 l 12 9 h ${Math.max(6, 157 - r * 0.38)}`}
                    fill="none"
                    stroke="#8a9c92"
                    strokeWidth=".8"
                    pointerEvents="none"
                  />
                  <text x="39" y={anchor[1] - 17} className="tier-label">
                    {s.title}
                  </text>
                </>
              )}
            </g>
          );
        })}
        {solo < 0 && (
          <g className="selection-trace" pointerEvents="none">
            {selectedCenters.slice(1).map((p, i) => {
              const a = selectedCenters[i],
                mid = (a[1] + p[1]) / 2;
              return (
                <path
                  key={i}
                  d={`M ${a[0]} ${a[1] - 9} V ${mid} L ${p[0]} ${mid - 10} V ${p[1] + 8}`}
                  fill="none"
                  stroke="#ffbc80"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              );
            })}
            {selectedCenters.map(([x, y], i) => (
              <circle
                key={i}
                cx={x}
                cy={y - 8}
                r="3"
                fill="#ffe7b0"
                stroke="#794b35"
              />
            ))}
          </g>
        )}
      </svg>
      {hovered && (
        <div className="map-readout">
          {hovered.name}
          {hovered.force ? " · " + hovered.force : ""}
        </div>
      )}
      <div className="map-tools">
        <button
          type="button"
          aria-label="Rotate left"
          onClick={() => setTurn(turn - 0.28)}
        >
          <RotateCcw size={15} />
        </button>
        <button
          type="button"
          aria-label="Rotate right"
          onClick={() => setTurn(turn + 0.28)}
        >
          <RotateCw size={15} />
        </button>
        <span />
        <Layers3 size={16} />
        <label>
          Spacing{" "}
          <input
            type="range"
            aria-label="Layer spacing"
            disabled={solo >= 0}
            min=".68"
            max="1.13"
            step=".01"
            value={spread}
            onChange={(e) => setSpread(+e.target.value)}
          />
        </label>
      </div>
    </div>
  );
}
