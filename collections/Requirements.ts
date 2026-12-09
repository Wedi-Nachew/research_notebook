import type { CollectionConfig } from "payload";
import { isAdmin, isLoggedIn } from "./access";

export const Requirements: CollectionConfig = {
  slug: "requirements",
  admin: {
    useAsTitle: "code",
    defaultColumns: ["code", "type", "priority", "status", "updatedAt"],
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
        description: "Requirement ID, e.g. FR-01 or NFR-01.",
      },
    },
    {
      name: "statement",
      type: "textarea",
      required: true,
    },
    {
      name: "type",
      type: "select",
      required: true,
      defaultValue: "functional",
      options: [
        { label: "Functional", value: "functional" },
        { label: "Non-Functional", value: "non-functional" },
      ],
    },
    {
      name: "priority",
      type: "select",
      required: true,
      defaultValue: "must",
      options: [
        { label: "Must have", value: "must" },
        { label: "Should have", value: "should" },
        { label: "Could have", value: "could" },
        { label: "Won't have (this release)", value: "wont" },
      ],
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "draft",
      options: [
        { label: "Draft", value: "draft" },
        { label: "Proposed", value: "proposed" },
        { label: "Approved", value: "approved" },
        { label: "Deferred", value: "deferred" },
      ],
    },
    {
      name: "findings",
      type: "relationship",
      relationTo: "findings",
      hasMany: true,
    },
  ],
};
