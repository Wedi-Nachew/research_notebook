import type { CollectionConfig } from "payload";
import { isAdmin, isLoggedIn } from "./access";

export const Responses: CollectionConfig = {
  slug: "responses",
  admin: {
    useAsTitle: "id",
    defaultColumns: ["questionnaire", "submittedAt", "createdAt"],
    description:
      "Anonymous questionnaire submissions. No IP addresses, user agents, or personal identifiers are stored.",
  },
  access: {
    read: isLoggedIn,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isAdmin,
  },
  fields: [
    {
      name: "questionnaire",
      type: "relationship",
      relationTo: "questionnaires",
      required: true,
    },
    {
      name: "submittedAt",
      type: "date",
      required: true,
      admin: {
        date: {
          pickerAppearance: "dayAndTime",
        },
      },
    },
    {
      name: "answers",
      type: "json",
      required: true,
      admin: {
        description: "JSON map keyed by question ID.",
      },
    },
  ],
};
