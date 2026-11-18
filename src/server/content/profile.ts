import "server-only";
import { and, eq } from "drizzle-orm";
import type { Db } from "@/server/db/open";
import { profile, profileTranslation } from "@/server/db/schema";
import {
  PROFILE_TEXT_FIELDS,
  profileSchema,
  type Locale,
  type Profile,
} from "./schemas";
import { pickTranslation, splitByLocale } from "./translations";

const PROFILE_ID = 1;

/**
 * Reads the published translations of the profile.
 * @param db The database to read.
 * @returns The English and French translations that are published.
 */
function findPublishedTranslations(db: Db) {
  const rows = db
    .select()
    .from(profileTranslation)
    .where(
      and(
        eq(profileTranslation.profileId, PROFILE_ID),
        eq(profileTranslation.status, "published"),
      ),
    )
    .all();
  return splitByLocale(rows, (row) => row.profileId);
}

/**
 * Reads the profile in one language, falling back to English per field.
 * @param db The database to read.
 * @param locale The language of the page.
 * @returns The profile, or null until its English translation is published.
 */
export function getProfile(db: Db, locale: Locale): Profile | null {
  const me = db.select().from(profile).where(eq(profile.id, PROFILE_ID)).get();
  if (!me) return null;

  const translations = findPublishedTranslations(db);
  const english = translations.en.get(PROFILE_ID);
  if (!english) return null;

  const { values, fallbackFields } = pickTranslation(
    PROFILE_TEXT_FIELDS,
    locale,
    english,
    translations.fr.get(PROFILE_ID),
  );
  return profileSchema.parse({
    name: me.name,
    location: me.location,
    email: me.email,
    githubUrl: me.githubUrl,
    linkedinUrl: me.linkedinUrl,
    ...values,
    fallbackFields,
  });
}

/**
 * Tells whether the profile is published, which is when its English
 * translation is.
 * @param db The database to read.
 * @returns True when the profile is published.
 */
export function isProfilePublished(db: Db): boolean {
  return getProfile(db, "en") !== null;
}
