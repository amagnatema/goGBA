import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function getCloudflareEnv(): Promise<CloudflareEnv | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });

    return env;
  } catch {
    return null;
  }
}

export async function getD1Database(): Promise<D1Database | null> {
  const env = await getCloudflareEnv();

  return env?.DB ?? null;
}

export async function getAssetBucket(): Promise<R2Bucket | null> {
  const env = await getCloudflareEnv();

  return env?.ASSET_BUCKET ?? null;
}

export async function getAssetPublicBaseUrl(): Promise<string> {
  const env = await getCloudflareEnv();

  return (
    env?.ASSET_PUBLIC_BASE_URL ??
    process.env.ASSET_PUBLIC_BASE_URL ??
    "https://assets.retropixel.cc"
  ).replace(/\/$/, "");
}

export async function hasD1Database() {
  return (await getD1Database()) !== null;
}
