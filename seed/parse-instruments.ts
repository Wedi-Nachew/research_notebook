import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export interface ParsedGuideQuestion {
  order: number;
  text: string;
  probes: string;
}

export interface ParsedInterviewGuide {
  group: "A" | "B" | "C" | "D" | "E";
  title: string;
  goal: string;
  questions: ParsedGuideQuestion[];
}

export type ParsedQuestionType = "single" | "multi" | "scale" | "text";

export interface ParsedQuestionnaireQuestion {
  id: string;
  order: number;
  type: ParsedQuestionType;
  text: string;
  required: boolean;
  options: Array<{ label: string }>;
  scaleMinLabel?: string;
  scaleMaxLabel?: string;
}

export interface ParsedQuestionnaireSection {
  title: string;
  description?: string;
  questions: ParsedQuestionnaireQuestion[];
}

export interface ParsedQuestionnaire {
  title: string;
  slug: string;
  introText: string;
  status: "draft" | "open" | "closed";
  sections: ParsedQuestionnaireSection[];
}

export interface ParsedInstruments {
  interviewGuides: ParsedInterviewGuide[];
  questionnaire: ParsedQuestionnaire;
}

function splitOptions(raw: string): Array<{ label: string }> {
  return raw
    .split("/")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((label) => ({ label }));
}

function parseQuestionnaireLine(
  order: number,
  rawBody: string,
  sectionIsLikert: boolean,
): ParsedQuestionnaireQuestion {
  let body = rawBody.trim();
  let required = false;
  if (body.startsWith("(R)")) {
    required = true;
    body = body.slice(3).trim();
  }

  const id = `q-${String(order).padStart(2, "0")}`;

  // Q8 combines Yes/No with "If no, why not? (Select all)"
  if (body.includes("*Yes / No*") && body.includes("If no, why not?")) {
    const reasonsMatch = body.match(/\(Select all\)\s*\*([^*]+)\*/);
    const reasons = reasonsMatch ? splitOptions(reasonsMatch[1]) : [];
    return {
      id,
      order,
      type: "multi",
      text: "Did you report your last fault? (Select Yes, or select all reasons why you did not report it.)",
      required,
      options: [
        { label: "Yes (I reported it)" },
        ...reasons.map((opt) => ({ label: `No — ${opt.label}` })),
      ],
    };
  }

  // Q26 asks to rank features in text
  if (/^Rank these features/i.test(body)) {
    const italicMatch = body.match(/\*([^*]+)\*/);
    const featureList = italicMatch
      ? italicMatch[1]
          .split("/")
          .map((s) => s.trim())
          .join(", ")
      : "";
    const prompt = body.replace(/\*[^*]+\*/, "").trim();
    return {
      id,
      order,
      type: "text",
      text: featureList ? `${prompt} (${featureList})` : prompt,
      required,
      options: [],
    };
  }

  const italicMatches = [...body.matchAll(/\*([^*]+)\*/g)];
  if (italicMatches.length > 0) {
    const lastMatch = italicMatches[italicMatches.length - 1];
    const inside = lastMatch[1].trim();
    const cleanedText = body
      .replace(lastMatch[0], "")
      .replace(/\s{2,}/g, " ")
      .trim();

    // Scale pattern e.g. "1 (minor) – 5 (very serious)"
    const scaleMatch = inside.match(/^(1\s*\([^)]+\))\s*[–-]\s*(5\s*\([^)]+\))$/);
    if (scaleMatch) {
      return {
        id,
        order,
        type: "scale",
        text: cleanedText,
        required,
        options: [],
        scaleMinLabel: scaleMatch[1].trim(),
        scaleMaxLabel: scaleMatch[2].trim(),
      };
    }

    const isMulti = /\(Select all\)/i.test(body);
    return {
      id,
      order,
      type: isMulti ? "multi" : "single",
      text: cleanedText,
      required,
      options: splitOptions(inside),
    };
  }

  if (sectionIsLikert) {
    return {
      id,
      order,
      type: "scale",
      text: body,
      required,
      options: [],
      scaleMinLabel: "1 = Strongly disagree",
      scaleMaxLabel: "5 = Strongly agree",
    };
  }

  return {
    id,
    order,
    type: "text",
    text: body,
    required,
    options: [],
  };
}

export function parseInstrumentsMarkdown(markdown: string): ParsedInstruments {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");

  // 1. Extract consent script from Section 2
  const consentLines: string[] = [];
  let inConsent = false;
  for (const line of lines) {
    if (line.startsWith("**Consent script")) {
      inConsent = true;
      continue;
    }
    if (inConsent) {
      if (line.startsWith(">")) {
        consentLines.push(line.replace(/^>\s*/, "").trim());
      } else if (consentLines.length > 0 && line.trim() === "") {
        break;
      }
    }
  }
  const introText = consentLines.join(" ").trim();

  // 2. Extract Interview Guides A-E
  const interviewGuides: ParsedInterviewGuide[] = [];
  let currentGuide: ParsedInterviewGuide | null = null;

  for (const line of lines) {
    const guideHeader = line.match(
      /^###\s+3\.\d+\s+Interview\s+([A-E])\s+[–-]\s+(.+)$/,
    );
    if (guideHeader) {
      if (currentGuide) interviewGuides.push(currentGuide);
      currentGuide = {
        group: guideHeader[1] as "A" | "B" | "C" | "D" | "E",
        title: `Interview ${guideHeader[1]} — ${guideHeader[2].trim()}`,
        goal: "",
        questions: [],
      };
      continue;
    }

    if (line.startsWith("## 4. Student Questionnaire")) {
      if (currentGuide) {
        interviewGuides.push(currentGuide);
        currentGuide = null;
      }
      break;
    }

    if (!currentGuide) continue;

    const goalMatch = line.match(/^\*\*Goal:\*\*\s*(.+)$/);
    if (goalMatch) {
      currentGuide.goal = goalMatch[1].trim();
      continue;
    }

    const qMatch = line.match(/^(\d+)\.\s+(.+)$/);
    if (qMatch) {
      currentGuide.questions.push({
        order: Number(qMatch[1]),
        text: qMatch[2].trim(),
        probes: "",
      });
    }
  }

  // 3. Extract Student Questionnaire (Section 4)
  const sections: ParsedQuestionnaireSection[] = [];
  let inQuestionnaire = false;
  let currentSection: ParsedQuestionnaireSection | null = null;

  for (const line of lines) {
    if (line.startsWith("## 4. Student Questionnaire")) {
      inQuestionnaire = true;
      continue;
    }
    if (!inQuestionnaire) continue;

    if (
      line.startsWith("**Why section F matters") ||
      line.startsWith("### Optional short staff questionnaire") ||
      line.startsWith("## 5.")
    ) {
      if (currentSection) {
        sections.push(currentSection);
        currentSection = null;
      }
      break;
    }

    const sectionMatch = line.match(/^###\s+(Section\s+[A-G]\s+[–-]\s+.+)$/);
    if (sectionMatch) {
      if (currentSection) sections.push(currentSection);
      currentSection = {
        title: sectionMatch[1].trim(),
        questions: [],
      };
      continue;
    }

    if (!currentSection) continue;

    if (line.startsWith("Please rate your agreement")) {
      currentSection.description = line.trim();
      continue;
    }

    const qMatch = line.match(/^(\d+)\.\s+(.+)$/);
    if (qMatch) {
      const order = Number(qMatch[1]);
      const sectionIsLikert = Boolean(
        currentSection.description?.includes("(1–5)"),
      );
      currentSection.questions.push(
        parseQuestionnaireLine(order, qMatch[2], sectionIsLikert),
      );
    }
  }

  return {
    interviewGuides,
    questionnaire: {
      title: "MU FacilityCare — Student Questionnaire",
      slug: "student-survey",
      introText:
        introText ||
        "We are final-year Software Engineering students at Mekelle University working on a system for reporting and tracking facility faults. Responses are anonymous.",
      status: "open",
      sections,
    },
  };
}

const isEntrypoint =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isEntrypoint) {
  const mdPath = path.join(process.cwd(), "seed", "instruments.md");
  const jsonPath = path.join(process.cwd(), "seed", "instruments.json");
  const markdown = await readFile(mdPath, "utf8");
  const parsed = parseInstrumentsMarkdown(markdown);
  await writeFile(jsonPath, JSON.stringify(parsed, null, 2) + "\n", "utf8");
  const totalQuestions = parsed.questionnaire.sections.reduce(
    (sum, s) => sum + s.questions.length,
    0,
  );
  console.log(
    `Parsed ${parsed.interviewGuides.length} interview guides and ${parsed.questionnaire.sections.length} questionnaire sections (${totalQuestions} questions) -> seed/instruments.json`,
  );
}
