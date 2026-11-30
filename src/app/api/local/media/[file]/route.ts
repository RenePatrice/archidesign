import { promises as fs } from "node:fs";
import { isLocalMode } from "@/lib/mode";
import { MEDIA_DIR, safeJoin } from "@/lib/local/store";

const MIME: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif" };

/** Local mode only: serves images uploaded from the back-office. */
export async function GET(_: Request, { params }: RouteContext<"/api/local/media/[file]">) {
  if (!isLocalMode) return new Response("Not found", { status: 404 });
  const { file } = await params;
  const match = /^[0-9a-f-]{36}\.(jpg|png|webp|avif)$/.exec(file);
  if (!match) return new Response("Not found", { status: 404 });
  try {
    const data = await fs.readFile(safeJoin(MEDIA_DIR, file));
    return new Response(new Uint8Array(data), {
      headers: { "Content-Type": MIME[match[1]], "Cache-Control": "public, max-age=31536000, immutable" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
