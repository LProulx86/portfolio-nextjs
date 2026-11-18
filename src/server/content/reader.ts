import "server-only";
import type { Db } from "@/server/db/open";
import { getAssetFile } from "./assets";
import { getCaseStudy, listCaseStudies } from "./case-studies";
import { getCv, getCvFile } from "./documents";
import { getProfile } from "./profile";
import { getSkills } from "./skills";

/**
 * Binds the content data layer to a database. It returns published content
 * only, falls back to English one field at a time on French pages, and
 * checks every result with the zod schemas.
 * @param db The database to read.
 * @returns The functions the pages and route handlers call.
 */
export function createContentReader(db: Db) {
  return {
    getProfile: getProfile.bind(null, db),
    listCaseStudies: listCaseStudies.bind(null, db),
    getCaseStudy: getCaseStudy.bind(null, db),
    getSkills: getSkills.bind(null, db),
    getCv: getCv.bind(null, db),
    getCvFile: getCvFile.bind(null, db),
    getAssetFile: getAssetFile.bind(null, db),
  };
}

export type ContentReader = ReturnType<typeof createContentReader>;
