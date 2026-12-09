import path from "node:path";
import { fileURLToPath } from "node:url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { buildConfig } from "payload";
import { Findings } from "./collections/Findings";
import { InterviewGuides } from "./collections/InterviewGuides";
import { Interviews } from "./collections/Interviews";
import { Questionnaires } from "./collections/Questionnaires";
import { Requirements } from "./collections/Requirements";
import { Responses } from "./collections/Responses";
import { Users } from "./collections/Users";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const connectionString =
  process.env.DATABASE_URL_UNPOOLED &&
  process.argv.some((arg) => arg.includes("migrate"))
    ? process.env.DATABASE_URL_UNPOOLED
    : process.env.DATABASE_URL || "";

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [
    Users,
    InterviewGuides,
    Interviews,
    Findings,
    Requirements,
    Questionnaires,
    Responses,
  ],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  db: postgresAdapter({
    pool: {
      connectionString,
      max: 5,
    },
  }),
});
