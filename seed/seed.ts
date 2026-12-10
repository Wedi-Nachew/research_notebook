import { readFile } from "node:fs/promises";
import path from "node:path";
import nextEnv from "@next/env";
import { getPayload } from "payload";
import type { ParsedInstruments, ParsedQuestionnaire } from "./parse-instruments";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

interface GuideTranslation {
  titleAm: string;
  goalAm: string;
  questions: Array<{ order: number; textAm: string }>;
}

type GuideTranslations = Record<string, GuideTranslation>;

const TIGRINYA_SAMPLE: ParsedQuestionnaire = {
  title: "MU FacilityCare — ናይ ተምሃሮ ናሙና ሕቶታት (Tigrinya Sample)",
  slug: "tigrinya-sample",
  introText:
    "እዚ መጽናዕቲ ብምስጢር ዝእከብ ኮይኑ ስምካ፡ መለለዪ ቁጽርኻ ወይ IP ኣድራሻኻ ኣይዕቀብን እዩ። ኣብ ዩኒቨርሲቲ መቐለ ዝርከቡ ጸገማት ጽገና ንምምሕያሽ ይሕግዝ።",
  status: "open",
  sections: [
    {
      title: "ክፍሊ ሀ – ብዛዕባኻን ዝርከቡ ጸገማትን",
      description: "ነዞም ናሙና ሕቶታት ብትግርኛ መልሱ።",
      questions: [
        {
          id: "ti-q-01",
          order: 1,
          type: "single",
          text: "ኣየናይ ካምፓስ ኢኻ/ኺ ትነብር/ሪ?",
          required: true,
          options: [
            { label: "እንዳየሱስ (Endayesus)" },
            { label: "ዓዲ ሓቂ (Adi Haki)" },
            { label: "ዓይደር (Ayder)" },
            { label: "ቃላሚኖ (Kalamino)" },
            { label: "ካልእ (Other)" },
          ],
        },
        {
          id: "ti-q-02",
          order: 2,
          type: "scale",
          text: "ኣብ መንበሪ ገዛኻ ወይ ክፍሊ ትምህርትኻ ጸገም ጽገና ምፍላጥ ክሳብ ክንደይ ቀሊል ነይሩ?",
          required: false,
          options: [],
          scaleMinLabel: "1 (ኣዝዩ ከቢድ)",
          scaleMaxLabel: "5 (ኣዝዩ ቀሊል)",
        },
        {
          id: "ti-q-03",
          order: 3,
          type: "text",
          text: "ኣብ ካምፓስካ ዝበለጸ ኣገልግሎት ጽገና ንምርካብ እንታይ እንተዝመሓየሽ ትመርጽ?",
          required: false,
          options: [],
        },
      ],
    },
  ],
};

async function upsertQuestionnaire(
  payload: Awaited<ReturnType<typeof getPayload>>,
  item: ParsedQuestionnaire,
) {
  const existing = await payload.find({
    collection: "questionnaires",
    where: { slug: { equals: item.slug } },
    limit: 1,
    overrideAccess: true,
  });

  const sectionsData = item.sections.map((section, sIdx) => ({
    id: `${item.slug}-sec-${sIdx + 1}`,
    title: section.title,
    description: section.description ?? "",
    questions: section.questions.map((q) => ({
      id: q.id,
      type: q.type,
      text: q.text,
      required: q.required,
      options: q.options.map((opt, oIdx) => ({
        id: `${q.id}-opt-${oIdx + 1}`,
        label: opt.label,
      })),
      scaleMinLabel: q.scaleMinLabel ?? "",
      scaleMaxLabel: q.scaleMaxLabel ?? "",
    })),
  }));

  if (existing.docs.length > 0) {
    const doc = existing.docs[0];
    await payload.update({
      collection: "questionnaires",
      id: doc.id,
      data: {
        title: item.title,
        slug: item.slug,
        introText: item.introText,
        sections: sectionsData,
      },
      overrideAccess: true,
    });
    return { action: "updated", slug: item.slug, id: doc.id };
  }

  const created = await payload.create({
    collection: "questionnaires",
    data: {
      title: item.title,
      slug: item.slug,
      introText: item.introText,
      status: item.status,
      sections: sectionsData,
    },
    overrideAccess: true,
  });

  return { action: "created", slug: item.slug, id: created.id };
}

async function seedAll() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required in environment.");
  }
  if (!process.env.PAYLOAD_SECRET) {
    throw new Error("PAYLOAD_SECRET is required in environment.");
  }

  const jsonPath = path.join(process.cwd(), "seed", "instruments.json");
  const raw = await readFile(jsonPath, "utf8");
  const parsed = JSON.parse(raw) as ParsedInstruments;

  const translationsPath = path.join(
    process.cwd(),
    "seed",
    "interview-translations.json",
  );
  const translationsRaw = await readFile(translationsPath, "utf8");
  const translations = JSON.parse(translationsRaw) as GuideTranslations;

  const { default: config } = await import("@payload-config");
  const payload = await getPayload({ config });

  for (const guide of parsed.interviewGuides) {
    const translation = translations[guide.group];
    const existing = await payload.find({
      collection: "interview-guides",
      where: { group: { equals: guide.group } },
      limit: 1,
      overrideAccess: true,
    });

    const questionsData = guide.questions.map((q) => ({
      id: `guide-${guide.group}-q-${q.order}`,
      order: q.order,
      text: q.text,
      textAm:
        translation?.questions.find((item) => item.order === q.order)?.textAm ??
        "",
      probes: q.probes,
    }));

    if (existing.docs.length > 0) {
      await payload.update({
        collection: "interview-guides",
        id: existing.docs[0].id,
        data: {
          title: guide.title,
          titleAm: translation?.titleAm ?? "",
          group: guide.group,
          goal: guide.goal,
          goalAm: translation?.goalAm ?? "",
          questions: questionsData,
        },
        overrideAccess: true,
      });
      console.log(`Updated interview guide ${guide.group}`);
    } else {
      await payload.create({
        collection: "interview-guides",
        data: {
          title: guide.title,
          titleAm: translation?.titleAm ?? "",
          group: guide.group,
          goal: guide.goal,
          goalAm: translation?.goalAm ?? "",
          questions: questionsData,
        },
        overrideAccess: true,
      });
      console.log(`Created interview guide ${guide.group}`);
    }
  }

  const mainRes = await upsertQuestionnaire(payload, parsed.questionnaire);
  console.log(
    `${mainRes.action} questionnaire "${mainRes.slug}" (id=${mainRes.id})`,
  );

  const tiRes = await upsertQuestionnaire(payload, TIGRINYA_SAMPLE);
  console.log(
    `${tiRes.action} questionnaire "${tiRes.slug}" (id=${tiRes.id})`,
  );

  process.exit(0);
}

seedAll().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
