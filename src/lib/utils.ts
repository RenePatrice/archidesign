import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const dateFmt = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Africa/Conakry",
});

export function formatDate(value: string | Date) {
  return dateFmt.format(typeof value === "string" ? new Date(value) : value);
}

const dateTimeFmt = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Africa/Conakry",
});

export function formatDateTime(value: string | Date) {
  return dateTimeFmt.format(typeof value === "string" ? new Date(value) : value);
}

/** Unicode combining diacritical marks (U+0300–U+036F), stripped after NFD normalisation. */
export const COMBINING_MARKS = new RegExp(`[${String.fromCharCode(0x300)}-${String.fromCharCode(0x36f)}]`, "g");

/** "Prénom Nom" → "prenom-nom" */
export function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(COMBINING_MARKS, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Estimated reading time in minutes (~200 words per minute). */
export function readingTime(text: string) {
  return Math.max(1, Math.round(text.trim().split(/\s+/).length / 200));
}

/** Two-digit index used for editorial numbering ("01", "02"…). */
export function pad2(n: number) {
  return String(n).padStart(2, "0");
}
