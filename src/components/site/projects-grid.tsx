"use client";

import { useState } from "react";
import type { Project } from "@/content/projects";
import { projectCategories } from "@/content/projects";
import { ProjectCard } from "./cards";
import { cn } from "@/lib/utils";

/** Portfolio with client-side category filters (spec §5). */
export function ProjectsGrid({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<string>("all");
  const available = projectCategories.filter((c) => projects.some((p) => p.category === c.value));
  const visible = filter === "all" ? projects : projects.filter((p) => p.category === filter);

  return (
    <div>
      <div role="group" aria-label="Filtrer les réalisations par catégorie" className="-mx-1 flex flex-wrap gap-2">
        {[{ value: "all", label: "Tout" }, ...available].map((c) => {
          const active = filter === c.value;
          return (
            <button
              key={c.value}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(c.value)}
              className={cn(
                "min-h-10 border px-4 text-[0.8rem] font-semibold tracking-wide transition-colors",
                active ? "border-charbon bg-charbon text-ivoire" : "border-charbon/20 text-charbon hover:border-charbon",
              )}
            >
              {c.label}
            </button>
          );
        })}
      </div>
      <p className="sr-only" aria-live="polite">
        {visible.length} réalisation{visible.length > 1 ? "s" : ""} affichée{visible.length > 1 ? "s" : ""}
      </p>
      <ul className="mt-12 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((p, i) => (
          <li key={p.slug} className={cn(i % 3 === 1 && "lg:mt-16")}>
            <ProjectCard project={p} headingLevel={2} />
          </li>
        ))}
      </ul>
    </div>
  );
}
