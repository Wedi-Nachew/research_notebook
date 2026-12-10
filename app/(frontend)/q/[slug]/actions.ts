"use server";

import { redirect } from "next/navigation";
import { getPayloadClient } from "@/lib/payload";
import {
  validatePublicSubmission,
  type SurveySectionDef,
} from "@/lib/questionnaire-validation";

export interface SubmitQuestionnaireState {
  formError: string | null;
  fieldErrors: Record<string, string>;
}

export async function submitQuestionnaireAction(
  _prevState: SubmitQuestionnaireState,
  formData: FormData,
): Promise<SubmitQuestionnaireState> {
  const rawSlug = formData.get("slug");
  const slug = typeof rawSlug === "string" ? rawSlug.trim() : "";
  if (!slug) {
    return { formError: "Missing questionnaire identifier.", fieldErrors: {} };
  }

  const payload = await getPayloadClient();
  const found = await payload.find({
    collection: "questionnaires",
    where: { slug: { equals: slug } },
    limit: 1,
    overrideAccess: true,
  });

  const questionnaire = found.docs[0];
  if (!questionnaire || questionnaire.status === "draft") {
    return { formError: "Questionnaire not found.", fieldErrors: {} };
  }

  if (questionnaire.status !== "open") {
    return {
      formError: "This questionnaire is closed and no longer accepting responses.",
      fieldErrors: {},
    };
  }

  const sections: SurveySectionDef[] = (questionnaire.sections ?? []).map(
    (section, sIdx) => ({
      id: section.id || `sec-${sIdx}`,
      title: section.title,
      description: section.description ?? null,
      questions: (section.questions ?? []).map((q, qIdx) => ({
        id: q.id || `q-${sIdx}-${qIdx}`,
        type: q.type,
        text: q.text,
        required: Boolean(q.required),
        options: (q.options ?? []).map((o) => ({ label: o.label })),
        scaleMinLabel: q.scaleMinLabel ?? null,
        scaleMaxLabel: q.scaleMaxLabel ?? null,
      })),
    }),
  );

  const secret = process.env.PAYLOAD_SECRET || "";
  const validation = validatePublicSubmission({
    formData,
    sections,
    secret,
  });

  if (!validation.ok || !validation.answers || !validation.submissionNonce) {
    return {
      formError: validation.formError ?? "Please check your answers.",
      fieldErrors: validation.fieldErrors ?? {},
    };
  }

  // Explicitly store ONLY the questionnaire relation, timestamp, answers JSON,
  // and the one-time nonce. Never store IP address, user agent, or any personal
  // identifier. The unique nonce makes a replayed form token fail at the
  // database boundary, even if two requests arrive at the same time.
  try {
    await payload.create({
      collection: "responses",
      data: {
        questionnaire: questionnaire.id,
        submittedAt: new Date().toISOString(),
        answers: validation.answers,
        submissionNonce: validation.submissionNonce,
      },
      overrideAccess: true,
    });
  } catch (error) {
    console.error("Failed to store questionnaire response:", error);

    let alreadySubmitted = false;
    try {
      const existing = await payload.find({
        collection: "responses",
        where: { submissionNonce: { equals: validation.submissionNonce } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      });
      alreadySubmitted = existing.docs.length > 0;
    } catch (lookupError) {
      console.error("Failed to check submission nonce:", lookupError);
    }

    return {
      formError: alreadySubmitted
        ? "This response was already submitted. Reload the page to start a new response."
        : "We could not save your response. Please check your connection and submit again.",
      fieldErrors: {},
    };
  }

  redirect(`/q/${encodeURIComponent(slug)}/thanks`);
}
