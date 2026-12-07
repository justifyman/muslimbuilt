// Upload rules, enforced by /api/upload and shared with forms. No imports: both
// the server, scripts and the browser load this file.
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
export const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];
export const MAX_IMAGE_BYTES = 12 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // Supabase free plan caps files at 50 MB
export const toMB = (bytes: number) => Math.round(bytes / 1024 / 1024);
