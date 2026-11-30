import type { ReactNode, SVGProps } from "react";
import type { IllustrationKey } from "@/content/poles";
import { cn } from "@/lib/utils";

/**
 * Original architectural line drawings used as imagery until real photos are
 * uploaded. Stroke = currentColor; the `.accent` group uses terracotta.
 */

type Props = SVGProps<SVGSVGElement> & { name: IllustrationKey; animate?: boolean; title?: string };

const A = ({ children }: { children: ReactNode }) => (
  <g className="text-terracotta" stroke="currentColor">
    {children}
  </g>
);

const drawings: Record<IllustrationKey, ReactNode> = {
  plan: (
    <>
      <rect x="60" y="50" width="280" height="200" strokeWidth="3" />
      <line x1="200" y1="50" x2="200" y2="140" strokeWidth="2" />
      <line x1="200" y1="175" x2="200" y2="250" strokeWidth="2" />
      <line x1="60" y1="150" x2="150" y2="150" strokeWidth="2" />
      <line x1="245" y1="150" x2="340" y2="150" strokeWidth="2" />
      <path d="M200 140 A35 35 0 0 1 235 175" />
      <path d="M150 150 A30 30 0 0 1 120 180" />
      <rect x="80" y="70" width="70" height="45" />
      <circle cx="270" cy="95" r="18" />
      <rect x="250" y="190" width="70" height="40" />
      <line x1="60" y1="275" x2="340" y2="275" />
      <line x1="60" y1="269" x2="60" y2="281" />
      <line x1="340" y1="269" x2="340" y2="281" />
      <line x1="30" y1="50" x2="30" y2="250" />
      <line x1="24" y1="50" x2="36" y2="50" />
      <line x1="24" y1="250" x2="36" y2="250" />
      <A>
        <path d="M370 40 L378 70 L370 64 L362 70 Z" />
        <line x1="370" y1="70" x2="370" y2="84" />
        <rect x="160" y="185" width="30" height="30" strokeDasharray="3 4" />
      </A>
    </>
  ),
  axonometric: (
    <>
      <path d="M80 190 L200 250 L320 190 L200 130 Z" strokeDasharray="2 5" />
      <path d="M120 170 L120 100 L200 60 L280 100 L280 170" />
      <path d="M120 100 L200 140 L280 100" />
      <line x1="200" y1="140" x2="200" y2="210" />
      <path d="M120 170 L200 210 L280 170" />
      <path d="M200 60 L200 40 L240 20 L320 60 L280 80" />
      <path d="M240 20 L240 50" />
      <line x1="150" y1="125" x2="150" y2="170" />
      <line x1="170" y1="135" x2="170" y2="180" />
      <path d="M220 150 L260 130 L260 170 L220 190 Z" />
      <A>
        <path d="M300 150 L340 130 L340 175 L300 195 Z" />
        <line x1="280" y1="170" x2="300" y2="180" />
      </A>
      <line x1="60" y1="270" x2="340" y2="270" strokeDasharray="1 6" />
    </>
  ),
  facade: (
    <>
      <line x1="20" y1="260" x2="380" y2="260" strokeWidth="2" />
      <rect x="80" y="90" width="240" height="170" />
      <path d="M60 90 L340 90 L340 78 L60 78 Z" strokeWidth="2" />
      {[110, 170, 230].map((x) => (
        <g key={x}>
          <rect x={x} y="115" width="40" height="50" />
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1={x - 4} y1={115 + i * 10} x2={x + 44} y2={115 + i * 10} />
          ))}
        </g>
      ))}
      <rect x="110" y="190" width="40" height="70" />
      <rect x="230" y="190" width="40" height="45" />
      <A>
        <rect x="175" y="190" width="30" height="70" />
        <line x1="190" y1="190" x2="190" y2="260" />
      </A>
      <circle cx="355" cy="200" r="28" />
      <line x1="355" y1="228" x2="355" y2="260" />
      <circle cx="42" cy="215" r="18" />
      <line x1="42" y1="233" x2="42" y2="260" />
    </>
  ),
  interior: (
    <>
      <rect x="130" y="80" width="140" height="110" />
      <line x1="20" y1="20" x2="130" y2="80" />
      <line x1="380" y1="20" x2="270" y2="80" />
      <line x1="20" y1="280" x2="130" y2="190" />
      <line x1="380" y1="280" x2="270" y2="190" />
      <rect x="160" y="100" width="50" height="60" />
      <line x1="185" y1="100" x2="185" y2="160" />
      <path d="M150 230 L250 230 L250 205 L150 205 Z" />
      <path d="M140 230 L140 200 M260 230 L260 200" />
      <line x1="300" y1="140" x2="300" y2="250" />
      <A>
        <line x1="225" y1="0" x2="225" y2="55" />
        <path d="M210 55 L240 55 L232 70 L218 70 Z" />
        <ellipse cx="200" cy="262" rx="40" ry="8" />
      </A>
      <path d="M300 140 L330 150 L330 260 L300 250" />
    </>
  ),
  paint: (
    <>
      <rect x="40" y="40" width="200" height="220" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={60 + i * 42} y="200" width="36" height="40" />
      ))}
      <path d="M60 70 C110 60 170 90 220 70" />
      <path d="M60 100 C110 90 170 120 220 100" />
      <A>
        <rect x="270" y="70" width="90" height="34" rx="6" />
        <path d="M315 104 L315 130 L290 130 L290 230" strokeWidth="2" />
        <rect x="282" y="230" width="16" height="40" rx="3" />
        <path d="M60 130 C110 120 170 150 220 130" strokeWidth="6" />
      </A>
    </>
  ),
  furniture: (
    <>
      <path d="M70 120 L310 120 L310 240 L70 240 Z" />
      <line x1="70" y1="150" x2="310" y2="150" />
      <line x1="150" y1="150" x2="150" y2="240" />
      <line x1="230" y1="150" x2="230" y2="240" />
      <line x1="80" y1="240" x2="80" y2="255" />
      <line x1="300" y1="240" x2="300" y2="255" />
      <circle cx="140" cy="195" r="3" />
      <circle cx="240" cy="195" r="3" />
      <line x1="70" y1="95" x2="310" y2="95" />
      <line x1="70" y1="89" x2="70" y2="101" />
      <line x1="310" y1="89" x2="310" y2="101" />
      <line x1="340" y1="120" x2="340" y2="240" />
      <line x1="334" y1="120" x2="346" y2="120" />
      <line x1="334" y1="240" x2="346" y2="240" />
      <A>
        <path d="M70 120 L100 100 L340 100 L310 120" />
        <path d="M340 100 L340 220 L310 240" strokeDasharray="3 4" />
      </A>
    </>
  ),
  print: (
    <>
      <rect x="60" y="70" width="180" height="200" />
      <rect x="80" y="50" width="180" height="200" />
      <rect x="100" y="30" width="180" height="200" fill="var(--paper, var(--color-ivoire))" />
      <line x1="120" y1="60" x2="250" y2="60" strokeWidth="3" />
      <line x1="120" y1="80" x2="220" y2="80" />
      <rect x="120" y="100" width="140" height="80" />
      {[
        [100, 30],
        [280, 30],
        [100, 230],
        [280, 230],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <line x1={x - 18} y1={y} x2={x - 6} y2={y} />
          <line x1={x} y1={y - 18} x2={x} y2={y - 6} />
        </g>
      ))}
      <A>
        <circle cx="330" cy="110" r="18" />
        <circle cx="352" cy="140" r="18" />
        <circle cx="308" cy="140" r="18" />
      </A>
    </>
  ),
  calligraphy: (
    <>
      <path d="M40 200 C80 120 120 260 160 170 S230 90 250 180 S320 230 360 150" strokeWidth="3" />
      <path d="M60 230 C120 210 260 250 340 225" />
      <circle cx="210" cy="120" r="3" />
      <A>
        <path d="M300 40 L340 80 L250 170 L236 184 L240 166 Z" />
        <line x1="240" y1="166" x2="250" y2="170" />
      </A>
      <line x1="40" y1="270" x2="360" y2="270" strokeDasharray="1 6" />
    </>
  ),
  screen: (
    <>
      <rect x="50" y="60" width="200" height="150" strokeWidth="3" />
      <rect x="70" y="80" width="160" height="110" strokeDasharray="2 4" />
      <path d="M110 120 L130 105 L170 105 L190 120 L180 135 L170 130 L170 175 L130 175 L130 130 L120 135 Z" />
      <A>
        <path d="M230 230 L340 120" strokeWidth="2" />
        <rect x="216" y="226" width="40" height="14" transform="rotate(-45 236 233)" />
      </A>
      <line x1="40" y1="260" x2="360" y2="260" />
    </>
  ),
  stamp: (
    <>
      <path d="M170 40 C150 40 145 70 160 85 L150 130 L250 130 L240 85 C255 70 250 40 230 40 Z" />
      <rect x="130" y="130" width="140" height="22" />
      <rect x="140" y="152" width="120" height="10" />
      <A>
        <circle cx="200" cy="230" r="44" strokeWidth="2" />
        <circle cx="200" cy="230" r="34" />
        <line x1="180" y1="230" x2="220" y2="230" strokeWidth="2" />
      </A>
    </>
  ),
  drawing: (
    <>
      <line x1="120" y1="280" x2="180" y2="40" />
      <line x1="280" y1="280" x2="220" y2="40" />
      <line x1="200" y1="40" x2="200" y2="280" />
      <rect x="110" y="60" width="180" height="150" fill="var(--paper, var(--color-ivoire))" />
      <path d="M200 90 C175 90 170 120 175 140 C180 160 220 160 225 140 C230 120 225 90 200 90 Z" />
      <path d="M160 200 C165 170 235 170 240 200" />
      <A>
        <line x1="300" y1="250" x2="360" y2="190" strokeWidth="3" />
        <line x1="296" y1="254" x2="300" y2="250" strokeWidth="3" />
      </A>
    </>
  ),
  products: (
    <>
      <line x1="30" y1="250" x2="370" y2="250" strokeWidth="2" />
      <line x1="30" y1="150" x2="370" y2="150" strokeWidth="2" />
      {[50, 120].map((x) => (
        <g key={x}>
          <rect x={x} y="185" width="55" height="65" />
          <ellipse cx={x + 27.5} cy="185" rx="27.5" ry="6" />
        </g>
      ))}
      <rect x="200" y="200" width="70" height="50" />
      <rect x="280" y="175" width="70" height="75" />
      <rect x="60" y="100" width="80" height="50" />
      <rect x="160" y="80" width="50" height="70" />
      <A>
        <rect x="230" y="95" width="60" height="55" />
        <line x1="230" y1="110" x2="290" y2="110" />
      </A>
      <rect x="305" y="110" width="40" height="40" />
    </>
  ),
  tools: (
    <>
      <path d="M60 220 L160 120 L190 150 L90 250 Z" />
      <line x1="175" y1="135" x2="215" y2="95" strokeWidth="4" />
      <rect x="230" y="190" width="140" height="28" />
      <line x1="300" y1="190" x2="300" y2="218" />
      <A>
        <circle cx="300" cy="204" r="6" />
        <path d="M250 60 L330 60 L330 85 L250 85 Z" />
        <line x1="290" y1="85" x2="290" y2="160" strokeWidth="3" />
      </A>
    </>
  ),
  learning: (
    <>
      <path d="M200 90 C160 70 100 70 60 85 L60 245 C100 230 160 230 200 250 Z" />
      <path d="M200 90 C240 70 300 70 340 85 L340 245 C300 230 240 230 200 250 Z" />
      {[120, 145, 170, 195].map((y) => (
        <line key={y} x1="85" y1={y} x2="175" y2={y - 5} />
      ))}
      <A>
        <rect x="230" y="115" width="80" height="60" />
        <line x1="270" y1="115" x2="270" y2="175" />
        <line x1="230" y1="145" x2="270" y2="145" />
        <circle cx="200" cy="40" r="10" />
      </A>
    </>
  ),
  climate: (
    <>
      {/* bioclimatic section: overhang shade, cross-ventilation, rain, vegetation */}
      <line x1="20" y1="250" x2="380" y2="250" strokeWidth="2" />
      <path d="M70 136 L330 150" strokeWidth="3" />
      <line x1="110" y1="140" x2="110" y2="185" />
      <line x1="110" y1="225" x2="110" y2="250" />
      <line x1="290" y1="148" x2="290" y2="160" />
      <line x1="290" y1="182" x2="290" y2="250" />
      <line x1="110" y1="250" x2="290" y2="250" strokeWidth="3" />
      <rect x="150" y="215" width="50" height="35" />
      <line x1="230" y1="250" x2="230" y2="200" />
      <line x1="215" y1="200" x2="245" y2="200" />
      <circle cx="50" cy="205" r="24" />
      <line x1="50" y1="229" x2="50" y2="250" />
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1={40 + i * 14} y1={46 + (i % 2) * 10} x2={34 + i * 14} y2={62 + (i % 2) * 10} />
      ))}
      <A>
        <circle cx="355" cy="45" r="13" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const a = (i * Math.PI) / 4;
          return <line key={i} x1={355 + Math.cos(a) * 19} y1={45 + Math.sin(a) * 19} x2={355 + Math.cos(a) * 25} y2={45 + Math.sin(a) * 25} />;
        })}
        <line x1="340" y1="60" x2="330" y2="150" strokeDasharray="3 5" />
        <line x1="330" y1="150" x2="300" y2="250" strokeDasharray="3 5" />
        <path d="M66 205 C140 205 190 205 230 188 S275 171 315 170" strokeWidth="1.6" />
        <path d="M305 163 L317 170 L305 177" strokeWidth="1.6" />
      </A>
    </>
  ),
  chain: (
    <>
      <line x1="30" y1="150" x2="370" y2="150" strokeDasharray="2 5" />
      {[40, 87, 134, 181, 228, 275, 322, 360].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy="150" r={i === 0 || i === 7 ? 12 : 8} />
          <line x1={x} y1={i % 2 ? 158 : 142} x2={x} y2={i % 2 ? 200 : 100} />
          <rect x={x - 14} y={i % 2 ? 200 : 74} width="28" height="26" />
        </g>
      ))}
      <A>
        <path d="M40 150 C120 60 280 240 360 150" strokeWidth="2" />
      </A>
    </>
  ),
};

export function Illustration({ name, animate = false, title, className, ...rest }: Props) {
  return (
    <svg
      viewBox="0 0 400 300"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      className={cn(animate && "draw", className)}
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      {drawings[name]}
    </svg>
  );
}

/** Large composite drawing for the home hero: plan + axonometric + dimensions. */
export function HeroDrawing({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 640 560"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn("draw", className)}
    >
      {/* ground plan (foreshortened) */}
      <path d="M90 420 L330 540 L570 420 L330 300 Z" strokeDasharray="2 6" />
      {/* main volume */}
      <path d="M170 380 L170 230 L330 150 L490 230 L490 380" />
      <path d="M170 230 L330 310 L490 230" />
      <line x1="330" y1="310" x2="330" y2="460" />
      <path d="M170 380 L330 460 L490 380" />
      {/* brise-soleil on left face */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <line key={i} x1={190 + i * 20} y1={250 + i * 10} x2={190 + i * 20} y2={370 + i * 10} />
      ))}
      {/* upper volume */}
      <path d="M330 150 L330 100 L410 60 L570 140 L490 180" />
      <path d="M410 60 L410 110" />
      <path d="M490 180 L490 230" />
      {/* overhang roof */}
      <path d="M140 222 L330 127 L520 222" strokeWidth="2" />
      {/* openings on right face */}
      <path d="M360 330 L420 300 L420 380 L360 410 Z" />
      <path d="M440 290 L470 275 L470 355 L440 370 Z" />
      {/* tree */}
      <circle cx="560" cy="330" r="36" />
      <line x1="560" y1="366" x2="560" y2="440" />
      {/* dimension lines */}
      <line x1="60" y1="230" x2="60" y2="380" />
      <line x1="52" y1="230" x2="68" y2="230" />
      <line x1="52" y1="380" x2="68" y2="380" />
      <line x1="170" y1="500" x2="330" y2="580" strokeDasharray="1 5" />
      <g className="text-terracotta" stroke="currentColor">
        <path d="M410 60 L410 20" />
        <circle cx="410" cy="16" r="4" />
        <path d="M360 330 L420 300 L420 380 L360 410 Z" strokeWidth="2" />
        <path d="M120 470 C220 520 260 520 330 540" strokeDasharray="3 5" />
      </g>
    </svg>
  );
}
