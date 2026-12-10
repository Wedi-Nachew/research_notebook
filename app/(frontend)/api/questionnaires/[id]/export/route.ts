import { getCurrentUser, getPayloadClient } from "@/lib/payload";
import { buildResponsesCsv } from "@/lib/questionnaire-results";
import { fetchAllQuestionnaireResponses } from "@/lib/questionnaire-responses";
import type { SurveySectionDef } from "@/lib/questionnaire-validation";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Authentication required" }, { status: 401 });
  }
  if (user.role !== "admin") {
    return Response.json(
      { error: "Forbidden: only admins can export responses" },
      { status: 403 },
    );
  }

  const { id: rawId } = await context.params;
  const questionnaireId = Number(rawId);
  if (!Number.isInteger(questionnaireId) || questionnaireId <= 0) {
    return Response.json({ error: "Invalid questionnaire id" }, { status: 400 });
  }

  const payload = await getPayloadClient();
  let questionnaire;
  try {
    questionnaire = await payload.findByID({
      collection: "questionnaires",
      id: questionnaireId,
      overrideAccess: true,
    });
  } catch {
    return Response.json({ error: "Questionnaire not found" }, { status: 404 });
  }

  const storedResponses = await fetchAllQuestionnaireResponses(
    payload,
    questionnaire.id,
    ["submittedAt", "id"],
  );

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

  const csv = buildResponsesCsv(sections, storedResponses);
  const safeSlug = questionnaire.slug.replace(/[^a-zA-Z0-9_-]/g, "_");

  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${safeSlug}-responses.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
