import { getStaffSession } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { repo } from "@/lib/repo";

/** Downloads a devis attachment — staff with access to quotes only. */
export async function GET(_: Request, { params }: RouteContext<"/api/attachments/[id]">) {
  const session = await getStaffSession();
  if (!session || !can(session.role, "quotes.view")) return new Response("Accès refusé.", { status: 403 });
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response("Introuvable.", { status: 404 });
  const file = await repo.attachmentFile(id);
  if (!file) return new Response("Fichier non transmis ou supprimé.", { status: 404 });
  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.mime_type,
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.file_name)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
