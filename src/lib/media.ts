import "server-only";
import sharp from "sharp";
import type { Media } from "@/db/schema";
import { shortId } from "@/lib/ids";
import { putObject } from "@/lib/storage";

export { IMAGE_TYPES, MAX_IMAGE_BYTES, MAX_VIDEO_BYTES, VIDEO_TYPES } from "@/lib/upload-limits";

export type UploadKind = "avatar" | "logo" | "cover" | "media";

const SIZES: Record<UploadKind, { full: number; thumb?: number; square?: boolean }> = {
  avatar: { full: 400, square: true },
  logo: { full: 400, square: true },
  cover: { full: 2400, thumb: 900 },
  media: { full: 2000, thumb: 720 },
};

function toHex({ r, g, b }: { r: number; g: number; b: number }) {
  return `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
}

/** Normalises an uploaded image to WebP (plus a thumbnail) and stores it. */
export async function processImage(input: Buffer, kind: UploadKind, ownerId: string): Promise<Media> {
  const spec = SIZES[kind];
  const animated = ((await sharp(input).metadata()).pages ?? 1) > 1;
  const base = () => sharp(input, { animated }).rotate();

  const fullPipeline = spec.square
    ? base().resize(spec.full, spec.full, { fit: "cover", position: "attention" })
    : base().resize(spec.full, spec.full, { fit: "inside", withoutEnlargement: true });
  const { data: full, info } = await fullPipeline.webp({ quality: 84 }).toBuffer({ resolveWithObject: true });

  const stats = await sharp(input).stats();
  const color = toHex(stats.dominant);

  const key = `${ownerId}/${new Date().toISOString().slice(0, 7)}/${shortId(16)}`;
  const url = await putObject(`${key}.webp`, full, "image/webp");

  let thumbUrl: string | undefined;
  if (spec.thumb && info.width > spec.thumb) {
    const thumb = await base().resize(spec.thumb, undefined, { withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    thumbUrl = await putObject(`${key}_t.webp`, thumb, "image/webp");
  }

  // For animated images sharp reports the total height of all frames.
  const height = animated && info.pageHeight ? info.pageHeight : info.height;
  return { url, thumbUrl, width: info.width, height, color, type: "image" };
}

export async function storeVideo(
  input: Buffer,
  mime: string,
  ownerId: string,
  dims: { width: number; height: number },
): Promise<Media> {
  const url = await putObject(videoKey(ownerId, mime), input, mime);
  return { url, width: dims.width, height: dims.height, color: "#1f2333", type: "video" };
}

/** True when the bytes start like an MP4/QuickTime or WebM file, whatever the browser claimed. */
export function looksLikeVideo(head: Uint8Array): boolean {
  if (head.length < 12) return false;
  const isoBox = String.fromCharCode(...head.subarray(4, 8));
  if (["ftyp", "moov", "mdat", "wide", "free", "skip", "pnot"].includes(isoBox)) return true;
  return head[0] === 0x1a && head[1] === 0x45 && head[2] === 0xdf && head[3] === 0xa3; // EBML (WebM)
}

export function videoKey(ownerId: string, mime: string) {
  const ext = mime === "video/webm" ? "webm" : mime === "video/quicktime" ? "mov" : "mp4";
  return `${ownerId}/${new Date().toISOString().slice(0, 7)}/${shortId(16)}.${ext}`;
}
