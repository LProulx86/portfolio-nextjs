import "server-only";
import { and, eq } from "drizzle-orm";
import { PROFILE_TAG } from "@/server/content/tags";
import type { Db } from "@/server/db/open";
import { profile, profileTranslation } from "@/server/db/schema";
import { changeOf, type ImportReport } from "./report";
import { settleRecord, syncRow, syncTranslations } from "./rows";
import type { ProfileSource } from "./source-schemas";

const PROFILE_ID = 1;

/**
 * Writes the profile and its translations.
 * @param db The database to write.
 * @param source The profile from profile.yaml.
 * @returns What changed.
 */
export function writeProfile(db: Db, source: ProfileSource): ImportReport {
  const { translations, ...details } = source;
  const where = eq(profile.id, PROFILE_ID);
  const row = syncRow(db, profile, where, { id: PROFILE_ID, ...details });

  const changedParts = syncTranslations(
    db,
    profileTranslation,
    (locale) =>
      and(
        eq(profileTranslation.profileId, PROFILE_ID),
        eq(profileTranslation.locale, locale),
      )!,
    (locale) => {
      const translation = translations[locale];
      return translation && { profileId: PROFILE_ID, locale, ...translation };
    },
  );
  if (row === "updated") changedParts.unshift("details");

  const action = settleRecord(db, profile, where, row, changedParts);
  return {
    changes: [changeOf("profile", action, [PROFILE_TAG], changedParts)],
    notInSource: [],
  };
}
