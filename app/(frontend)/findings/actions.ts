"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser, getPayloadClient } from "@/lib/payload";

const findingSchema = z.object({
  code: z.string().trim().min(2, "Code is required (e.g. F-01).").max(30),
  title: z.string().trim().min(2, "Title is required.").max(200),
  description: z.string().trim().min(2, "Description is required.").max(5000),
  notes: z.string().trim().max(5000).optional().default(""),
});

export interface FindingFormState {
  error: string | null;
}

export async function createFindingAction(
  _prevState: FindingFormState,
  formData: FormData,
): Promise<FindingFormState> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required." };
  }

  const parsed = findingSchema.safeParse({
    code: formData.get("code"),
    title: formData.get("title"),
    description: formData.get("description"),
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid finding data." };
  }

  const interviewIds = formData
    .getAll("interviews")
    .map((v) => Number(v))
    .filter((n) => Number.isInteger(n) && n > 0);

  try {
    const payload = await getPayloadClient();
    await payload.create({
      collection: "findings",
      data: {
        code: parsed.data.code,
        title: parsed.data.title,
        description: parsed.data.description,
        notes: parsed.data.notes,
        interviews: interviewIds,
      },
      overrideAccess: true,
    });
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Failed to save finding.",
    };
  }

  revalidatePath("/findings");
  revalidatePath("/traceability");
  redirect("/findings");
}

export async function updateFindingAction(
  findingId: number,
  _prevState: FindingFormState,
  formData: FormData,
): Promise<FindingFormState> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required." };
  }

  const parsed = findingSchema.safeParse({
    code: formData.get("code"),
    title: formData.get("title"),
    description: formData.get("description"),
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid finding data." };
  }

  const interviewIds = formData
    .getAll("interviews")
    .map((v) => Number(v))
    .filter((n) => Number.isInteger(n) && n > 0);

  try {
    const payload = await getPayloadClient();
    await payload.update({
      collection: "findings",
      id: findingId,
      data: {
        code: parsed.data.code,
        title: parsed.data.title,
        description: parsed.data.description,
        notes: parsed.data.notes,
        interviews: interviewIds,
      },
      overrideAccess: true,
    });
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Failed to update finding.",
    };
  }

  revalidatePath("/findings");
  revalidatePath(`/findings/${findingId}`);
  revalidatePath("/traceability");
  redirect("/findings");
}
