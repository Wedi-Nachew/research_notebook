import type { Payload } from "payload";
import type { StoredResponseRecord } from "./questionnaire-results";
import type { SurveyAnswersMap } from "./questionnaire-validation";

const RESPONSE_PAGE_SIZE = 500;

/**
 * Loads every response for a questionnaire.
 *
 * `payload.find` is paginated, so a single call with a large `limit` silently
 * misses data once the survey grows past that limit. Results and CSV export
 * must both use this helper to stay complete.
 */
export async function fetchAllQuestionnaireResponses(
  payload: Payload,
  questionnaireId: number | string,
  sort: string | string[],
): Promise<StoredResponseRecord[]> {
  const records: StoredResponseRecord[] = [];
  let page = 1;

  while (true) {
    const result = await payload.find({
      collection: "responses",
      where: { questionnaire: { equals: questionnaireId } },
      sort,
      depth: 0,
      limit: RESPONSE_PAGE_SIZE,
      page,
      overrideAccess: true,
    });

    for (const doc of result.docs) {
      records.push({
        id: doc.id,
        submittedAt: doc.submittedAt,
        answers:
          doc.answers &&
          typeof doc.answers === "object" &&
          !Array.isArray(doc.answers)
            ? (doc.answers as SurveyAnswersMap)
            : {},
      });
    }

    if (!result.hasNextPage || result.docs.length === 0) {
      break;
    }

    page += 1;
  }

  return records;
}
