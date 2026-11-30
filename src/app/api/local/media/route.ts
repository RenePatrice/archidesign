import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import { isLocalMode } from "@/lib/mode";
import { MEDIA_DIR, safeJoin } from "@/lib/local/store";
import { readLocalSession } from "@/lib/local/auth";
import { can } from "@/lib/auth/permissions";

const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};
const MAX = 8 * 1024 * 1024;

/** Local mode only: back-office image upload (mirrors the public `media` bucket). */
export async function POST(request: Request) {
  if (!isLocalMode) return new Response("Not found", { status: 404 });
  const admin = await readLocalSession();
  if (!admin || !can(admin.role, "content.manage")) return Response.json({ error: "Accès refusé." }, { status: 403 });

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Fichier manquant." }, { status: 400 });
  const ext = TYPES[file.type];
  if (!ext) return Response.json({ error: "Format accepté : JPG, PNG, WEBP, AVIF." }, { status: 415 });
  if (file.size > MAX) return Response.json({ error: "Image trop lourde (8 Mo max)." }, { status: 413 });

  const name = `${randomUUID()}.${ext}`;
  await fs.mkdir(MEDIA_DIR, { recursive: true });
  await fs.writeFile(safeJoin(MEDIA_DIR, name), Buffer.from(await file.arrayBuffer()));
  return Response.json({ url: `/api/local/media/${name}` });
}
