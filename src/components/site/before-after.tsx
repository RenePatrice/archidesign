"use client";

import Image from "next/image";
import { useId, useState } from "react";

/** Keyboard-accessible before/after comparator (native range input). */
export function BeforeAfter({ before, after, alt }: { before: string; after: string; alt: string }) {
  const [pos, setPos] = useState(50);
  const id = useId();
  return (
    <figure>
      <div className="relative aspect-[16/10] w-full select-none overflow-hidden bg-sable">
        <Image src={after} alt={`${alt} — après`} fill sizes="(min-width: 1024px) 66vw, 100vw" className="object-cover" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Image src={before} alt={`${alt} — avant`} fill sizes="(min-width: 1024px) 66vw, 100vw" className="object-cover" />
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-ivoire" style={{ left: `${pos}%` }}>
          <span className="absolute top-1/2 left-1/2 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-ivoire text-xs font-bold text-charbon shadow">
            ⇆
          </span>
        </div>
        <span className="eyebrow absolute left-4 top-4 bg-charbon/80 px-2 py-1 text-ivoire">Avant</span>
        <span className="eyebrow absolute right-4 top-4 bg-charbon/80 px-2 py-1 text-ivoire">Après</span>
        <label htmlFor={id} className="sr-only">
          Position du comparateur avant / après
        </label>
        <input
          id={id}
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      <figcaption className="mt-3 text-sm text-encre">Faites glisser pour comparer l’état initial et le résultat.</figcaption>
    </figure>
  );
}
