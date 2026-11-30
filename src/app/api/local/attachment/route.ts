import { promises as fs } from "node:fs";
import { isLocalMode } from "@/lib/mode";
import { ATTACHMENTS_DIR, readDb, safeJoin, verify } from "@/lib/local/store";

/** Local mode only: downloads a devis attachment with a 5-minute signed link. */
export async function GET(request: Request) {
  if (!isLocalMode) return new Response("Not found", { status: 404 });
  const url = new URL(request.url);
  const rel = url.searchParams.get("path") ?? "";
  const exp = url.searchParams.get("exp") ?? "";
  const sig = url.searchParams.get("sig") ?? "";
  if (!verify(`attachment:${rel}:${exp}`, sig) || Number(exp) * 1000 < Date.now()) {
    return new Response("Lien expiré.", { status: 403 });
  }
  const row = (await readDb()).quote_attachments.find((a) => a.path === rel);
  if (!row) return new Response("Introuvable.", { status: 404 });
  try {
    const data = await fs.readFile(safeJoin(ATTACHMENTS_DIR, rel));
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": row.mime_type,
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(row.file_name)}`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Fichier non transmis.", { status: 404 });
  }
}
