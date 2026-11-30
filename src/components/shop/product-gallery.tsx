"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** Main picture + thumbnails (uploaded product photos). */
export function ProductGallery({ title, images }: { title: string; images: string[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="flex flex-col gap-4 md:flex-row-reverse">
      <div className="relative aspect-square flex-1 overflow-hidden rounded-[2rem] bg-linen md:aspect-[5/4]">
        <Image src={images[active]} alt={title} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
      </div>
      <ul className="flex gap-3 md:w-20 md:flex-col">
        {images.map((src, i) => (
          <li key={src}>
            <button
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Voir l’image ${i + 1}`}
              aria-pressed={active === i}
              className={cn("relative block size-20 overflow-hidden rounded-2xl ring-2 ring-offset-2 ring-offset-paper transition", active === i ? "ring-forest" : "ring-transparent opacity-70 hover:opacity-100")}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
