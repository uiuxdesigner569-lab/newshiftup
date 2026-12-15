import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { clientIp, rateLimit } from "@/lib/rate-limit.server";

/**
 * POST /api/contact: receives a project brief from the contact form and emails it to the team.
 *
 * Protections, in order: same-origin check, JSON-only, 10 KB body cap, per-IP rate limit
 * (3 per 10 minutes, 10 per day), honeypot field, strict schema with length caps.
 *
 * Email goes out through Resend. Env:
 *   RESEND_API_KEY      required, or the endpoint answers 503 and the form shows the WhatsApp/email fallback
 *   CONTACT_TO_EMAIL    where briefs go (default: info@shiftup-solutions.com)
 *   CONTACT_FROM_EMAIL  a sender on a domain verified in Resend (default: Shift Up <onboarding@resend.dev>)
 */

const MAX_BODY_BYTES = 10_000;
const LIMITS = [
  { limit: 3, seconds: 10 * 60 },
  { limit: 10, seconds: 24 * 60 * 60 },
];

// Strip control characters (keeps newlines and tabs in the free-text field).
const clean = (s: string) =>
  // eslint-disable-next-line no-control-regex -- stripping control characters is the point
  s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
const oneLine = (s: string) => clean(s).replace(/[\r\n\t]+/g, " ");

const Brief = z
  .object({
    name: z.string().transform(oneLine).pipe(z.string().min(2).max(100)),
    email: z.string().transform(oneLine).pipe(z.string().email().max(254)),
    service: z.enum(["lms", "website", "mobile", "uiux", "erp"]),
    details: z.string().max(4000).optional().default("").transform(clean),
    company: z.string().max(200).optional().default(""),
  })
  .strict();

const SERVICE_NAMES: Record<z.infer<typeof Brief>["service"], string> = {
  lms: "LMS platform",
  website: "Website",
  mobile: "Mobile app",
  uiux: "UI/UX design",
  erp: "ERP system",
};

const json = (
  status: number,
  body: Record<string, unknown>,
  headers: Record<string, string> = {},
) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...headers,
    },
  });

const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  // Browsers always send Origin on a cross-site POST; a missing one is a non-browser client,
  // which the rate limit and validation still cover.
  if (!origin) return request.headers.get("sec-fetch-site") !== "cross-site";
  try {
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

async function readBody(request: Request): Promise<unknown> {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY_BYTES) throw new Error("too_large");
  const text = await request.text();
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) throw new Error("too_large");
  return JSON.parse(text);
}

async function sendEmail(brief: z.infer<typeof Brief>): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("[contact] RESEND_API_KEY is not set; brief not sent");
    return false;
  }
  const to = process.env.CONTACT_TO_EMAIL || "info@shiftup-solutions.com";
  const from = process.env.CONTACT_FROM_EMAIL || "Shift Up <onboarding@resend.dev>";
  const service = SERVICE_NAMES[brief.service];
  const rows: Array<[string, string]> = [
    ["Name", brief.name],
    ["Email", brief.email],
    ["Needs", service],
    ["Notes", brief.details || "—"],
  ];
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n");
  const html = `<table cellpadding="6" style="font-family:sans-serif;font-size:14px">${rows
    .map(
      ([k, v]) =>
        `<tr><th align="left" valign="top">${k}</th><td style="white-space:pre-wrap">${escapeHtml(v)}</td></tr>`,
    )
    .join("")}</table>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: brief.email,
      subject: `New project brief: ${service} from ${brief.name}`.slice(0, 200),
      text,
      html,
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok)
    console.error(
      "[contact] email provider returned",
      res.status,
      await res.text().catch(() => ""),
    );
  return res.ok;
}

export const Route = createFileRoute("/api/contact")({
  server: {
    handlers: {
      GET: () => json(405, { error: "method_not_allowed" }, { allow: "POST" }),
      POST: async ({ request }) => {
        if (!sameOrigin(request)) return json(403, { error: "forbidden" });
        if (!(request.headers.get("content-type") ?? "").includes("application/json")) {
          return json(415, { error: "unsupported_media_type" });
        }

        const limited = await rateLimit("contact", clientIp(request), LIMITS);
        if (!limited.ok) {
          return json(
            429,
            { error: "rate_limited", retryAfter: limited.retryAfter },
            { "retry-after": String(limited.retryAfter) },
          );
        }

        let raw: unknown;
        try {
          raw = await readBody(request);
        } catch (error) {
          const tooLarge = error instanceof Error && error.message === "too_large";
          return json(tooLarge ? 413 : 400, { error: tooLarge ? "too_large" : "bad_request" });
        }

        const parsed = Brief.safeParse(raw);
        if (!parsed.success) return json(400, { error: "invalid" });

        // Honeypot: real visitors never see this field. Pretend it worked so bots move on.
        if (parsed.data.company) return json(200, { ok: true });

        try {
          const sent = await sendEmail(parsed.data);
          return sent ? json(200, { ok: true }) : json(503, { error: "unavailable" });
        } catch (error) {
          console.error("[contact] send failed", error);
          return json(503, { error: "unavailable" });
        }
      },
    },
  },
});
