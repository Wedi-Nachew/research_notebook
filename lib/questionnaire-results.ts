import type {
  SurveyAnswersMap,
  SurveyQuestionDef,
  SurveySectionDef,
} from "./questionnaire-validation";

export interface StoredResponseRecord {
  id: number | string;
  submittedAt: string;
  answers: SurveyAnswersMap;
}

export interface OptionAggregate {
  label: string;
  count: number;
  percentage: number;
}

export interface ScaleBucket {
  value: number;
  count: number;
  percentage: number;
}

export interface QuestionAggregate {
  id: string;
  number: number;
  type: SurveyQuestionDef["type"];
  text: string;
  answeredCount: number;
  options: OptionAggregate[];
  scaleAverage: number | null;
  scaleDistribution: ScaleBucket[];
  scaleMinLabel?: string | null;
  scaleMaxLabel?: string | null;
  textAnswers: Array<{ submittedAt: string; value: string }>;
}

export interface SectionAggregate {
  id: string;
  title: string;
  questions: QuestionAggregate[];
}

export interface CampusQuestionInfo {
  id: string;
  text: string;
  options: string[];
}

export interface AggregatedResults {
  totalResponses: number;
  filteredResponses: number;
  campusQuestion: CampusQuestionInfo | null;
  activeCampusFilter: string | null;
  sections: SectionAggregate[];
}

export function findCampusQuestion(
  sections: SurveySectionDef[],
): CampusQuestionInfo | null {
  const allQuestions = sections.flatMap((s) => s.questions);
  const campusMatch =
    allQuestions.find(
      (q) =>
        q.type === "single" &&
        (q.text.toLowerCase().includes("campus") || q.text.includes("ካምፓስ")),
    ) ?? allQuestions.find((q) => q.type === "single");

  if (!campusMatch || campusMatch.options.length === 0) {
    return null;
  }

  return {
    id: campusMatch.id,
    text: campusMatch.text,
    options: campusMatch.options.map((o) => o.label),
  };
}

export function filterResponsesByAnswer(
  responses: StoredResponseRecord[],
  questionId: string,
  answerValue: string | null | undefined,
): StoredResponseRecord[] {
  const target = answerValue?.trim();
  if (!target || target === "__all__") {
    return responses;
  }

  return responses.filter((resp) => {
    const val = resp.answers?.[questionId];
    if (typeof val === "string") {
      return val === target;
    }
    if (Array.isArray(val)) {
      return val.includes(target);
    }
    return false;
  });
}

export function aggregateQuestionnaireResults(
  sections: SurveySectionDef[],
  responses: StoredResponseRecord[],
  campusFilter?: string | null,
): AggregatedResults {
  const campusQuestion = findCampusQuestion(sections);
  const cleanFilter =
    campusFilter && campusFilter.trim() && campusFilter.trim() !== "__all__"
      ? campusFilter.trim()
      : null;

  const filtered =
    campusQuestion && cleanFilter
      ? filterResponsesByAnswer(responses, campusQuestion.id, cleanFilter)
      : responses;

  let questionNumber = 0;

  const aggregatedSections: SectionAggregate[] = sections.map((section) => ({
    id: section.id,
    title: section.title,
    questions: section.questions.map((q) => {
      questionNumber += 1;

      if (q.type === "single" || q.type === "multi") {
        const counts = new Map<string, number>();
        for (const opt of q.options) {
          counts.set(opt.label, 0);
        }

        let answeredCount = 0;
        for (const resp of filtered) {
          const val = resp.answers?.[q.id];
          if (q.type === "single" && typeof val === "string" && val.trim()) {
            answeredCount += 1;
            counts.set(val, (counts.get(val) ?? 0) + 1);
          } else if (
            q.type === "multi" &&
            Array.isArray(val) &&
            val.length > 0
          ) {
            answeredCount += 1;
            for (const item of new Set(val)) {
              if (typeof item === "string" && item.trim()) {
                counts.set(item, (counts.get(item) ?? 0) + 1);
              }
            }
          }
        }

        const options: OptionAggregate[] = [...counts.entries()].map(
          ([label, count]) => ({
            label,
            count,
            percentage:
              answeredCount > 0 ? Math.round((count / answeredCount) * 100) : 0,
          }),
        );

        return {
          id: q.id,
          number: questionNumber,
          type: q.type,
          text: q.text,
          answeredCount,
          options,
          scaleAverage: null,
          scaleDistribution: [],
          textAnswers: [],
        };
      }

      if (q.type === "scale") {
        const bucketCounts = new Map<number, number>([
          [1, 0],
          [2, 0],
          [3, 0],
          [4, 0],
          [5, 0],
        ]);
        let sum = 0;
        let answeredCount = 0;

        for (const resp of filtered) {
          const raw = resp.answers?.[q.id];
          const num = typeof raw === "number" ? raw : Number(raw);
          if (Number.isInteger(num) && num >= 1 && num <= 5) {
            answeredCount += 1;
            sum += num;
            bucketCounts.set(num, (bucketCounts.get(num) ?? 0) + 1);
          }
        }

        const scaleDistribution: ScaleBucket[] = [1, 2, 3, 4, 5].map(
          (value) => {
            const count = bucketCounts.get(value) ?? 0;
            return {
              value,
              count,
              percentage:
                answeredCount > 0
                  ? Math.round((count / answeredCount) * 100)
                  : 0,
            };
          },
        );

        return {
          id: q.id,
          number: questionNumber,
          type: q.type,
          text: q.text,
          answeredCount,
          options: [],
          scaleAverage:
            answeredCount > 0
              ? Math.round((sum / answeredCount) * 100) / 100
              : null,
          scaleDistribution,
          scaleMinLabel: q.scaleMinLabel,
          scaleMaxLabel: q.scaleMaxLabel,
          textAnswers: [],
        };
      }

      // Open text
      const textAnswers: Array<{ submittedAt: string; value: string }> = [];
      for (const resp of filtered) {
        const raw = resp.answers?.[q.id];
        if (typeof raw === "string" && raw.trim().length > 0) {
          textAnswers.push({
            submittedAt: resp.submittedAt,
            value: raw.trim(),
          });
        }
      }

      return {
        id: q.id,
        number: questionNumber,
        type: q.type,
        text: q.text,
        answeredCount: textAnswers.length,
        options: [],
        scaleAverage: null,
        scaleDistribution: [],
        textAnswers,
      };
    }),
  }));

  return {
    totalResponses: responses.length,
    filteredResponses: filtered.length,
    campusQuestion,
    activeCampusFilter: cleanFilter,
    sections: aggregatedSections,
  };
}

function escapeCsvCell(raw: string): string {
  const safe = /^[=+@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildResponsesCsv(
  sections: SurveySectionDef[],
  responses: StoredResponseRecord[],
): string {
  const flatQuestions = sections.flatMap((s) => s.questions);
  const headers = [
    "submittedAt",
    ...flatQuestions.map((q, idx) => `Q${idx + 1}: ${q.text}`),
  ];

  const rows: string[] = [headers.map(escapeCsvCell).join(",")];

  for (const resp of responses) {
    const cells: string[] = [resp.submittedAt];
    for (const q of flatQuestions) {
      const val = resp.answers?.[q.id];
      if (Array.isArray(val)) {
        cells.push(val.join("; "));
      } else if (typeof val === "number") {
        cells.push(String(val));
      } else if (typeof val === "string") {
        cells.push(val);
      } else {
        cells.push("");
      }
    }
    rows.push(cells.map(escapeCsvCell).join(","));
  }

  // UTF-8 BOM ensures Excel opens Ge'ez (Tigrinya/Amharic) text properly
  return `\uFEFF${rows.join("\r\n")}\r\n`;
}
