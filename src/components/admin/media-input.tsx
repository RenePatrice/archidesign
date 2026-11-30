"use client";

import { createBrowserClient } from "@supabase/ssr";
import { useRef, useState } from "react";
import { LoaderCircle, Upload } from "lucide-react";

const ACCEPT = "image/jpeg,image/png,image/webp,image/avif";
const MAX = 8 * 1024 * 1024;

/**
 * URL field + upload to the public `media` bucket. Uses the signed-in staff
 * session (cookies); storage RLS only lets editors/admins write.
 */
export function MediaInput({ name, label, defaultValue, error, folder }: { name: string; label: string; defaultValue?: string | null; error?: string; folder: string }) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const upload = async (file: File) => {
    setMsg(null);
    if (!ACCEPT.split(",").includes(file.type)) return setMsg("Format accepté : JPG, PNG, WEBP, AVIF.");
    if (file.size > MAX) return setMsg("Image trop lourde (8 Mo max).");
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      // local development store
      setBusy(true);
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/local/media", { method: "POST", body }).catch(() => null);
      const json = (await res?.json().catch(() => null)) as { url?: string; error?: string } | null;
      setBusy(false);
      if (!res?.ok || !json?.url) return setMsg(json?.error ?? "Échec du téléversement.");
      setValue(json.url);
      return;
    }
    setBusy(true);
    const sb = createBrowserClient(url, key);
    const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${folder}/${crypto.randomUUID()}.${ext}`;
    const { error: upErr } = await sb.storage.from("media").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
    setBusy(false);
    if (upErr) return setMsg("Échec du téléversement (droits ou format).");
    setValue(sb.storage.from("media").getPublicUrl(path).data.publicUrl);
  };

  return (
    <div>
      <label htmlFor={name} className="text-xs font-bold uppercase tracking-[0.12em] text-encre">
        {label}
      </label>
      <div className="mt-1 flex gap-2">
        <input
          id={name}
          name={name}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="https://…"
          aria-invalid={!!error}
          className="min-w-0 flex-1 border border-charbon/15 bg-blanc px-3 py-2 text-sm focus:border-terracotta focus:outline-none"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className="inline-flex items-center gap-2 border border-charbon/20 bg-blanc px-3 text-xs font-semibold hover:border-charbon disabled:opacity-50"
        >
          {busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <Upload className="size-4" aria-hidden />}
          Téléverser
        </button>
        <input
          ref={fileRef}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void upload(f);
            e.target.value = "";
          }}
        />
      </div>
      {value ? (
        // eslint-disable-next-line @next/next/no-img-element -- admin preview of an arbitrary URL
        <img src={value} alt="" className="mt-2 h-24 w-auto border border-charbon/10 object-cover" />
      ) : null}
      {msg || error ? (
        <p role="alert" className="mt-1 text-xs font-semibold text-terracotta-deep">
          {msg ?? error}
        </p>
      ) : null}
    </div>
  );
}
