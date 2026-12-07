import { readLocalObject } from "@/lib/storage";

const TYPES: Record<string, string> = {
  webp: "image/webp",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  avif: "image/avif",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
};

/** Serves locally stored uploads (only used when Supabase Storage is not configured). */
export async function GET(request: Request, ctx: RouteContext<"/api/files/[...path]">) {
  const { path } = await ctx.params;
  const key = path.join("/");
  if (path.some((p) => p === ".." || p.startsWith("."))) return new Response("Not found", { status: 404 });
  const data = await readLocalObject(key);
  if (!data) return new Response("Not found", { status: 404 });

  const ext = key.split(".").pop()?.toLowerCase() ?? "";
  const type = TYPES[ext] ?? "application/octet-stream";
  const headers: Record<string, string> = {
    "Content-Type": type,
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
    // Uploaded files are data, never documents: no scripts, no framing.
    "Content-Security-Policy": "default-src 'none'; media-src 'self'; img-src 'self'; sandbox",
    "Cross-Origin-Resource-Policy": "same-origin",
    "Accept-Ranges": "bytes",
  };

  // Range support so <video> can seek.
  const range = request.headers.get("range");
  if (range && type.startsWith("video/")) {
    const m = range.match(/bytes=(\d*)-(\d*)/);
    if (m) {
      const start = m[1] ? Number(m[1]) : 0;
      const end = m[2] ? Math.min(Number(m[2]), data.length - 1) : data.length - 1;
      if (start <= end && start < data.length) {
        return new Response(new Uint8Array(data.subarray(start, end + 1)), {
          status: 206,
          headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${data.length}`, "Content-Length": String(end - start + 1) },
        });
      }
    }
  }
  return new Response(new Uint8Array(data), { headers: { ...headers, "Content-Length": String(data.length) } });
}
