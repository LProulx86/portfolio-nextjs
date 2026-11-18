import "server-only";
import { asc } from "drizzle-orm";
import type { Db } from "@/server/db/open";
import {
  skill,
  skillGroup,
  skillGroupTranslation,
  skillTranslation,
} from "@/server/db/schema";
import { isProfilePublished } from "./profile";
import {
  skillGroupSchema,
  skillSchema,
  type Locale,
  type Skill,
  type SkillGroup,
} from "./schemas";
import { pickTranslation, splitByLocale } from "./translations";

type SkillRow = typeof skill.$inferSelect;
type SkillLabels = ReturnType<typeof findSkillLabels>;

/**
 * Reads the labels of every skill.
 * @param db The database to read.
 * @returns The English and French labels, keyed by skill id.
 */
function findSkillLabels(db: Db) {
  const rows = db.select().from(skillTranslation).all();
  return splitByLocale(rows, (row) => row.skillId);
}

/**
 * Reads the names of every skill group.
 * @param db The database to read.
 * @returns The English and French names, keyed by group id.
 */
function findGroupNames(db: Db) {
  const rows = db.select().from(skillGroupTranslation).all();
  return splitByLocale(rows, (row) => row.skillGroupId);
}

/**
 * Translates the skills of one group. A skill with no English label is left
 * out, since it would have nothing to show.
 * @param skills The skills of the group, in order.
 * @param labels The labels of every skill.
 * @param locale The language of the page.
 * @returns The skills, with their labels.
 */
function toSkills(
  skills: SkillRow[],
  labels: SkillLabels,
  locale: Locale,
): Skill[] {
  return skills.flatMap((item) => {
    const english = labels.en.get(item.id);
    if (!english) return [];
    const { values, fallbackFields } = pickTranslation(
      ["label"],
      locale,
      english,
      labels.fr.get(item.id),
    );
    return [skillSchema.parse({ ...values, fallbackFields })];
  });
}

/**
 * Reads the skills in one language, in groups. Skills have no draft state:
 * they are shown once the profile is published.
 * @param db The database to read.
 * @param locale The language of the page.
 * @returns The groups and their skills in order, or an empty list while the
 * profile is not published. A group with no English name is left out.
 */
export function getSkills(db: Db, locale: Locale): SkillGroup[] {
  if (!isProfilePublished(db)) return [];

  const groups = db
    .select()
    .from(skillGroup)
    .orderBy(asc(skillGroup.position), asc(skillGroup.id))
    .all();
  const skills = db
    .select()
    .from(skill)
    .orderBy(asc(skill.position), asc(skill.id))
    .all();
  const names = findGroupNames(db);
  const labels = findSkillLabels(db);

  return groups.flatMap((group) => {
    const english = names.en.get(group.id);
    if (!english) return [];
    const { values, fallbackFields } = pickTranslation(
      ["name"],
      locale,
      english,
      names.fr.get(group.id),
    );
    const groupSkills = skills.filter((item) => item.skillGroupId === group.id);
    return [
      skillGroupSchema.parse({
        slug: group.slug,
        ...values,
        skills: toSkills(groupSkills, labels, locale),
        fallbackFields,
      }),
    ];
  });
}
