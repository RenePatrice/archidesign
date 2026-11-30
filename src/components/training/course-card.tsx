import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BookOpen, CalendarDays, Users } from "lucide-react";
import { imagery, imageSrc } from "@/content/imagery";
import type { Training, TrainingSession } from "@/content/trainings";
import { formatGnf } from "@/content/shop";
import { cn } from "@/lib/utils";

export function trainingImage(t: Pick<Training, "image" | "imageUrl">) {
  if (t.imageUrl) return t.imageUrl;
  return t.image && imagery[t.image].available ? imageSrc(t.image) : null;
}

export function formatDay(iso: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) {
  return new Intl.DateTimeFormat("fr-FR", { ...opts, timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
}

export function CourseImage({ training, className, sizes, priority }: { training: Training; className?: string; sizes: string; priority?: boolean }) {
  const src = trainingImage(training);
  return (
    <div className={cn("relative overflow-hidden bg-linen", className)}>
      {src ? <Image src={src} alt="" fill sizes={sizes} priority={priority} className="tile-img object-cover" /> : <div className="photo-placeholder absolute inset-0" />}
      {src && !training.imageUrl ? (
        <span className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-full bg-ink/45 px-2 py-0.5 text-[0.55rem] font-medium uppercase tracking-[0.16em] text-paper/90 backdrop-blur-sm">
          Illustration
        </span>
      ) : null}
    </div>
  );
}

export function CourseCard({ training, next, priority }: { training: Training; next?: TrainingSession; priority?: boolean }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-blanc shadow-[0_1px_2px_rgb(27_36_32/0.04),0_24px_48px_-36px_rgb(27_36_32/0.35)] transition-shadow duration-500 hover:shadow-[0_1px_2px_rgb(27_36_32/0.04),0_40px_70px_-40px_rgb(27_36_32/0.5)]">
      <div className="relative">
        <CourseImage training={training} priority={priority} sizes="(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 100vw" className="aspect-[16/10]" />
        <span className="absolute left-3 top-3 rounded-full bg-paper/90 px-3 py-1 text-[0.7rem] font-semibold text-ink backdrop-blur">{training.theme}</span>
        <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-forest-deep/80 px-2.5 py-1 text-[0.68rem] font-semibold text-paper backdrop-blur">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-sun opacity-60" />
            <span className="relative inline-flex size-1.5 rounded-full bg-sun" />
          </span>
          Préinscriptions ouvertes
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-[1.45rem] leading-tight">
          <Link href={`/formations/${training.slug}`} className="after:absolute after:inset-0 group-hover:text-forest">
            {training.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-[0.9rem] leading-relaxed text-ink-soft">{training.summary}</p>
        <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-[0.8rem] text-ink-soft">
          <li className="inline-flex items-center gap-1.5">
            <BookOpen className="size-4 text-forest" strokeWidth={1.75} />
            {training.modules.length} modules
          </li>
          {training.level ? (
            <li className="inline-flex items-center gap-1.5">
              <Users className="size-4 text-forest" strokeWidth={1.75} />
              {training.level}
            </li>
          ) : null}
          {next ? (
            <li className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-4 text-forest" strokeWidth={1.75} />
              {formatDay(next.startsOn, { day: "numeric", month: "short" })}
            </li>
          ) : null}
        </ul>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-ink/8 pt-5">
          <span className="font-display text-lg leading-tight">{training.priceGnf != null ? formatGnf(training.priceGnf) : "Tarif sur demande"}</span>
          <ArrowUpRight aria-hidden className="size-5 shrink-0 text-forest transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </div>
      </div>
    </article>
  );
}
