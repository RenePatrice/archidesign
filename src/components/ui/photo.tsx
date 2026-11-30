import Image from "next/image";
import { imagery, imageSrc, type ImageKey } from "@/content/imagery";
import { cn } from "@/lib/utils";

/**
 * Photographic slot. Renders the illustration photo when available (with a
 * discreet « Illustration » tag), otherwise a designed warm placeholder —
 * light and shade on lime-washed plaster — so layouts never look broken.
 */
export function Photo({
  name,
  className,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority,
  tag = true,
  zoom,
  imgClassName,
}: {
  name: ImageKey;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** show the « Illustration » tag */
  tag?: boolean;
  /** slow Ken Burns zoom (hero) */
  zoom?: boolean;
  /** extra classes on the <img> (e.g. "tile-img" for the hover lift) */
  imgClassName?: string;
}) {
  const img = imagery[name];
  return (
    <div className={cn("photo relative overflow-hidden bg-linen", className)}>
      {img.available ? (
        <>
          <Image src={imageSrc(name)} alt={img.alt} fill sizes={sizes} priority={priority} className={cn("object-cover", zoom && "photo-zoom", imgClassName)} />
          {tag ? (
            <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-ink/45 px-2.5 py-1 text-[0.6rem] font-medium uppercase tracking-[0.16em] text-paper/90 backdrop-blur-sm">
              Illustration
            </span>
          ) : null}
        </>
      ) : (
        <div role="img" aria-label={img.alt} className="photo-placeholder absolute inset-0">
          <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-paper/70 px-2.5 py-1 text-[0.6rem] font-medium uppercase tracking-[0.16em] text-ink/60">
            Visuel à venir
          </span>
        </div>
      )}
    </div>
  );
}
