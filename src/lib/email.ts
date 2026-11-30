import "server-only";

/**
 * Optional transactional e-mail via Resend's HTTP API (no SDK dependency).
 * Silently skipped when RESEND_API_KEY / EMAIL_FROM are not configured:
 * submissions are always stored in the database first.
 */

type Mail = { to: string | string[]; subject: string; text: string; replyTo?: string };

export async function sendMail({ to, subject, text, replyTo }: Mail) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) {
    if (process.env.NODE_ENV !== "production") {
      const body = text.split("\n").join("\n  ");
      console.info(`\n[email:dev] → ${[to].flat().join(", ")}\n  ${subject}\n  ${body}\n`);
    }
    return { sent: false as const, reason: "not-configured" };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, text, ...(replyTo ? { reply_to: replyTo } : {}) }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("[email]", res.status, await res.text().catch(() => ""));
      return { sent: false as const, reason: "provider-error" };
    }
    return { sent: true as const };
  } catch (e) {
    console.error("[email]", e);
    return { sent: false as const, reason: "network" };
  }
}

/** Internal notification recipients (comma-separated). */
export function staffRecipients() {
  return (process.env.NOTIFY_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}
