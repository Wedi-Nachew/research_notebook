import nextEnv from "@next/env";
import { getPayload } from "payload";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

async function seedAdmin() {
  const email = (
    process.env.SEED_ADMIN_EMAIL || "admin@mu-facilitycare.local"
  ).trim();
  const password = process.env.SEED_ADMIN_PASSWORD || "ChangeMe123!";
  const name = (process.env.SEED_ADMIN_NAME || "Team Admin").trim();

  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required in environment.");
  }
  if (!process.env.PAYLOAD_SECRET) {
    throw new Error("PAYLOAD_SECRET is required in environment.");
  }

  const { default: config } = await import("@payload-config");
  const payload = await getPayload({ config });

  const existing = await payload.find({
    collection: "users",
    where: { email: { equals: email } },
    limit: 1,
    overrideAccess: true,
  });

  if (existing.docs.length > 0) {
    console.log(`Admin user already exists: ${email}`);
    process.exit(0);
  }

  const created = await payload.create({
    collection: "users",
    data: {
      email,
      password,
      name,
      role: "admin",
    },
    overrideAccess: true,
  });

  console.log(`Created initial admin user: ${created.email} (id=${created.id})`);
  process.exit(0);
}

seedAdmin().catch((error) => {
  console.error("Failed to seed admin user:", error);
  process.exit(1);
});
