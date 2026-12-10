import { describe, expect, it, vi } from "vitest";
import type { Payload } from "payload";
import { fetchAllQuestionnaireResponses } from "../lib/questionnaire-responses";

function makeDoc(id: number, submittedAt: string, answers: unknown) {
  return { id, submittedAt, answers };
}

describe("fetchAllQuestionnaireResponses", () => {
  it("walks every page instead of silently truncating at one limit", async () => {
    const find = vi.fn(
      async ({ page }: { page?: number }) => {
        if (page === 1) {
          return {
            docs: [makeDoc(1, "2026-12-01T10:00:00.000Z", { "q-01": "Ayder" })],
            hasNextPage: true,
          };
        }
        return {
          docs: [makeDoc(2, "2026-12-01T11:00:00.000Z", { "q-01": "Endayesus" })],
          hasNextPage: false,
        };
      },
    );

    const payload = { find } as unknown as Payload;
    const records = await fetchAllQuestionnaireResponses(
      payload,
      42,
      ["-submittedAt", "id"],
    );

    expect(find).toHaveBeenCalledTimes(2);
    expect(find.mock.calls[0][0]).toMatchObject({
      collection: "responses",
      page: 1,
      limit: 500,
      sort: ["-submittedAt", "id"],
      where: { questionnaire: { equals: 42 } },
    });
    expect(find.mock.calls[1][0]).toMatchObject({ page: 2 });
    expect(records).toEqual([
      {
        id: 1,
        submittedAt: "2026-12-01T10:00:00.000Z",
        answers: { "q-01": "Ayder" },
      },
      {
        id: 2,
        submittedAt: "2026-12-01T11:00:00.000Z",
        answers: { "q-01": "Endayesus" },
      },
    ]);
  });

  it("normalizes non-object answer payloads to an empty map", async () => {
    const payload = {
      find: async () => ({
        docs: [makeDoc(3, "2026-12-01T12:00:00.000Z", ["not", "a", "map"])],
        hasNextPage: false,
      }),
    } as unknown as Payload;

    const records = await fetchAllQuestionnaireResponses(
      payload,
      42,
      "submittedAt",
    );

    expect(records[0].answers).toEqual({});
  });

  it("stops defensively when a page claims more data but returns no docs", async () => {
    const find = vi.fn(async () => ({ docs: [], hasNextPage: true }));
    const payload = { find } as unknown as Payload;

    const records = await fetchAllQuestionnaireResponses(
      payload,
      42,
      "submittedAt",
    );

    expect(find).toHaveBeenCalledTimes(1);
    expect(records).toEqual([]);
  });
});
