import "server-only";
import { isLocalMode } from "@/lib/mode";
import { localRepo } from "./local";
import { supabaseRepo } from "./supabase";

/** Storage back-end: local JSON store in development without Supabase, Supabase otherwise. */
export const repo = isLocalMode ? localRepo : supabaseRepo;

export * from "./types";
