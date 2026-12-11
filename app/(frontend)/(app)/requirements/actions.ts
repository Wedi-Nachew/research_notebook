"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser, getPayloadClient } from "@/lib/payload";

const requirementSchema = z.object({
  code: z.string().trim().min(2, "Code is required (e.g. FR-01).").max(30),
  statement: z.string().trim().min(2, "Statement is required.").max(5000),
  type: z.enum(["functional", "non-functional"]),
  priority: z.enum(["must", "should", "could", "wont"]),
  status: z.enum(["draft", "proposed", "approved", "deferred"]),
});

export interface RequirementFormState {
  error: string | null;
}

export async function createRequirementAction(
  _prevState: RequirementFormState,
  formData: FormData,
): Promise<RequirementFormState> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required." };
  }

  const parsed = requirementSchema.safeParse({
    code: formData.get("code"),
    statement: formData.get("statement"),
    type: formData.get("type"),
    priority: formData.get("priority"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid requirement data.",
    };
  }

  const findingIds = formData
    .getAll("findings")
    .map((v) => Number(v))
    .filter((n) => Number.isInteger(n) && n > 0);

  try {
    const payload = await getPayloadClient();
    await payload.create({
      collection: "requirements",
      data: {
        code: parsed.data.code,
        statement: parsed.data.statement,
        type: parsed.data.type,
        priority: parsed.data.priority,
        status: parsed.data.status,
        findings: findingIds,
      },
      overrideAccess: true,
    });
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Failed to save requirement.",
    };
  }

  revalidatePath("/requirements");
  revalidatePath("/traceability");
  redirect("/requirements");
}

export async function updateRequirementAction(
  requirementId: number,
  _prevState: RequirementFormState,
  formData: FormData,
): Promise<RequirementFormState> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required." };
  }

  const parsed = requirementSchema.safeParse({
    code: formData.get("code"),
    statement: formData.get("statement"),
    type: formData.get("type"),
    priority: formData.get("priority"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid requirement data.",
    };
  }

  const findingIds = formData
    .getAll("findings")
    .map((v) => Number(v))
    .filter((n) => Number.isInteger(n) && n > 0);

  try {
    const payload = await getPayloadClient();
    await payload.update({
      collection: "requirements",
      id: requirementId,
      data: {
        code: parsed.data.code,
        statement: parsed.data.statement,
        type: parsed.data.type,
        priority: parsed.data.priority,
        status: parsed.data.status,
        findings: findingIds,
      },
      overrideAccess: true,
    });
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Failed to update requirement.",
    };
  }

  revalidatePath("/requirements");
  revalidatePath(`/requirements/${requirementId}`);
  revalidatePath("/traceability");
  redirect("/requirements");
}
