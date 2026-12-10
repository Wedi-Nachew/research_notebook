import type { CollectionConfig } from "payload";
import {
  validateQuestionnaireOptions,
  validateQuestionnaireSlug,
} from "../lib/questionnaire-schema";
import { isAdmin, isLoggedIn } from "./access";

export const Questionnaires: CollectionConfig = {
  slug: "questionnaires",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "slug", "status", "updatedAt"],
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
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      validate: (value: unknown) => validateQuestionnaireSlug(value),
      admin: {
        description: "URL path segment, e.g. student-survey (served at /q/student-survey).",
      },
    },
    {
      name: "introText",
      label: "Intro & Consent Text",
      type: "textarea",
      required: true,
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "draft",
      options: [
        { label: "Draft", value: "draft" },
        { label: "Open", value: "open" },
        { label: "Closed", value: "closed" },
      ],
    },
    {
      name: "sections",
      type: "array",
      required: true,
      minRows: 1,
      fields: [
        {
          name: "title",
          type: "text",
          required: true,
        },
        {
          name: "description",
          type: "textarea",
        },
        {
          name: "questions",
          type: "array",
          required: true,
          minRows: 1,
          fields: [
            {
              name: "type",
              type: "select",
              required: true,
              defaultValue: "single",
              options: [
                { label: "Single choice", value: "single" },
                { label: "Multiple choice", value: "multi" },
                { label: "Scale (1–5)", value: "scale" },
                { label: "Open text", value: "text" },
              ],
            },
            {
              name: "text",
              type: "textarea",
              required: true,
            },
            {
              name: "required",
              type: "checkbox",
              defaultValue: false,
            },
            {
              name: "options",
              type: "array",
              validate: (value, { siblingData }) =>
                validateQuestionnaireOptions(
                  value,
                  (siblingData as { type?: string } | undefined)?.type,
                ),
              fields: [
                {
                  name: "label",
                  type: "text",
                  required: true,
                },
              ],
            },
            {
              name: "scaleMinLabel",
              type: "text",
            },
            {
              name: "scaleMaxLabel",
              type: "text",
            },
          ],
        },
      ],
    },
  ],
};
