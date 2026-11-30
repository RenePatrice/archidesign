import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Restrained rise-in on scroll, CSS only (scroll-driven animation, see
 * `.reveal` in globals.css). Content is always visible without JavaScript,
 * in browsers without `animation-timeline`, and with prefers-reduced-motion.
 */
export function Reveal({
  children,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  /** kept for API compatibility; scroll timelines make per-item delays unnecessary */
  delay?: number;
  as?: "div" | "li" | "article";
}) {
  return <Tag className={cn("reveal", className)}>{children}</Tag>;
}
