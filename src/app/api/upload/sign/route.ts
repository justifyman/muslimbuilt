import { NextResponse } from "next/server";
import { z } from "zod";
import { getViewer } from "@/lib/auth";
import { MAX_VIDEO_BYTES, toMB, VIDEO_TYPES } from "@/lib/upload-limits";
import { videoKey } from "@/lib/media";
import { limitCreate } from "@/lib/rate-limit";
import { createSignedUpload, storageDriver } from "@/lib/storage";

const bodySchema = z.object({
  type: z.string(),
  size: z.number().int().positive(),
  width: z.number().int().positive().max(8000).optional(),
  height: z.number().int().positive().max(8000).optional(),
});

/**
 * Hands the browser a one-time URL to upload a video straight to Supabase
 * Storage, bypassing the host's request-size limit. Answers { direct: false }
 * when uploads are stored locally, and the browser then posts to /api/upload.
 */
export async function POST(request: Request) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "Log in to upload files." }, { status: 401 });
  if (storageDriver() !== "supabase") return NextResponse.json({ direct: false });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const { type, size, width = 1280, height = 720 } = parsed.data;
  if (!VIDEO_TYPES.includes(type)) return NextResponse.json({ error: "Upload an MP4, WebM or MOV video." }, { status: 415 });
  if (size > MAX_VIDEO_BYTES) {
    return NextResponse.json({ error: `File is too large (max ${toMB(MAX_VIDEO_BYTES)} MB).` }, { status: 413 });
  }

  const limited = await limitCreate("upload", viewer.id);
  if (!limited.ok) {
    return NextResponse.json({ error: limited.message }, { status: 429, headers: { "Retry-After": String(limited.retryAfter) } });
  }

  try {
    const signed = await createSignedUpload(videoKey(viewer.id, type));
    return NextResponse.json({
      direct: true,
      uploadUrl: signed!.uploadUrl,
      media: { url: signed!.publicUrl, width, height, color: "#1f2333", type: "video" },
    });
  } catch (err) {
    console.error("[upload/sign]", err);
    return NextResponse.json({ error: "Couldn't start the upload. Please try again." }, { status: 502 });
  }
}
