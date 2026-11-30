import { promises as fs } from "node:fs";
import path from "node:path";
import { isLocalMode } from "@/lib/mode";
import { ATTACHMENTS_DIR, readDb, safeJoin, verify } from "@/lib/local/store";
import { ATTACHMENT_MAX_BYTES } from "@/lib/validation";

/**
 * Local mode only: receives a devis attachment for a signed, short-lived
 * ticket issued by `submitQuote` (mirrors Supabase signed upload URLs).
 */
export async function PUT(request: Request) {
  if (!isLocalMode) return new Response("Not found", { status: 404 });
  const url = new URL(request.url);
  const rel = url.searchParams.get("path") ?? "";
  const exp = url.searchParams.get("exp") ?? "";
  const sig = url.searchParams.get("sig") ?? "";

  if (!verify(`upload:${rel}:${exp}`, sig) || Number(exp) * 1000 < Date.now()) {
    return Response.json({ error: "Lien d’envoi invalide ou expiré." }, { status: 403 });
  }
  const row = (await readDb()).quote_attachments.find((a) => a.path === rel);
  if (!row) return Response.json({ error: "Pièce jointe inconnue." }, { status: 404 });
  if ((request.headers.get("content-type") ?? "").split(";")[0] !== row.mime_type) {
    return Response.json({ error: "Type de fichier inattendu." }, { status: 415 });
  }

  const body = Buffer.from(await request.arrayBuffer());
  if (body.length === 0 || body.length > ATTACHMENT_MAX_BYTES || body.length !== row.size_bytes) {
    return Response.json({ error: "Taille de fichier inattendue." }, { status: 413 });
  }

  const target = safeJoin(ATTACHMENTS_DIR, rel);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, body, { flag: "wx" }).catch(async (e: NodeJS.ErrnoException) => {
    if (e.code !== "EEXIST") throw e;
  });
  return Response.json({ ok: true });
}
