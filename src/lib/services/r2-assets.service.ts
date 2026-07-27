import { fetchWithTimeout } from "@/lib/fetch-timeout";
import { getAssetBucket, getAssetPublicBaseUrl } from "@/lib/d1/server";

type MirrorOptions = {
  keyPrefix: string;
};

export async function mirrorImageToR2(sourceUrl: string | undefined, { keyPrefix }: MirrorOptions) {
  if (!sourceUrl) {
    return undefined;
  }

  const bucket = await getAssetBucket();
  if (!bucket) {
    throw new Error("Cloudflare R2 ASSET_BUCKET binding is not configured.");
  }

  const response = await fetchWithTimeout(sourceUrl, {
    headers: {
      "User-Agent": "RetroPixelBot/1.0 (+https://retropixel.cc)",
    },
  });

  if (!response.ok) {
    throw new Error(`Image download failed with ${response.status}: ${sourceUrl}`);
  }

  const contentType = normalizeImageContentType(response.headers.get("content-type"));
  const extension = pickImageExtension(sourceUrl, contentType);
  if (!contentType || !extension) {
    throw new Error(`Unsupported image type '${response.headers.get("content-type") ?? "unknown"}': ${sourceUrl}`);
  }

  const bytes = await response.arrayBuffer();
  if (bytes.byteLength === 0) {
    throw new Error(`Downloaded empty image: ${sourceUrl}`);
  }

  const key = `${keyPrefix}.${extension}`;
  await bucket.put(key, bytes, {
    httpMetadata: {
      contentType,
      cacheControl: "public, max-age=31536000, immutable",
    },
  });

  return `${await getAssetPublicBaseUrl()}/${key}`;
}

function normalizeImageContentType(value: string | null) {
  const type = value?.split(";", 1)[0].trim().toLowerCase();

  return type && ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"].includes(type)
    ? type
    : undefined;
}

function pickImageExtension(sourceUrl: string, contentType?: string) {
  const extensionByType: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/avif": "avif",
    "image/gif": "gif",
  };

  if (contentType && extensionByType[contentType]) {
    return extensionByType[contentType];
  }

  return new URL(sourceUrl).pathname.match(/\.([a-z0-9]+)$/i)?.[1].toLowerCase();
}
