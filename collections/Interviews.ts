import type { CollectionConfig } from "payload";
import { isAdmin, isLoggedIn } from "./access";

export const Interviews: CollectionConfig = {
  slug: "interviews",
  admin: {
    useAsTitle: "participantCode",
    defaultColumns: [
      "participantCode",
      "guide",
      "campus",
      "status",
      "date",
      "updatedAt",
    ],
  },
  access: {
    read: isLoggedIn,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isAdmin,
  },
  fields: [
    {
      name: "participantCode",
      type: "text",
      required: true,
      unique: true,
      admin: {
        description:
          "Use an anonymized code such as P-A-01 or P-D-02. NEVER enter a real name.",
      },
    },
    {
      name: "guide",
      type: "relationship",
      relationTo: "interview-guides",
      required: true,
    },
    {
      name: "date",
      type: "date",
      required: true,
      admin: {
        date: {
          pickerAppearance: "dayOnly",
        },
      },
    },
    {
      name: "campus",
      type: "text",
      required: true,
    },
    {
      name: "participantRole",
      type: "text",
      required: true,
    },
    {
      name: "interviewers",
      type: "text",
      required: true,
      admin: {
        description: "Initials or names of the team interviewers.",
      },
    },
    {
      name: "consentGiven",
      type: "checkbox",
      defaultValue: false,
      required: true,
    },
    {
      name: "audioRecorded",
      type: "checkbox",
      defaultValue: false,
      required: true,
      admin: {
        description:
          "Record whether verbal permission was given. Do NOT upload or store audio files here.",
      },
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "draft",
      options: [
        { label: "Draft", value: "draft" },
        { label: "Complete", value: "complete" },
      ],
    },
    {
      name: "answers",
      type: "array",
      fields: [
        {
          name: "questionText",
          type: "textarea",
          required: true,
        },
        {
          name: "notes",
          type: "textarea",
        },
        {
          name: "keyQuote",
          type: "textarea",
        },
      ],
    },
    {
      name: "summary",
      type: "textarea",
    },
    {
      name: "themes",
      label: "Themes / Findings",
      type: "relationship",
      relationTo: "findings",
      hasMany: true,
    },
  ],
};
