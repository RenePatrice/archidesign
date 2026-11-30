"use client";

import { useTransition } from "react";
import { attachmentUrl } from "@/lib/actions/admin";

/** Fetches a 5-minute signed URL on demand, then opens it. */
export function AttachmentLink({ path }: { path: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const url = await attachmentUrl(path);
          if (url) window.location.href = url;
          else alert("Fichier indisponible (non transmis ou supprimé).");
        })
      }
      className="text-xs font-semibold underline underline-offset-4 hover:text-terracotta disabled:opacity-50"
    >
      {pending ? "…" : "Télécharger"}
    </button>
  );
}
