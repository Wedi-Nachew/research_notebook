import { describe, expect, it } from "vitest";
import {
  aggregateQuestionnaireResults,
  buildResponsesCsv,
  filterResponsesByAnswer,
  type StoredResponseRecord,
} from "../lib/questionnaire-results";
import type { SurveySectionDef } from "../lib/questionnaire-validation";

const SECTIONS: SurveySectionDef[] = [
  {
    id: "sec-a",
    title: "About",
    questions: [
      {
        id: "q-01",
        type: "single",
        text: "Which campus do you live on?",
        required: true,
        options: [{ label: "Endayesus" }, { label: "Ayder" }],
      },
      {
        id: "q-02",
        type: "multi",
        text: "Fault types experienced",
        required: false,
        options: [{ label: "Water" }, { label: "Power" }, { label: "Plumbing" }],
      },
      {
        id: "q-03",
        type: "scale",
        text: "Satisfaction",
        required: false,
        options: [],
        scaleMinLabel: "1 (low)",
        scaleMaxLabel: "5 (high)",
      },
      {
        id: "q-04",
        type: "text",
        text: "Biggest problem",
        required: false,
        options: [],
      },
    ],
  },
];

const RESPONSES: StoredResponseRecord[] = [
  {
    id: 1,
    submittedAt: "2026-12-01T10:00:00.000Z",
    answers: {
      "q-01": "Endayesus",
      "q-02": ["Water", "Power"],
      "q-03": 4,
      "q-04": "No water in Block 4",
    },
  },
  {
    id: 2,
    submittedAt: "2026-12-01T11:00:00.000Z",
    answers: {
      "q-01": "Endayesus",
      "q-02": ["Water"],
      "q-03": 2,
      "q-04": "ጸገም ማይ ኣሎ",
    },
  },
  {
    id: 3,
    submittedAt: "2026-12-01T12:00:00.000Z",
    answers: {
      "q-01": "Ayder",
      "q-02": ["Plumbing"],
      "q-03": 5,
    },
  },
];

describe("questionnaire-results aggregation", () => {
  it("aggregates counts, percentages, scale averages, and open text", () => {
    const result = aggregateQuestionnaireResults(SECTIONS, RESPONSES);

    expect(result.totalResponses).toBe(3);
    expect(result.filteredResponses).toBe(3);
    expect(result.campusQuestion?.id).toBe("q-01");

    const [q1, q2, q3, q4] = result.sections[0].questions;
    expect(q1.options).toEqual([
      { label: "Endayesus", count: 2, percentage: 67 },
      { label: "Ayder", count: 1, percentage: 33 },
    ]);

    expect(q2.options).toEqual([
      { label: "Water", count: 2, percentage: 67 },
      { label: "Power", count: 1, percentage: 33 },
      { label: "Plumbing", count: 1, percentage: 33 },
    ]);

    expect(q3.answeredCount).toBe(3);
    expect(q3.scaleAverage).toBe(3.67);
    expect(q3.scaleDistribution.find((b) => b.value === 5)?.count).toBe(1);

    expect(q4.answeredCount).toBe(2);
    expect(q4.textAnswers.map((t) => t.value)).toEqual([
      "No water in Block 4",
      "ጸገም ማይ ኣሎ",
    ]);
  });

  it("filters responses by campus question answer", () => {
    const filtered = filterResponsesByAnswer(RESPONSES, "q-01", "Endayesus");
    expect(filtered).toHaveLength(2);

    const agg = aggregateQuestionnaireResults(SECTIONS, RESPONSES, "Endayesus");
    expect(agg.totalResponses).toBe(3);
    expect(agg.filteredResponses).toBe(2);
    expect(agg.activeCampusFilter).toBe("Endayesus");
    expect(agg.sections[0].questions[2].scaleAverage).toBe(3);
  });

  it("handles empty response sets safely", () => {
    const agg = aggregateQuestionnaireResults(SECTIONS, []);
    expect(agg.totalResponses).toBe(0);
    expect(agg.sections[0].questions[0].options[0].percentage).toBe(0);
    expect(agg.sections[0].questions[2].scaleAverage).toBeNull();
  });

  it("builds UTF-8 BOM CSV with escaped quotes and multi-select values", () => {
    const csv = buildResponsesCsv(SECTIONS, [
      {
        id: 1,
        submittedAt: "2026-12-01T10:00:00.000Z",
        answers: {
          "q-01": "Endayesus",
          "q-02": ["Water", "Power"],
          "q-03": 4,
          "q-04": 'Broken "door", urgent',
        },
      },
    ]);

    expect(csv.startsWith("\uFEFFsubmittedAt,")).toBe(true);
    expect(csv).toContain("Water; Power");
    expect(csv).toContain('"Broken ""door"", urgent"');
  });
});
