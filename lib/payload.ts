import { cache } from "react";
import { headers } from "next/headers";
import config from "@payload-config";
import { getPayload, type Payload } from "payload";

export interface AuthUser {
  id: number | string;
  email: string;
  name?: string | null;
  role: "admin" | "member";
}

/**
 * Resolve the Payload client once per request. `getPayload` already keeps a
 * process-wide instance, but memoizing the promise in React's request cache
 * avoids re-running setup when both the layout and the page ask for it.
 */
export const getPayloadClient = cache(async (): Promise<Payload> => {
  return getPayload({ config });
});

/**
 * Resolve the signed-in user once per request so the shared layout and the
 * page do not each pay for a session lookup.
 */
export const getCurrentUser = cache(async (): Promise<AuthUser | null> => {
  const payload = await getPayloadClient();
  const requestHeaders = await headers();
  const { user } = await payload.auth({ headers: requestHeaders });
  if (!user) return null;

  const record = user as unknown as {
    id: number | string;
    email?: string;
    name?: string | null;
    role?: string;
  };

  return {
    id: record.id,
    email: record.email ?? "",
    name: record.name ?? null,
    role: record.role === "admin" ? "admin" : "member",
  };
});
