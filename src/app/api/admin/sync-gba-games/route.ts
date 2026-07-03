import { syncPopularGbaGames } from "@/lib/services/sync-gba.service";
import { getCloudflareEnv, hasD1Database } from "@/lib/d1/server";

export const runtime = "edge";

export async function POST(request: Request) {
  try {
    const env = await getCloudflareEnv();
    const expectedSecret = env?.CRON_SECRET ?? process.env.CRON_SECRET;
    const authorization = request.headers.get("authorization");

    if (!expectedSecret || authorization !== `Bearer ${expectedSecret}`) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!(await hasD1Database())) {
      return Response.json({ error: "Cloudflare D1 DB binding is not configured." }, { status: 500 });
    }

    const url = new URL(request.url);
    const limit = Number(url.searchParams.get("limit") ?? 100);
    const result = await syncPopularGbaGames(Number.isFinite(limit) ? Math.min(Math.max(limit, 1), 100) : 100);

    return Response.json(result, {
      status: result.status === "failed" ? 500 : 200,
    });
  } catch (error) {
    return Response.json(
      {
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
