import type { CollectionConfig } from "payload";
import { isAdmin, isLoggedIn } from "./access";

export const Findings: CollectionConfig = {
  slug: "findings",
  admin: {
    useAsTitle: "code",
    defaultColumns: ["code", "title", "updatedAt"],
  },
  access: {
    read: isLoggedIn,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isAdmin,
  },
  fields: [
    {
      name: "code",
      type: "text",
      required: true,
      unique: true,
      admin: {
        description: "Finding ID, e.g. F-01, F-02.",
      },
    },
    {
      name: "title",
      type: "text",
      required: true,
    },
    {
      name: "description",
      type: "textarea",
      required: true,
    },
    {
      name: "interviews",
      type: "relationship",
      relationTo: "interviews",
      hasMany: true,
    },
    {
      name: "notes",
      type: "textarea",
    },
  ],
};
