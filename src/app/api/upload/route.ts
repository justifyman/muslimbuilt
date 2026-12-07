import { NextResponse } from "next/server";
import { getViewer } from "@/lib/auth";
import {
  IMAGE_TYPES,
  looksLikeVideo,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  VIDEO_TYPES,
  processImage,
  storeVideo,
  type UploadKind,
} from "@/lib/media";
import { limitCreate } from "@/lib/rate-limit";

const KINDS: UploadKind[] = ["avatar", "logo", "cover", "media"];

export async function POST(request: Request) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "Log in to upload files." }, { status: 401 });
  const limited = await limitCreate("upload", viewer.id);
  if (!limited.ok) {
    return NextResponse.json({ error: limited.message }, { status: 429, headers: { "Retry-After": String(limited.retryAfter) } });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Expected a multipart form upload." }, { status: 400 });
  }

  const file = form.get("file");
  const kind = (form.get("kind") as UploadKind) ?? "media";
  const allowVideo = form.get("allowVideo") === "1";
  if (!(file instanceof File)) return NextResponse.json({ error: "No file provided." }, { status: 400 });
  if (!KINDS.includes(kind)) return NextResponse.json({ error: "Unknown upload kind." }, { status: 400 });

  const isImage = IMAGE_TYPES.includes(file.type);
  const isVideo = allowVideo && kind === "media" && VIDEO_TYPES.includes(file.type);
  if (!isImage && !isVideo) {
    return NextResponse.json(
      { error: allowVideo ? "Upload a JPG, PNG, WebP, GIF or AVIF image, or an MP4, WebM or MOV video." : "Upload a JPG, PNG, WebP, GIF or AVIF image." },
      { status: 415 },
    );
  }
  const limit = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (file.size > limit) {
    return NextResponse.json({ error: `File is too large (max ${Math.round(limit / 1024 / 1024)} MB).` }, { status: 413 });
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    if (isVideo) {
      if (!looksLikeVideo(buffer.subarray(0, 16))) {
        return NextResponse.json({ error: "That file doesn't look like a video." }, { status: 415 });
      }
      const width = Math.max(1, Math.min(8000, Number(form.get("width")) || 1280));
      const height = Math.max(1, Math.min(8000, Number(form.get("height")) || 720));
      return NextResponse.json(await storeVideo(buffer, file.type, viewer.id, { width, height }));
    }
    return NextResponse.json(await processImage(buffer, kind, viewer.id));
  } catch (err) {
    console.error("[upload]", err);
    return NextResponse.json({ error: "We couldn't process that file. Is it a valid image?" }, { status: 422 });
  }
}
