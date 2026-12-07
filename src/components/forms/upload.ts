"use client";

import type { Media } from "@/db/enums";
import { MAX_IMAGE_BYTES, MAX_VIDEO_BYTES, toMB } from "@/lib/constants";

export type UploadKind = "avatar" | "logo" | "cover" | "media";

/**
 * Serverless hosts cap request bodies (Vercel: 4.5 MB), so larger photos are
 * resized in the browser first. The server re-processes them anyway (max 2400px),
 * so nothing visible is lost.
 */
const BODY_LIMIT = 4 * 1024 * 1024;
const RESIZE_EDGE = 2560;

function videoDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      resolve({ width: video.videoWidth || 1280, height: video.videoHeight || 720 });
      URL.revokeObjectURL(url);
    };
    video.onerror = () => {
      resolve({ width: 1280, height: 720 });
      URL.revokeObjectURL(url);
    };
    video.src = url;
  });
}

/** Downscales a large still image to fit under the host's body limit. GIFs are left alone (animation). */
async function shrinkImage(file: File): Promise<File> {
  if (file.size <= BODY_LIMIT || file.type === "image/gif" || typeof createImageBitmap === "undefined") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, RESIZE_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    for (const quality of [0.9, 0.8, 0.7]) {
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", quality));
      if (blob && blob.type === "image/webp" && blob.size <= BODY_LIMIT) {
        return new File([blob], file.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" });
      }
    }
  } catch {
    // Fall through: the server reports anything it can't accept.
  }
  return file;
}

function send(
  method: "POST" | "PUT",
  url: string,
  body: XMLHttpRequestBodyInit,
  { contentType, onProgress }: { contentType?: string; onProgress?: (p: number) => void },
): Promise<{ status: number; json: { error?: string } & Record<string, unknown> }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    if (contentType) xhr.setRequestHeader("Content-Type", contentType);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(e.loaded / e.total);
    };
    xhr.onload = () => {
      let json = {};
      try {
        json = JSON.parse(xhr.responseText);
      } catch {
        // Not JSON (e.g. a platform error page).
      }
      resolve({ status: xhr.status, json });
    };
    xhr.onerror = () => reject(new Error("Network error while uploading."));
    xhr.send(body);
  });
}

function failure(status: number, json: { error?: string }) {
  if (json.error) return new Error(json.error);
  if (status === 413) return new Error("That file is too large to upload.");
  return new Error(`Upload failed (${status}).`);
}

/** Uploads a file, reporting progress (0–1). Videos go straight to storage when it supports that. */
export async function uploadFile(
  file: File,
  kind: UploadKind,
  { allowVideo = false, onProgress }: { allowVideo?: boolean; onProgress?: (p: number) => void } = {},
): Promise<Media> {
  const isVideo = allowVideo && file.type.startsWith("video/");
  if (!isVideo) file = await shrinkImage(file);
  const limit = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (file.size > limit) throw new Error(`File is too large (max ${toMB(limit)} MB).`);

  const form = new FormData();
  form.append("file", file);
  form.append("kind", kind);
  if (allowVideo) form.append("allowVideo", "1");

  if (isVideo) {
    const dims = await videoDimensions(file);
    form.append("width", String(dims.width));
    form.append("height", String(dims.height));

    const signRes = await fetch("/api/upload/sign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: file.type, size: file.size, ...dims }),
    });
    const signed = (await signRes.json().catch(() => ({}))) as { direct?: boolean; error?: string; uploadUrl?: string; media?: Media };
    if (!signRes.ok) throw failure(signRes.status, signed);
    if (signed.direct) {
      if (!signed.uploadUrl || !signed.media) throw failure(signRes.status, signed);
      const put = await send("PUT", signed.uploadUrl, file, { contentType: file.type, onProgress });
      if (put.status < 200 || put.status >= 300) throw failure(put.status, { error: put.json.error ?? (put.json.message as string) });
      return signed.media;
    }
    // Storage is local, so the app server takes the file itself.
  }

  const { status, json } = await send("POST", "/api/upload", form, { onProgress });
  if (status >= 200 && status < 300 && typeof json.url === "string") return json as unknown as Media;
  throw failure(status, json);
}
