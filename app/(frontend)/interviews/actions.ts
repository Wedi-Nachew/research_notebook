"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createInterviewShareToken } from "@/lib/interview-share";
import { getCurrentUser, getPayloadClient } from "@/lib/payload";

const createInterviewSchema = z.object({
  participantCode: z
    .string()
    .trim()
    .min(2, "Participant code is required (e.g. P-A-01).")
    .max(40, "Participant code is too long."),
  guideId: z.coerce.number().int().positive("Please select an interview guide."),
  date: z.string().trim().min(1, "Date is required."),
  campus: z.string().trim().min(1, "Campus is required.").max(100),
  participantRole: z
    .string()
    .trim()
    .min(1, "Participant role is required.")
    .max(120),
  interviewers: z
    .string()
    .trim()
    .min(1, "Interviewers field is required.")
    .max(120),
  collectionMode: z.enum(["in-person", "shared"]).default("in-person"),
});

export interface CreateInterviewState {
  error: string | null;
}

export async function createInterviewAction(
  _prevState: CreateInterviewState,
  formData: FormData,
): Promise<CreateInterviewState> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "You must be signed in to create an interview." };
  }

  const parsed = createInterviewSchema.safeParse({
    participantCode: formData.get("participantCode"),
    guideId: formData.get("guideId"),
    date: formData.get("date"),
    campus: formData.get("campus"),
    participantRole: formData.get("participantRole"),
    interviewers: formData.get("interviewers"),
    collectionMode: formData.get("collectionMode") ?? "in-person",
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid interview details.",
    };
  }

  const payload = await getPayloadClient();

  const existing = await payload.find({
    collection: "interviews",
    where: { participantCode: { equals: parsed.data.participantCode } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  if (existing.docs.length > 0) {
    return {
      error: `Participant code "${parsed.data.participantCode}" is already in use. Open the existing interview or choose a different code.`,
    };
  }

  let guideQuestions: Array<{ text: string; textAm?: string }> = [];
  try {
    const guide = await payload.findByID({
      collection: "interview-guides",
      id: parsed.data.guideId,
      overrideAccess: true,
    });
    const rawQuestions = Array.isArray(guide.questions) ? guide.questions : [];
    guideQuestions = [...rawQuestions]
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((q) => ({ text: q.text, textAm: q.textAm ?? "" }));
  } catch {
    return { error: "Selected interview guide could not be loaded." };
  }

  let createdId: number | string;
  try {
    const isShared = parsed.data.collectionMode === "shared";
    const shareToken = isShared ? createInterviewShareToken() : null;
    const created = await payload.create({
      collection: "interviews",
      data: {
        participantCode: parsed.data.participantCode,
        guide: parsed.data.guideId,
        date: parsed.data.date,
        campus: parsed.data.campus,
        participantRole: parsed.data.participantRole,
        interviewers: parsed.data.interviewers,
        collectionMode: parsed.data.collectionMode,
        shareToken,
        shareStatus: isShared ? "open" : "closed",
        consentGiven: false,
        audioRecorded: false,
        status: "draft",
        answers: guideQuestions.map((q) => ({
          questionText: q.text,
          questionTextAm: q.textAm ?? "",
          notes: "",
          keyQuote: "",
        })),
        summary: "",
      },
      overrideAccess: true,
    });
    createdId = created.id;
  } catch (error) {
    console.error("Failed to create interview:", error);
    return {
      error: "Could not create the interview. Please check the details and try again.",
    };
  }

  revalidatePath("/interviews");
  redirect(`/interviews/${createdId}/session`);
}

const sessionAnswerSchema = z.object({
  id: z.string().optional(),
  questionText: z.string().min(1).max(2000),
  questionTextAm: z.string().max(2000).optional(),
  notes: z.string().max(10000),
  keyQuote: z.string().max(2000),
});

const saveSessionSchema = z.object({
  interviewId: z.number().int().positive(),
  consentGiven: z.boolean(),
  audioRecorded: z.boolean(),
  status: z.enum(["draft", "complete"]),
  shareStatus: z.enum(["open", "closed"]).optional(),
  summary: z.string().max(10000),
  answers: z.array(sessionAnswerSchema).max(50),
});

export interface SaveSessionInput {
  interviewId: number;
  consentGiven: boolean;
  audioRecorded: boolean;
  status: "draft" | "complete";
  shareStatus?: "open" | "closed";
  summary: string;
  answers: Array<{
    id?: string;
    questionText: string;
    questionTextAm?: string;
    notes: string;
    keyQuote: string;
  }>;
}

export async function saveInterviewSessionAction(
  input: SaveSessionInput,
): Promise<{ ok: boolean; savedAt?: string; error?: string }> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "Session expired. Please sign in again." };
  }

  const parsed = saveSessionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid interview data.",
    };
  }

  if (!parsed.data.consentGiven) {
    const hasNotes = parsed.data.answers.some(
      (a) => a.notes.trim().length > 0 || a.keyQuote.trim().length > 0,
    );
    if (hasNotes) {
      return {
        ok: false,
        error: "Participant consent must be confirmed before saving notes.",
      };
    }
  }

  try {
    const payload = await getPayloadClient();
    await payload.update({
      collection: "interviews",
      id: parsed.data.interviewId,
      data: {
        consentGiven: parsed.data.consentGiven,
        audioRecorded: parsed.data.audioRecorded,
        status: parsed.data.status,
        ...(parsed.data.shareStatus !== undefined
          ? { shareStatus: parsed.data.shareStatus }
          : {}),
        summary: parsed.data.summary,
        answers: parsed.data.answers.map((a) => ({
          ...(a.id ? { id: a.id } : {}),
          questionText: a.questionText,
          ...(a.questionTextAm !== undefined
            ? { questionTextAm: a.questionTextAm }
            : {}),
          notes: a.notes,
          keyQuote: a.keyQuote,
        })),
      },
      overrideAccess: true,
    });

    revalidatePath(`/interviews/${parsed.data.interviewId}/session`);
    revalidatePath("/interviews");
    return { ok: true, savedAt: new Date().toISOString() };
  } catch (error) {
    console.error("Failed to save interview session:", error);
    return {
      ok: false,
      error: "Could not save changes. Check your connection and try again.",
    };
  }
}
