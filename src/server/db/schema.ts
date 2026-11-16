// The Drizzle schema, following docs/content-model.md. If the two disagree,
// both are updated in the same pull request.
//
// Rules that fit on one row are CHECK constraints here. Rules that span two
// tables (English published before the item, diagrams only on anonymized case
// studies) are triggers, in the hand-written migration drizzle/0001_*.sql.
import { type SQL, sql } from "drizzle-orm";
import {
  type AnySQLiteColumn,
  blob,
  check,
  integer,
  primaryKey,
  sqliteTable,
  text,
  unique,
} from "drizzle-orm/sqlite-core";

export const LOCALES = ["en", "fr"] as const;
export const STATUSES = ["draft", "published"] as const;
export const DISCLOSURES = ["named", "anonymized"] as const;
export const ASSET_KINDS = ["diagram", "screenshot"] as const;
export const ASSET_MIME_TYPES = [
  "image/svg+xml",
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;
export const DOCUMENT_KINDS = ["cv"] as const;

export const MAX_ASSET_BYTES = 1024 * 1024;
export const MAX_ASSET_SIDE = 4000;
export const MAX_DOCUMENT_BYTES = 4 * 1024 * 1024;

// SQL helpers for the CHECK constraints.

function oneOf(column: AnySQLiteColumn, values: readonly string[]): SQL {
  const list = sql.join(
    values.map((value) => sql.raw(`'${value}'`)),
    sql`, `,
  );
  return sql`${column} in (${list})`;
}

// A required text: present and not only spaces. Comparing a NULL gives NULL,
// which a CHECK accepts, so NULL is ruled out explicitly.
function filled(column: AnySQLiteColumn): SQL {
  return sql`(${column} is not null and trim(${column}) <> '')`;
}

function allFilled(columns: AnySQLiteColumn[]): SQL {
  return sql.join(columns.map(filled), sql` and `);
}

// Lowercase letters, digits and hyphens, with no hyphen at either end.
function isSlug(column: AnySQLiteColumn): SQL {
  return sql`(${column} <> '' and ${column} not glob '*[^a-z0-9-]*' and ${column} not glob '-*' and ${column} not glob '*-')`;
}

// YYYY-MM, with a month from 01 to 12.
function isYearMonth(column: AnySQLiteColumn): SQL {
  return sql`(${column} glob '[0-9][0-9][0-9][0-9]-[0-9][0-9]' and substr(${column}, 6, 2) between '01' and '12')`;
}

function isSha256(column: AnySQLiteColumn): SQL {
  return sql`(length(${column}) = 64 and ${column} not glob '*[^0-9a-f]*')`;
}

// Columns shared by every table.

const locale = () => text("locale", { enum: LOCALES }).notNull();
const status = () =>
  text("status", { enum: STATUSES }).notNull().default("draft");
const position = () => integer("position").notNull().default(0);

// created_at, updated_at and version, on every main record. Dates are stored
// as Unix time in seconds, UTC, and read back as Date objects.
const tracking = {
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`)
    .$onUpdate(() => new Date()),
  version: integer("version").notNull().default(1),
};

// Profile

export const profile = sqliteTable(
  "profile",
  {
    id: integer("id").primaryKey(),
    name: text("name").notNull(),
    location: text("location").notNull(),
    email: text("email").notNull(),
    githubUrl: text("github_url").notNull(),
    linkedinUrl: text("linkedin_url").notNull(),
    ...tracking,
  },
  (t) => [check("profile_single_row", sql`${t.id} = 1`)],
);

export const profileTranslation = sqliteTable(
  "profile_translation",
  {
    profileId: integer("profile_id")
      .notNull()
      .references(() => profile.id, { onDelete: "cascade" }),
    locale: locale(),
    status: status(),
    headline: text("headline"),
    intro: text("intro"),
    about: text("about"),
    metaDescription: text("meta_description"),
  },
  (t) => [
    primaryKey({ columns: [t.profileId, t.locale] }),
    check("profile_translation_locale", oneOf(t.locale, LOCALES)),
    check("profile_translation_status", oneOf(t.status, STATUSES)),
    check(
      "profile_translation_meta_description_length",
      sql`${t.metaDescription} is null or length(${t.metaDescription}) <= 160`,
    ),
    check(
      "profile_translation_required_to_publish",
      sql`${t.status} = 'draft'
        or (${t.locale} = 'en' and ${allFilled([t.headline, t.intro, t.about, t.metaDescription])})
        or (${t.locale} = 'fr' and ${filled(t.headline)})`,
    ),
  ],
);

// Case study

export const caseStudy = sqliteTable(
  "case_study",
  {
    id: integer("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    status: status(),
    // Required, with no default, so the choice is always explicit.
    disclosure: text("disclosure", { enum: DISCLOSURES }).notNull(),
    periodStart: text("period_start").notNull(),
    periodEnd: text("period_end"),
    teamMin: integer("team_min").notNull(),
    teamMax: integer("team_max").notNull(),
    position: position(),
    ...tracking,
  },
  (t) => [
    check("case_study_slug", isSlug(t.slug)),
    check("case_study_status", oneOf(t.status, STATUSES)),
    check("case_study_disclosure", oneOf(t.disclosure, DISCLOSURES)),
    check("case_study_period_start", isYearMonth(t.periodStart)),
    check(
      "case_study_period_end",
      sql`${t.periodEnd} is null or (${isYearMonth(t.periodEnd)} and ${t.periodEnd} >= ${t.periodStart})`,
    ),
    check(
      "case_study_team",
      sql`${t.teamMin} >= 1 and ${t.teamMax} >= ${t.teamMin}`,
    ),
  ],
);

export const caseStudyTranslation = sqliteTable(
  "case_study_translation",
  {
    caseStudyId: integer("case_study_id")
      .notNull()
      .references(() => caseStudy.id, { onDelete: "cascade" }),
    locale: locale(),
    status: status(),
    title: text("title"),
    summary: text("summary"),
    role: text("role"),
    problem: text("problem"),
    myRole: text("my_role"),
    choices: text("choices"),
    result: text("result"),
    metaDescription: text("meta_description"),
  },
  (t) => [
    primaryKey({ columns: [t.caseStudyId, t.locale] }),
    check("case_study_translation_locale", oneOf(t.locale, LOCALES)),
    check("case_study_translation_status", oneOf(t.status, STATUSES)),
    check(
      "case_study_translation_summary_length",
      sql`${t.summary} is null or length(${t.summary}) <= 200`,
    ),
    check(
      "case_study_translation_required_to_publish",
      sql`${t.status} = 'draft'
        or (${t.locale} = 'en' and ${allFilled([t.title, t.summary, t.role, t.problem, t.myRole, t.choices, t.result])})
        or (${t.locale} = 'fr' and ${allFilled([t.title, t.summary])})`,
    ),
  ],
);

export const caseStudyTag = sqliteTable(
  "case_study_tag",
  {
    id: integer("id").primaryKey(),
    caseStudyId: integer("case_study_id")
      .notNull()
      .references(() => caseStudy.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    position: position(),
  },
  (t) => [check("case_study_tag_label", filled(t.label))],
);

// Skills. They have no draft state: they are published with the profile.

export const skillGroup = sqliteTable(
  "skill_group",
  {
    id: integer("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    position: position(),
    ...tracking,
  },
  (t) => [check("skill_group_slug", isSlug(t.slug))],
);

export const skillGroupTranslation = sqliteTable(
  "skill_group_translation",
  {
    skillGroupId: integer("skill_group_id")
      .notNull()
      .references(() => skillGroup.id, { onDelete: "cascade" }),
    locale: locale(),
    name: text("name").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.skillGroupId, t.locale] }),
    check("skill_group_translation_locale", oneOf(t.locale, LOCALES)),
    check("skill_group_translation_name", filled(t.name)),
  ],
);

export const skill = sqliteTable("skill", {
  id: integer("id").primaryKey(),
  skillGroupId: integer("skill_group_id")
    .notNull()
    .references(() => skillGroup.id, { onDelete: "cascade" }),
  position: position(),
  ...tracking,
});

export const skillTranslation = sqliteTable(
  "skill_translation",
  {
    skillId: integer("skill_id")
      .notNull()
      .references(() => skill.id, { onDelete: "cascade" }),
    locale: locale(),
    label: text("label").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.skillId, t.locale] }),
    check("skill_translation_locale", oneOf(t.locale, LOCALES)),
    check("skill_translation_label", filled(t.label)),
  ],
);

// Asset: an image in a case study, stored in the database (decision 0003).

export const asset = sqliteTable(
  "asset",
  {
    id: integer("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    caseStudyId: integer("case_study_id")
      .notNull()
      .references(() => caseStudy.id, { onDelete: "cascade" }),
    kind: text("kind", { enum: ASSET_KINDS }).notNull(),
    mimeType: text("mime_type", { enum: ASSET_MIME_TYPES }).notNull(),
    data: blob("data", { mode: "buffer" }).notNull(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    byteSize: integer("byte_size").notNull(),
    sha256: text("sha256").notNull(),
    ...tracking,
  },
  (t) => [
    check("asset_slug", isSlug(t.slug)),
    check("asset_kind", oneOf(t.kind, ASSET_KINDS)),
    check("asset_mime_type", oneOf(t.mimeType, ASSET_MIME_TYPES)),
    check(
      "asset_dimensions",
      sql`${t.width} between 1 and ${sql.raw(String(MAX_ASSET_SIDE))} and ${t.height} between 1 and ${sql.raw(String(MAX_ASSET_SIDE))}`,
    ),
    check(
      "asset_byte_size",
      sql`${t.byteSize} = length(${t.data}) and ${t.byteSize} between 1 and ${sql.raw(String(MAX_ASSET_BYTES))}`,
    ),
    check("asset_sha256", isSha256(t.sha256)),
  ],
);

export const assetTranslation = sqliteTable(
  "asset_translation",
  {
    assetId: integer("asset_id")
      .notNull()
      .references(() => asset.id, { onDelete: "cascade" }),
    locale: locale(),
    alt: text("alt").notNull(),
    caption: text("caption"),
  },
  (t) => [
    primaryKey({ columns: [t.assetId, t.locale] }),
    check("asset_translation_locale", oneOf(t.locale, LOCALES)),
    check("asset_translation_alt", filled(t.alt)),
  ],
);

// Document: the CV, one PDF per language. No translation table.

export const document = sqliteTable(
  "document",
  {
    id: integer("id").primaryKey(),
    kind: text("kind", { enum: DOCUMENT_KINDS }).notNull(),
    locale: locale(),
    status: status(),
    filename: text("filename").notNull(),
    data: blob("data", { mode: "buffer" }).notNull(),
    byteSize: integer("byte_size").notNull(),
    sha256: text("sha256").notNull(),
    ...tracking,
  },
  (t) => [
    unique("document_kind_locale").on(t.kind, t.locale),
    check("document_kind", oneOf(t.kind, DOCUMENT_KINDS)),
    check("document_locale", oneOf(t.locale, LOCALES)),
    check("document_status", oneOf(t.status, STATUSES)),
    check(
      "document_filename",
      sql`${t.filename} glob '?*.pdf' and ${t.filename} not glob '*[/\\]*'`,
    ),
    check(
      "document_byte_size",
      sql`${t.byteSize} = length(${t.data}) and ${t.byteSize} between 1 and ${sql.raw(String(MAX_DOCUMENT_BYTES))}`,
    ),
    check("document_sha256", isSha256(t.sha256)),
  ],
);
