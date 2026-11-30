import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Home hero drawing — an original bioclimatic house in true isometric
 * projection, computed from a small 3D model (units = metres). Visible faces
 * are filled with the surface colour (`--paper`) and painted back-to-front,
 * which removes hidden lines. Strokes trace themselves in sequence (`.draw`,
 * `--d` delay); everything is static with prefers-reduced-motion.
 */

const S = 24; // px per metre
const OX = 352;
const OY = 214;
const C = Math.cos(Math.PI / 6);

type P = [number, number, number];

function iso([x, y, z]: P): [number, number] {
  return [OX + (x - y) * C * S, OY + (x + y) * 0.5 * S - z * S];
}

const pts = (...p: P[]) =>
  p
    .map(iso)
    .map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`)
    .join(" ");

/** Visible faces of an axis-aligned box: top, front-right (x = x1), front-left (y = y1). */
function Box({ x0, x1, y0, y1, z0, z1, className }: { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number; className?: string }) {
  return (
    <g className={className}>
      <polygon points={pts([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1])} />
      <polygon points={pts([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1])} />
      <polygon points={pts([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1])} />
    </g>
  );
}

function Line({ a, b, className, dash }: { a: P; b: P; className?: string; dash?: string }) {
  const [x1, y1] = iso(a);
  const [x2, y2] = iso(b);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} className={className} strokeDasharray={dash} />;
}

function SectionMark({ at }: { at: P }) {
  const [x, y] = iso(at);
  return (
    <>
      <circle cx={x} cy={y} r="10" className="hero-solid" />
      <text x={x} y={y + 4} textAnchor="middle" className="hero-label hero-label-accent">
        A
      </text>
    </>
  );
}

function Step({ d, children }: { d: number; children: ReactNode }) {
  return <g style={{ "--d": `${d}s` } as CSSProperties}>{children}</g>;
}

function Label({ at, children, anchor = "start", dx = 0, dy = 0 }: { at: P; children: string; anchor?: "start" | "end" | "middle"; dx?: number; dy?: number }) {
  const [x, y] = iso(at);
  return (
    <text x={x + dx} y={y + dy} textAnchor={anchor} className="hero-label">
      {children}
    </text>
  );
}

export function HeroDrawing({ className }: { className?: string }) {
  const fins = Array.from({ length: 13 }, (_, i) => 2.5 + i * 0.75);
  const grid = Array.from({ length: 8 }, (_, i) => i * 2);
  const [sx, sy] = iso([13, -4, 9.5]);

  return (
    <svg
      viewBox="120 10 650 490"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-labelledby="hero-drawing-title"
      className={cn("draw hero-drawing", className)}
    >
      <title id="hero-drawing-title">
        Dessin axonométrique d’une maison bioclimatique : volumes superposés, porte-à-faux, brise-soleil et débord de toiture
      </title>

      {/* site grid */}
      <Step d={0}>
        <g className="opacity-30">
          {grid.map((x) => (
            <Line key={`gx${x}`} a={[x, -1, 0]} b={[x, 11, 0]} dash="2 6" />
          ))}
          {grid.slice(0, 6).map((y) => (
            <Line key={`gy${y}`} a={[-1, y, 0]} b={[15, y, 0]} dash="2 6" />
          ))}
        </g>
      </Step>

      {/* plot boundary + section cut */}
      <Step d={0.2}>
        <polygon points={pts([-0.5, -0.5, 0], [14.5, -0.5, 0], [14.5, 10.5, 0], [-0.5, 10.5, 0])} strokeDasharray="6 4" className="opacity-60" />
        <g className="text-terracotta" stroke="currentColor">
          <Line a={[4.5, -1.8, 0]} b={[4.5, 11.8, 0]} dash="10 4 2 4" />
          <SectionMark at={[4.5, -1.8, 0]} />
        </g>
      </Step>

      {/* terrace + ground floor */}
      <Step d={0.5}>
        <Box x0={9} x1={13.2} y0={0.6} y1={7.4} z0={0} z1={0.18} className="hero-solid" />
        <Box x0={0} x1={9} y0={0} y1={6.2} z0={0} z1={3.2} className="hero-solid" />
        {/* glazed opening on the right face */}
        <g className="text-terracotta" stroke="currentColor">
          <polygon points={pts([9, 1.4, 0.2], [9, 4.6, 0.2], [9, 4.6, 2.7], [9, 1.4, 2.7])} strokeWidth="1.6" />
          <Line a={[9, 3, 0.2]} b={[9, 3, 2.7]} />
        </g>
        {/* windows on the left face */}
        <polygon points={pts([1.2, 6.2, 0.9], [3.6, 6.2, 0.9], [3.6, 6.2, 2.4], [1.2, 6.2, 2.4])} />
        <polygon points={pts([5, 6.2, 0.9], [7.6, 6.2, 0.9], [7.6, 6.2, 2.4], [5, 6.2, 2.4])} />
      </Step>

      {/* upper volume (cantilever) */}
      <Step d={1}>
        <Box x0={2} x1={12} y0={0.8} y1={7} z0={3.2} z1={6.4} className="hero-solid" />
        {/* support post under the cantilever */}
        <Line a={[12, 7, 0.18]} b={[12, 7, 3.2]} />
      </Step>

      {/* brise-soleil fins */}
      <Step d={1.4}>
        <g className="opacity-80">
          {fins.map((x) => (
            <Line key={x} a={[x, 7, 3.45]} b={[x, 7, 6.15]} />
          ))}
        </g>
      </Step>

      {/* roof overhang */}
      <Step d={1.7}>
        <Box x0={1.2} x1={12.9} y0={0.1} y1={7.8} z0={6.4} z1={6.75} className="hero-solid" />
      </Step>

      {/* tree */}
      <Step d={2}>
        {(() => {
          const [tx, ty] = iso([7.6, 9.6, 0]);
          return (
            <>
              <line x1={tx} y1={ty} x2={tx} y2={ty - 62} />
              <circle cx={tx} cy={ty - 88} r={34} className="hero-solid" />
              <circle cx={tx - 14} cy={ty - 96} r={16} className="opacity-50" />
            </>
          );
        })()}
      </Step>

      {/* levels, north, sun path */}
      <Step d={2.3}>
        <g className="opacity-80">
          <Line a={[-1.6, 6.2, 0]} b={[-1.6, 6.2, 6.75]} />
          {[0, 3.2, 6.4].map((z) => (
            <Line key={z} a={[-1.95, 6.2, z]} b={[-1.25, 6.2, z]} />
          ))}
        </g>
        <Label at={[-1.6, 6.2, 0]} anchor="end" dx={-10} dy={4}>
          ±0.00
        </Label>
        <Label at={[-1.6, 6.2, 3.2]} anchor="end" dx={-10} dy={4}>
          +3.20
        </Label>
        <Label at={[-1.6, 6.2, 6.4]} anchor="end" dx={-10} dy={4}>
          +6.40
        </Label>

        <g transform="translate(168 62)">
          <circle r="20" className="opacity-60" />
          <path d="M0 -15 L6 8 L0 3 L-6 8 Z" />
          <text y="-26" textAnchor="middle" className="hero-label">
            N
          </text>
        </g>

        <g className="text-terracotta" stroke="currentColor">
          <path d={`M 150 150 Q ${sx - 160} ${sy - 120} ${sx} ${sy}`} strokeDasharray="3 6" />
          <circle cx={sx} cy={sy} r="11" />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4;
            return <line key={i} x1={sx + Math.cos(a) * 16} y1={sy + Math.sin(a) * 16} x2={sx + Math.cos(a) * 22} y2={sy + Math.sin(a) * 22} />;
          })}
        </g>

        <g className="text-terracotta" stroke="currentColor">
          <SectionMark at={[4.5, 11.8, 0]} />
        </g>
        <Label at={[14.5, 10.5, 0]} anchor="end" dx={0} dy={34}>
          ÉCH. 1:200 — COUPE A-A
        </Label>
      </Step>
    </svg>
  );
}
