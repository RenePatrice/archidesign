"use client";

import { useState } from "react";
import type { Project } from "@/content/projects";
import { projectCategories } from "@/content/projects";
import { ProjectCard } from "./cards";
import { cn } from "@/lib/utils";

/** Portfolio bento grid with client-side category filters (spec §5). */
export function ProjectsGrid({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<string>("all");
  const available = projectCategories.filter((c) => projects.some((p) => p.category === c.value));
  const visible = filter === "all" ? projects : projects.filter((p) => p.category === filter);

  return (
    <div>
      <div role="group" aria-label="Filtrer les réalisations par catégorie" className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {[{ value: "all", label: "Tout" }, ...available].map((c) => {
          const active = filter === c.value;
          const n = c.value === "all" ? projects.length : projects.filter((p) => p.category === c.value).length;
          return (
            <button
              key={c.value}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(c.value)}
              className={cn(
                "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[0.88rem] font-medium transition-colors",
                active ? "border-ink bg-ink text-paper" : "border-ink/12 bg-blanc hover:border-ink/40",
              )}
            >
              {c.label}
              <span className={cn("rounded-full px-1.5 text-[0.7rem] tabular-nums", active ? "bg-paper/15" : "bg-ink/6 text-ink-soft")}>{n}</span>
            </button>
          );
        })}
      </div>
      <p className="sr-only" aria-live="polite">
        {visible.length} réalisation{visible.length > 1 ? "s" : ""} affichée{visible.length > 1 ? "s" : ""}
      </p>
      <ul className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((p, i) => {
          const wide = i % 5 === 0;
          return (
            <li key={p.slug} className={cn(wide && "sm:col-span-2")}>
              <ProjectCard project={p} headingLevel={2} aspect={wide ? "aspect-[16/9]" : "aspect-[4/3]"} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
