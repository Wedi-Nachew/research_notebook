import type { CollectionConfig } from "payload";
import { isAdmin, isLoggedIn } from "./access";

export const InterviewGuides: CollectionConfig = {
  slug: "interview-guides",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["group", "title", "updatedAt"],
  },
  access: {
    read: isLoggedIn,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isAdmin,
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
    },
    {
      name: "titleAm",
      label: "Title (Amharic)",
      type: "text",
      admin: {
        description:
          "Optional Amharic title shown when the interviewer or shared respondent selects Amharic.",
      },
    },
    {
      name: "group",
      type: "select",
      required: true,
      unique: true,
      options: [
        { label: "Group A — Facility / Maintenance Office Head", value: "A" },
        { label: "Group B — Campus or Category Coordinators", value: "B" },
        { label: "Group C — Technicians", value: "C" },
        { label: "Group D — Dormitory Proctors", value: "D" },
        { label: "Group E — ICT Directorate / Registrar", value: "E" },
      ],
    },
    {
      name: "goal",
      type: "textarea",
      required: true,
    },
    {
      name: "goalAm",
      label: "Goal (Amharic)",
      type: "textarea",
      admin: {
        description:
          "Optional Amharic goal shown when the interviewer or shared respondent selects Amharic.",
      },
    },
    {
      name: "questions",
      type: "array",
      required: true,
      minRows: 1,
      fields: [
        {
          name: "order",
          type: "number",
          required: true,
          min: 1,
        },
        {
          name: "text",
          type: "textarea",
          required: true,
        },
        {
          name: "textAm",
          label: "Question text (Amharic)",
          type: "textarea",
          admin: {
            description:
              "Optional Amharic translation. English is shown as a fallback when this is blank.",
          },
        },
        {
          name: "probes",
          type: "textarea",
        },
      ],
    },
  ],
};
