import { getStaffSession } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { repo } from "@/lib/repo";

const TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const MAX = 8 * 1024 * 1024;

/** Back-office image upload (editors and admins). Returns the public URL. */
export async function POST(request: Request) {
  const session = await getStaffSession();
  if (!session || !can(session.role, "content.manage")) return Response.json({ error: "Accès refusé." }, { status: 403 });

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Fichier manquant." }, { status: 400 });
  if (!TYPES.has(file.type)) return Response.json({ error: "Format accepté : JPG, PNG, WEBP, AVIF." }, { status: 415 });
  if (file.size > MAX) return Response.json({ error: "Image trop lourde (8 Mo max)." }, { status: 413 });

  const id = await repo.saveMedia({ name: file.name, type: file.type, data: new Uint8Array(await file.arrayBuffer()) }, session.userId);
  await repo.audit({ actorId: session.userId, action: "media.upload", entity: "files", entityId: id, details: { name: file.name } });
  return Response.json({ url: `/api/media/${id}` });
}
