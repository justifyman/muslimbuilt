import "server-only";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Where uploads go. Supabase Storage when SUPABASE_URL, a server key
 * (SUPABASE_SECRET_KEY, or the legacy SUPABASE_SERVICE_ROLE_KEY) and
 * SUPABASE_STORAGE_BUCKET are all set (required on serverless hosts);
 * otherwise the local disk under ./.data/uploads, served by /api/files.
 * The key never leaves the server: this module is server-only.
 */
export const UPLOAD_DIR = path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.UPLOAD_DIR ?? ".data/uploads");

function supabaseConfig() {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/$/, "");
  const key = (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim();
  const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim();
  return url && key && bucket ? { url, key, bucket } : null;
}

/**
 * New-style keys (sb_secret_…) go only in the `apikey` header: Supabase rejects
 * them as a Bearer token. Legacy service_role keys are JWTs and need both.
 */
function authHeaders(key: string): Record<string, string> {
  return key.startsWith("sb_") ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` };
}

const encodeKey = (key: string) => key.split("/").map(encodeURIComponent).join("/");

export function storageDriver(): "supabase" | "local" {
  return supabaseConfig() ? "supabase" : "local";
}

export async function putObject(key: string, data: Buffer, contentType: string): Promise<string> {
  const sb = supabaseConfig();
  if (sb) {
    const res = await fetch(`${sb.url}/storage/v1/object/${sb.bucket}/${encodeKey(key)}`, {
      method: "POST",
      headers: {
        ...authHeaders(sb.key),
        "Content-Type": contentType,
        "Cache-Control": "max-age=31536000",
        "x-upsert": "true",
      },
      body: new Uint8Array(data),
    });
    if (!res.ok) {
      throw new Error(`Supabase Storage upload failed (${res.status}): ${await res.text()}`);
    }
    return `${sb.url}/storage/v1/object/public/${sb.bucket}/${encodeKey(key)}`;
  }

  const file = safeLocalPath(key);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, data);
  return `/api/files/${key}`;
}

/**
 * A one-time URL the browser can PUT a file to directly (valid ~2 hours), so
 * large videos never pass through the app server — serverless hosts cap request
 * bodies at a few MB. Only available with Supabase Storage.
 */
export async function createSignedUpload(key: string): Promise<{ uploadUrl: string; publicUrl: string } | null> {
  const sb = supabaseConfig();
  if (!sb) return null;
  const res = await fetch(`${sb.url}/storage/v1/object/upload/sign/${sb.bucket}/${encodeKey(key)}`, {
    method: "POST",
    headers: authHeaders(sb.key),
  });
  if (!res.ok) throw new Error(`Supabase Storage signing failed (${res.status}): ${await res.text()}`);
  const { url } = (await res.json()) as { url?: string };
  if (!url || !url.includes("token=")) throw new Error("Supabase Storage returned no signed upload URL");
  return {
    uploadUrl: `${sb.url}/storage/v1${url.startsWith("/") ? url : `/${url}`}`,
    publicUrl: `${sb.url}/storage/v1/object/public/${sb.bucket}/${encodeKey(key)}`,
  };
}

/** The key of an object putObject stored, from the URL it returned; null for any other URL. */
export function objectKeyFromUrl(url: string): string | null {
  const sb = supabaseConfig();
  const prefix = sb ? `${sb.url}/storage/v1/object/public/${sb.bucket}/` : "/api/files/";
  if (!url.startsWith(prefix)) return null;
  return url.slice(prefix.length).split("/").map(decodeURIComponent).join("/");
}

/** Deletes stored objects by key. Keys that don't exist are ignored. */
export async function deleteObjects(keys: string[]): Promise<void> {
  if (!keys.length) return;
  const sb = supabaseConfig();
  if (sb) {
    const res = await fetch(`${sb.url}/storage/v1/object/${sb.bucket}`, {
      method: "DELETE",
      headers: { ...authHeaders(sb.key), "Content-Type": "application/json" },
      body: JSON.stringify({ prefixes: keys }),
    });
    if (!res.ok) throw new Error(`Supabase Storage delete failed (${res.status}): ${await res.text()}`);
    return;
  }
  await Promise.all(keys.map((key) => rm(safeLocalPath(key), { force: true })));
}

export function safeLocalPath(key: string): string {
  const file = path.resolve(/*turbopackIgnore: true*/ UPLOAD_DIR, key);
  if (!file.startsWith(UPLOAD_DIR + path.sep)) throw new Error("Invalid path");
  return file;
}

export async function readLocalObject(key: string): Promise<Buffer | null> {
  try {
    return await readFile(safeLocalPath(key));
  } catch {
    return null;
  }
}
