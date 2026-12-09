import { headers } from "next/headers";
import config from "@payload-config";
import { getPayload, type Payload } from "payload";

export interface AuthUser {
  id: number | string;
  email: string;
  name?: string | null;
  role: "admin" | "member";
}

export async function getPayloadClient(): Promise<Payload> {
  return getPayload({ config });
}

export async function getCurrentUser(): Promise<AuthUser | null> {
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
}
