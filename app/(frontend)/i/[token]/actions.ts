"use server";

import { redirect } from "next/navigation";
import {
  getSharedInterviewThanksPath,
  isValidShareToken,
  validateSharedInterviewSubmission,
} from "@/lib/interview-share";
import { getPayloadClient } from "@/lib/payload";

export interface SubmitSharedInterviewState {
  formError: string | null;
  fieldErrors: Record<string, string>;
}

export async function submitSharedInterviewAction(
  _prevState: SubmitSharedInterviewState,
  formData: FormData,
): Promise<SubmitSharedInterviewState> {
  const rawToken = formData.get("token");
  const token = typeof rawToken === "string" ? rawToken.trim() : "";
  if (!isValidShareToken(token)) {
    return {
      formError: "This interview link is not valid. Check the link and try again.",
      fieldErrors: {},
    };
  }

  const payload = await getPayloadClient();
  const found = await payload.find({
    collection: "interviews",
    where: { shareToken: { equals: token } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });

  const interview = found.docs[0];
  if (
    !interview ||
    interview.collectionMode !== "shared" ||
    interview.shareStatus === "closed"
  ) {
    return {
      formError: "This interview is no longer accepting responses.",
      fieldErrors: {},
    };
  }

  let guide;
  try {
    guide = await payload.findByID({
      collection: "interview-guides",
      id: Number(interview.guide),
      overrideAccess: true,
    });
  } catch {
    return {
      formError: "The questions for this interview could not be loaded.",
      fieldErrors: {},
    };
  }

  const questions = [...(guide.questions ?? [])]
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((q) => ({ order: q.order, text: q.text, textAm: q.textAm ?? "" }));

  const validation = validateSharedInterviewSubmission({ formData, questions });
  if (!validation.ok) {
    return {
      formError: validation.error,
      fieldErrors: validation.fieldErrors ?? {},
    };
  }

  const answersData = validation.answers.map((a) => ({
    questionText: a.questionText,
    questionTextAm: a.questionTextAm || undefined,
    notes: a.notes,
    keyQuote: "",
  }));

  try {
    await payload.update({
      collection: "interviews",
      id: interview.id,
      data: {
        status: "complete",
        submittedAt: new Date().toISOString(),
        responseLanguage: validation.language,
        answers: answersData,
        summary: "Answers collected remotely through the shared interview link.",
      },
      overrideAccess: true,
    });
  } catch (error) {
    console.error("Failed to store shared interview response:", error);
    return {
      formError:
        "We could not save your answers. Please check your connection and try again.",
      fieldErrors: {},
    };
  }

  redirect(getSharedInterviewThanksPath(token));
}
