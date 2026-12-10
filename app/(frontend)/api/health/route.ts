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
    // Log details server-side; do not expose connection strings / SQL errors.
    console.error("Health check failed:", error);
    return Response.json(
      { ok: false, error: "Database health check failed" },
      { status: 500 },
    );
  }
}
