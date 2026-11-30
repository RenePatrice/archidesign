import { repo } from "@/lib/repo";
import { verifyToken } from "@/lib/security";
import { ATTACHMENT_MAX_BYTES } from "@/lib/validation";

/**
 * Receives one devis attachment for a signed, short-lived, single-use link
 * issued by `submitQuote`. Type and size must match what was declared and
 * validated in the form; the file is stored in PostgreSQL.
 */
export async function PUT(request: Request, { params }: RouteContext<"/api/uploads/[id]">) {
  const { id } = await params;
  const url = new URL(request.url);
  const exp = url.searchParams.get("exp") ?? "";
  const sig = url.searchParams.get("sig") ?? "";

  if (!/^[0-9a-f-]{36}$/.test(id) || !verifyToken(`upload:${id}:${exp}`, sig) || Number(exp) * 1000 < Date.now()) {
    return Response.json({ error: "Lien d’envoi invalide ou expiré." }, { status: 403 });
  }
  const meta = await repo.attachmentMeta(id);
  if (!meta) return Response.json({ error: "Pièce jointe inconnue." }, { status: 404 });
  if (meta.file_id) return Response.json({ error: "Fichier déjà transmis." }, { status: 409 });
  if ((request.headers.get("content-type") ?? "").split(";")[0] !== meta.mime_type) {
    return Response.json({ error: "Type de fichier inattendu." }, { status: 415 });
  }

  const body = new Uint8Array(await request.arrayBuffer());
  if (body.byteLength === 0 || body.byteLength > ATTACHMENT_MAX_BYTES || body.byteLength !== meta.size_bytes) {
    return Response.json({ error: "Taille de fichier inattendue." }, { status: 413 });
  }
  await repo.storeAttachmentFile(id, body);
  return Response.json({ ok: true });
}
