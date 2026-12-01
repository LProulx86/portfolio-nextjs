import "server-only";
import { and, asc, eq, inArray, notInArray } from "drizzle-orm";
import type { Locale } from "@/server/content/schemas";
import { SKILLS_TAG } from "@/server/content/tags";
import type { Db } from "@/server/db/open";
import {
  skill,
  skillGroup,
  skillGroupTranslation,
  skillTranslation,
} from "@/server/db/schema";
import { changeOf, type Change, type ImportReport } from "./report";
import { settleRecord, syncRow, syncTranslations } from "./rows";
import type { LabelSource, SkillGroupSource } from "./source-schemas";

/**
 * Reads the skills of a group as the source writes them.
 * @param db The database to read.
 * @param groupId The group.
 * @returns The labels of each skill, in order.
 */
function findStoredSkills(db: Db, groupId: number): LabelSource[] {
  const skills = db
    .select({ id: skill.id })
    .from(skill)
    .where(eq(skill.skillGroupId, groupId))
    .orderBy(asc(skill.position), asc(skill.id))
    .all();
  if (skills.length === 0) return [];

  const labels = db
    .select()
    .from(skillTranslation)
    .where(
      inArray(
        skillTranslation.skillId,
        skills.map((row) => row.id),
      ),
    )
    .all();
  return skills.map(({ id }) => ({
    en: findLabel(labels, id, "en") ?? "",
    fr: findLabel(labels, id, "fr"),
  }));
}

/**
 * Finds the label of a skill in one language.
 * @param labels The labels read from the database.
 * @param skillId The skill.
 * @param locale The language.
 * @returns The label, or undefined when there is none.
 */
function findLabel(
  labels: { skillId: number; locale: Locale; label: string }[],
  skillId: number,
  locale: Locale,
): string | undefined {
  return labels.find((row) => row.skillId === skillId && row.locale === locale)
    ?.label;
}

/**
 * Tells whether two skill lists are the same, in the same order.
 * @param stored The skills in the database.
 * @param wanted The skills from the source.
 * @returns True when they match.
 */
function isSameSkillList(
  stored: LabelSource[],
  wanted: LabelSource[],
): boolean {
  return (
    stored.length === wanted.length &&
    stored.every(
      (labels, index) =>
        labels.en === wanted[index].en && labels.fr === wanted[index].fr,
    )
  );
}

/**
 * Inserts one skill and its labels.
 * @param db The database to write.
 * @param groupId The group it belongs to.
 * @param labels Its labels.
 * @param position Its place in the group.
 */
function insertSkill(
  db: Db,
  groupId: number,
  labels: LabelSource,
  position: number,
): void {
  const { id } = db
    .insert(skill)
    .values({ skillGroupId: groupId, position })
    .returning({ id: skill.id })
    .get();
  db.insert(skillTranslation)
    .values({ skillId: id, locale: "en", label: labels.en })
    .run();
  if (labels.fr) {
    db.insert(skillTranslation)
      .values({ skillId: id, locale: "fr", label: labels.fr })
      .run();
  }
}

/**
 * Replaces the skills of a group when the source lists different ones.
 * Skills have no slug, so the list is compared and written as a whole.
 * @param db The database to write.
 * @param groupId The group.
 * @param wanted The skills from the source.
 * @returns True when the list was replaced.
 */
function syncSkillList(
  db: Db,
  groupId: number,
  wanted: LabelSource[],
): boolean {
  if (isSameSkillList(findStoredSkills(db, groupId), wanted)) return false;
  db.delete(skill).where(eq(skill.skillGroupId, groupId)).run();
  wanted.forEach((labels, position) =>
    insertSkill(db, groupId, labels, position),
  );
  return true;
}

/**
 * Writes one skill group, its names and its skills.
 * @param db The database to write.
 * @param group The group from skills.yaml.
 * @param position Its place in the file.
 * @returns What changed.
 */
function writeSkillGroup(
  db: Db,
  group: SkillGroupSource,
  position: number,
): Change {
  const where = eq(skillGroup.slug, group.slug);
  const row = syncRow(db, skillGroup, where, { slug: group.slug, position });
  const { id } = db
    .select({ id: skillGroup.id })
    .from(skillGroup)
    .where(where)
    .get()!;

  const changedParts = syncTranslations(
    db,
    skillGroupTranslation,
    (locale) =>
      and(
        eq(skillGroupTranslation.skillGroupId, id),
        eq(skillGroupTranslation.locale, locale),
      )!,
    (locale) => {
      const name = group.name[locale];
      return name === undefined
        ? undefined
        : { skillGroupId: id, locale, name };
    },
  );
  if (row === "updated") changedParts.unshift("position");
  if (syncSkillList(db, id, group.skills)) changedParts.push("skills");

  const action = settleRecord(db, skillGroup, where, row, changedParts);
  return changeOf(
    `skill group ${group.slug}`,
    action,
    [SKILLS_TAG],
    changedParts,
  );
}

/**
 * Writes every skill group of skills.yaml.
 * @param db The database to write.
 * @param groups The groups, in display order.
 * @returns What changed, and the groups the file no longer lists.
 */
export function writeSkillGroups(
  db: Db,
  groups: SkillGroupSource[],
): ImportReport {
  const changes = groups.map((group, position) =>
    writeSkillGroup(db, group, position),
  );
  const slugs = groups.map((group) => group.slug);
  const notInSource = db
    .select({ slug: skillGroup.slug })
    .from(skillGroup)
    .where(slugs.length > 0 ? notInArray(skillGroup.slug, slugs) : undefined)
    .all()
    .map(({ slug }) => `skill group ${slug}`);
  return { changes, notInSource };
}
