import { type SQL, sql } from "drizzle-orm";
import {
  type AnySQLiteColumn,
  blob,
  check,
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  unique,
} from "drizzle-orm/sqlite-core";
import { LOCALES } from "../../i18n/locales";
import { MAX_TIME_ZONE_LENGTH, TAB_ID_LENGTH } from "../../visit-beacon";

export { LOCALES };
export const STATUSES = ["draft", "published"] as const;
export const DISCLOSURES = ["named", "anonymized"] as const;
export const ASSET_KINDS = ["diagram", "screenshot"] as const;
/** The sections of a case study, in their order on the page. */
export const CASE_STUDY_SECTIONS = [
  "problem",
  "myRole",
  "choices",
  "result",
] as const;
export const ASSET_MIME_TYPES = [
  "image/svg+xml",
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;
export const DOCUMENT_KINDS = ["cv"] as const;
/** What a visit asked for: a page, the CV, or the share image of a link preview. */
export const VISIT_KINDS = ["page", "cv", "preview"] as const;

export const MAX_ASSET_BYTES = 1024 * 1024;
export const MAX_ASSET_SIDE = 4000;
export const MAX_DOCUMENT_BYTES = 4 * 1024 * 1024;

/**
 * Builds a check that a column holds one of a fixed list of values.
 * @param column The column to check.
 * @param values The allowed values.
 * @returns The SQL condition.
 */
function oneOf(column: AnySQLiteColumn, values: readonly string[]): SQL {
  const list = sql.join(
    values.map((value) => sql.raw(`'${value}'`)),
    sql`, `,
  );
  return sql`${column} in (${list})`;
}

/**
 * Builds a check that a text is present and not only spaces. A comparison
 * with NULL gives NULL, which a CHECK accepts, so NULL is ruled out on its
 * own.
 * @param column The column to check.
 * @returns The SQL condition.
 */
function filled(column: AnySQLiteColumn): SQL {
  return sql`(${column} is not null and trim(${column}) <> '')`;
}

/**
 * Builds a check that several texts are all filled.
 * @param columns The columns to check.
 * @returns The SQL condition.
 */
function allFilled(columns: AnySQLiteColumn[]): SQL {
  return sql.join(columns.map(filled), sql` and `);
}

/**
 * Builds a check that a slug has lowercase letters, digits and hyphens only,
 * with no hyphen at either end.
 * @param column The column to check.
 * @returns The SQL condition.
 */
function isSlug(column: AnySQLiteColumn): SQL {
  return sql`(${column} <> '' and ${column} not glob '*[^a-z0-9-]*' and ${column} not glob '-*' and ${column} not glob '*-')`;
}

/**
 * Builds a check that a text is a month written YYYY-MM.
 * @param column The column to check.
 * @returns The SQL condition.
 */
function isYearMonth(column: AnySQLiteColumn): SQL {
  return sql`(${column} glob '[0-9][0-9][0-9][0-9]-[0-9][0-9]' and substr(${column}, 6, 2) between '01' and '12')`;
}

/**
 * Builds a check that a text is a SHA-256 hash in lowercase hexadecimal.
 * @param column The column to check.
 * @returns The SQL condition.
 */
function isSha256(column: AnySQLiteColumn): SQL {
  return sql`(length(${column}) = 64 and ${column} not glob '*[^0-9a-f]*')`;
}

/**
 * Defines the language column of a translation.
 * @returns The column, en or fr.
 */
function localeColumn() {
  return text("locale", { enum: LOCALES }).notNull();
}

/**
 * Defines the publishing status column. Every item starts as a draft.
 * @returns The column, draft or published.
 */
function statusColumn() {
  return text("status", { enum: STATUSES }).notNull().default("draft");
}

/**
 * Defines the display order column.
 * @returns The column, an integer.
 */
function positionColumn() {
  return integer("position").notNull().default(0);
}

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

export const caseStudy = sqliteTable(
  "case_study",
  {
    id: integer("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    status: statusColumn(),
    disclosure: text("disclosure", { enum: DISCLOSURES }).notNull(),
    periodStart: text("period_start").notNull(),
    periodEnd: text("period_end"),
    teamMin: integer("team_min").notNull(),
    teamMax: integer("team_max").notNull(),
    position: positionColumn(),
    ...tracking,
  },
  (table) => [
    check("case_study_slug", isSlug(table.slug)),
    check("case_study_status", oneOf(table.status, STATUSES)),
    check("case_study_disclosure", oneOf(table.disclosure, DISCLOSURES)),
    check("case_study_period_start", isYearMonth(table.periodStart)),
    check(
      "case_study_period_end",
      sql`${table.periodEnd} is null or (${isYearMonth(table.periodEnd)} and ${table.periodEnd} >= ${table.periodStart})`,
    ),
    check(
      "case_study_team",
      sql`${table.teamMin} >= 1 and ${table.teamMax} >= ${table.teamMin}`,
    ),
  ],
);

export const caseStudyTranslation = sqliteTable(
  "case_study_translation",
  {
    caseStudyId: integer("case_study_id")
      .notNull()
      .references(() => caseStudy.id, { onDelete: "cascade" }),
    locale: localeColumn(),
    status: statusColumn(),
    title: text("title"),
    summary: text("summary"),
    role: text("role"),
    problem: text("problem"),
    myRole: text("my_role"),
    choices: text("choices"),
    result: text("result"),
    metaDescription: text("meta_description"),
  },
  (table) => [
    primaryKey({ columns: [table.caseStudyId, table.locale] }),
    check("case_study_translation_locale", oneOf(table.locale, LOCALES)),
    check("case_study_translation_status", oneOf(table.status, STATUSES)),
    check(
      "case_study_translation_summary_length",
      sql`${table.summary} is null or length(${table.summary}) <= 200`,
    ),
    check(
      "case_study_translation_required_to_publish",
      sql`${table.status} = 'draft'
        or (${table.locale} = 'en' and ${allFilled([table.title, table.summary, table.role, table.problem, table.myRole, table.choices, table.result])})
        or (${table.locale} = 'fr' and ${allFilled([table.title, table.summary])})`,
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
    position: positionColumn(),
  },
  (table) => [check("case_study_tag_label", filled(table.label))],
);

export const asset = sqliteTable(
  "asset",
  {
    id: integer("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    caseStudyId: integer("case_study_id")
      .notNull()
      .references(() => caseStudy.id, { onDelete: "cascade" }),
    kind: text("kind", { enum: ASSET_KINDS }).notNull(),
    section: text("section", { enum: CASE_STUDY_SECTIONS })
      .notNull()
      .default("result"),
    position: positionColumn(),
    mimeType: text("mime_type", { enum: ASSET_MIME_TYPES }).notNull(),
    data: blob("data", { mode: "buffer" }).notNull(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    byteSize: integer("byte_size").notNull(),
    sha256: text("sha256").notNull(),
    ...tracking,
  },
  (table) => [
    check("asset_slug", isSlug(table.slug)),
    check("asset_kind", oneOf(table.kind, ASSET_KINDS)),
    check("asset_section", oneOf(table.section, CASE_STUDY_SECTIONS)),
    check("asset_mime_type", oneOf(table.mimeType, ASSET_MIME_TYPES)),
    check(
      "asset_dimensions",
      sql`${table.width} between 1 and ${sql.raw(String(MAX_ASSET_SIDE))} and ${table.height} between 1 and ${sql.raw(String(MAX_ASSET_SIDE))}`,
    ),
    check(
      "asset_byte_size",
      sql`${table.byteSize} = length(${table.data}) and ${table.byteSize} between 1 and ${sql.raw(String(MAX_ASSET_BYTES))}`,
    ),
    check("asset_sha256", isSha256(table.sha256)),
  ],
);

export const assetTranslation = sqliteTable(
  "asset_translation",
  {
    assetId: integer("asset_id")
      .notNull()
      .references(() => asset.id, { onDelete: "cascade" }),
    locale: localeColumn(),
    alt: text("alt").notNull(),
    caption: text("caption"),
  },
  (table) => [
    primaryKey({ columns: [table.assetId, table.locale] }),
    check("asset_translation_locale", oneOf(table.locale, LOCALES)),
    check("asset_translation_alt", filled(table.alt)),
  ],
);

export const document = sqliteTable(
  "document",
  {
    id: integer("id").primaryKey(),
    kind: text("kind", { enum: DOCUMENT_KINDS }).notNull(),
    locale: localeColumn(),
    status: statusColumn(),
    filename: text("filename").notNull(),
    data: blob("data", { mode: "buffer" }).notNull(),
    byteSize: integer("byte_size").notNull(),
    sha256: text("sha256").notNull(),
    ...tracking,
  },
  (table) => [
    unique("document_kind_locale").on(table.kind, table.locale),
    check("document_kind", oneOf(table.kind, DOCUMENT_KINDS)),
    check("document_locale", oneOf(table.locale, LOCALES)),
    check("document_status", oneOf(table.status, STATUSES)),
    check(
      "document_filename",
      sql`${table.filename} glob '?*.pdf' and ${table.filename} not glob '*[/\\]*'`,
    ),
    check(
      "document_byte_size",
      sql`${table.byteSize} = length(${table.data}) and ${table.byteSize} between 1 and ${sql.raw(String(MAX_DOCUMENT_BYTES))}`,
    ),
    check("document_sha256", isSha256(table.sha256)),
  ],
);

export const visit = sqliteTable(
  "visit",
  {
    id: integer("id").primaryKey(),
    visitedAt: integer("visited_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
    kind: text("kind", { enum: VISIT_KINDS }).notNull(),
    path: text("path").notNull(),
    referrerHost: text("referrer_host"),
    previewer: text("previewer"),
    tabId: text("tab_id"),
    timeZone: text("time_zone"),
    engaged: integer("engaged", { mode: "boolean" }).notNull().default(false),
  },
  (table) => [
    index("visit_visited_at").on(table.visitedAt),
    check("visit_kind", oneOf(table.kind, VISIT_KINDS)),
    check("visit_path", sql`${table.path} glob '/*'`),
    check(
      "visit_tab_id",
      sql`${table.tabId} is null or (length(${table.tabId}) = ${sql.raw(String(TAB_ID_LENGTH))} and ${table.tabId} not glob '*[^0-9a-f]*')`,
    ),
    check(
      "visit_time_zone",
      sql`${table.timeZone} is null or length(${table.timeZone}) <= ${sql.raw(String(MAX_TIME_ZONE_LENGTH))}`,
    ),
  ],
);
