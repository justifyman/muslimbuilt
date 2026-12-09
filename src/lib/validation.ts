import { z } from "zod";
import { normalizeTags } from "@/lib/utils";

export type ActionResult<T = unknown> =
  | { ok: true; data?: T; url?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export function fail(error: string, fieldErrors?: Record<string, string>): ActionResult<never> {
  return { ok: false, error, fieldErrors };
}

/** Validates input; returns parsed data or a failed ActionResult with per-field messages. */
export function validate<S extends z.ZodType>(
  schema: S,
  input: unknown,
): { ok: true; data: z.output<S> } | { ok: false; error: string; fieldErrors: Record<string, string> } {
  const res = schema.safeParse(input);
  if (res.success) return { ok: true, data: res.data };
  const fieldErrors: Record<string, string> = {};
  for (const issue of res.error.issues) {
    // Both the top-level key ("links") and the full path ("links.instagram").
    for (const key of new Set([String(issue.path[0] ?? "_"), issue.path.map(String).join(".") || "_"])) {
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
  }
  return { ok: false, error: Object.values(fieldErrors)[0] ?? "Please check the form.", fieldErrors };
}

export function normalizeUrl(v: string): string {
  const s = v.trim();
  if (!s) return "";
  if (/^mailto:/i.test(s)) return s;
  return /^https?:\/\//i.test(s) ? s : `https://${s}`;
}

function isHttpUrl(v: string) {
  try {
    const u = new URL(v);
    return (u.protocol === "http:" || u.protocol === "https:") && u.hostname.includes(".");
  } catch {
    return false;
  }
}

export const optionalUrl = z
  .string()
  .max(500)
  .optional()
  .transform((v) => normalizeUrl(v ?? ""))
  .refine((v) => v === "" || isHttpUrl(v), "Enter a valid web address")
  .transform((v) => v || null);

export const requiredUrl = z
  .string()
  .max(500)
  .transform((v) => normalizeUrl(v))
  .refine((v) => isHttpUrl(v), "Enter a valid web address");

export const tagsField = z
  .union([z.string(), z.array(z.string())])
  .optional()
  .transform((v) => normalizeTags(v));

/** Only accept media URLs produced by our own upload endpoint. */
function isOwnMediaUrl(url: string) {
  if (url.startsWith("/api/files/")) return true;
  const sb = process.env.SUPABASE_URL?.replace(/\/$/, "");
  return !!sb && url.startsWith(`${sb}/storage/v1/object/public/`);
}

export const mediaSchema = z.object({
  url: z.string().refine(isOwnMediaUrl, "Upload images through muslimbuilt"),
  thumbUrl: z
    .string()
    .refine(isOwnMediaUrl, "Upload images through muslimbuilt")
    .optional(),
  width: z.number().int().positive().max(20000),
  height: z.number().int().positive().max(20000),
  color: z
    .string()
    .regex(/^#[0-9a-f]{6}$/i)
    .optional(),
  type: z.enum(["image", "video"]).optional(),
});

export const ownMediaUrl = z
  .string()
  .optional()
  .nullable()
  .refine((v) => !v || isOwnMediaUrl(v), "Upload images through muslimbuilt")
  .transform((v) => v || null);

export const socialLinksSchema = z
  .object({
    twitter: optionalUrl,
    instagram: optionalUrl,
    linkedin: optionalUrl,
    github: optionalUrl,
    behance: optionalUrl,
    dribbble: optionalUrl,
    youtube: optionalUrl,
  })
  .partial()
  .optional()
  .transform((links) => {
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(links ?? {})) if (v) out[k] = v;
    return out;
  });

export const USERNAME_RE = /^[a-z0-9_]{3,24}$/;

const RESERVED_USERNAMES = new Set([
  "admin", "administrator", "api", "muslimbuilt", "help", "login", "logout", "mod", "moderator", "root", "security",
  "signup", "settings", "staff", "support", "system", "onboarding", "search", "saved", "notifications",
  "gallery", "directory", "projects", "collaborations", "opportunities", "communities", "discover", "popular", "submit",
]);

export function isReservedUsername(username: string) {
  return RESERVED_USERNAMES.has(username) || /^(muslimbuilt|admin)_/.test(username);
}

/**
 * A same-site path to send the user to after signing in. Rejects anything a
 * browser could read as another origin: "//evil.com", "/\\evil.com", "https://…".
 */
export function safeRedirectPath(next: unknown): string {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//") || /[\\\s]/.test(next)) return "/";
  try {
    const url = new URL(next, "http://muslimbuilt.invalid");
    return url.origin === "http://muslimbuilt.invalid" ? url.pathname + url.search + url.hash : "/";
  } catch {
    return "/";
  }
}
