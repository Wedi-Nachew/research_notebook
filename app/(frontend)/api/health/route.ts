import config from "@payload-config";
import { getPayload } from "payload";

export async function GET() {
  try {
    const payload = await getPayload({ config });
    await payload.count({ collection: "users", overrideAccess: true });
    return Response.json({
      ok: true,
      branch: process.env.NEON_BRANCH ?? null,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Database health check failed";
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
}
