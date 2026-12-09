import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseInstrumentsMarkdown } from "../seed/parse-instruments";

describe("parseInstrumentsMarkdown", () => {
  it("parses all 5 interview guides A-E and the 33-question questionnaire", async () => {
    const mdPath = path.join(process.cwd(), "seed", "instruments.md");
    const markdown = await readFile(mdPath, "utf8");
    const parsed = parseInstrumentsMarkdown(markdown);

    expect(parsed.interviewGuides.map((g) => g.group)).toEqual([
      "A",
      "B",
      "C",
      "D",
      "E",
    ]);
    expect(parsed.interviewGuides[0].questions).toHaveLength(13);
    expect(parsed.interviewGuides[1].questions).toHaveLength(11);
    expect(parsed.interviewGuides[2].questions).toHaveLength(10);
    expect(parsed.interviewGuides[3].questions).toHaveLength(12);
    expect(parsed.interviewGuides[4].questions).toHaveLength(8);

    expect(parsed.questionnaire.sections).toHaveLength(7);
    const totalQuestions = parsed.questionnaire.sections.reduce(
      (sum, s) => sum + s.questions.length,
      0,
    );
    expect(totalQuestions).toBe(33);

    const allQuestions = parsed.questionnaire.sections.flatMap((s) => s.questions);
    const q1 = allQuestions.find((q) => q.id === "q-01");
    expect(q1?.required).toBe(true);
    expect(q1?.type).toBe("single");
    expect(q1?.options.map((o) => o.label)).toContain("Endayesus");

    const q5 = allQuestions.find((q) => q.id === "q-05");
    expect(q5?.type).toBe("multi");

    const q7 = allQuestions.find((q) => q.id === "q-07");
    expect(q7?.type).toBe("scale");

    const q32 = allQuestions.find((q) => q.id === "q-32");
    expect(q32?.type).toBe("text");
  });
});
