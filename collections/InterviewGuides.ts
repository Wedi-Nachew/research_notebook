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
          name: "probes",
          type: "textarea",
        },
      ],
    },
  ],
};
