import "server-only";
import { db } from "@/server/db/client";
import { createContentReader } from "./reader";

export const {
  getProfile,
  listCaseStudies,
  getCaseStudy,
  getSkills,
  getCv,
  getCvFile,
  getAssetFile,
} = createContentReader(db);

export type * from "./schemas";
export { localeSchema } from "./schemas";
