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

/** "Prénom Nom" → "prenom-nom" */
export function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Two-digit index used for editorial numbering ("01", "02"…). */
export function pad2(n: number) {
  return String(n).padStart(2, "0");
}
