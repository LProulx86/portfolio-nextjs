CREATE TABLE `asset` (
	`id` integer PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`case_study_id` integer NOT NULL,
	`kind` text NOT NULL,
	`mime_type` text NOT NULL,
	`data` blob NOT NULL,
	`width` integer NOT NULL,
	`height` integer NOT NULL,
	`byte_size` integer NOT NULL,
	`sha256` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`case_study_id`) REFERENCES `case_study`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "asset_slug" CHECK(("asset"."slug" <> '' and "asset"."slug" not glob '*[^a-z0-9-]*' and "asset"."slug" not glob '-*' and "asset"."slug" not glob '*-')),
	CONSTRAINT "asset_kind" CHECK("asset"."kind" in ('diagram', 'screenshot')),
	CONSTRAINT "asset_mime_type" CHECK("asset"."mime_type" in ('image/svg+xml', 'image/png', 'image/jpeg', 'image/webp')),
	CONSTRAINT "asset_dimensions" CHECK("asset"."width" between 1 and 4000 and "asset"."height" between 1 and 4000),
	CONSTRAINT "asset_byte_size" CHECK("asset"."byte_size" = length("asset"."data") and "asset"."byte_size" between 1 and 1048576),
	CONSTRAINT "asset_sha256" CHECK((length("asset"."sha256") = 64 and "asset"."sha256" not glob '*[^0-9a-f]*'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `asset_slug_unique` ON `asset` (`slug`);--> statement-breakpoint
CREATE TABLE `asset_translation` (
	`asset_id` integer NOT NULL,
	`locale` text NOT NULL,
	`alt` text NOT NULL,
	`caption` text,
	PRIMARY KEY(`asset_id`, `locale`),
	FOREIGN KEY (`asset_id`) REFERENCES `asset`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "asset_translation_locale" CHECK("asset_translation"."locale" in ('en', 'fr')),
	CONSTRAINT "asset_translation_alt" CHECK(("asset_translation"."alt" is not null and trim("asset_translation"."alt") <> ''))
);
--> statement-breakpoint
CREATE TABLE `case_study` (
	`id` integer PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`disclosure` text NOT NULL,
	`period_start` text NOT NULL,
	`period_end` text,
	`team_min` integer NOT NULL,
	`team_max` integer NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	CONSTRAINT "case_study_slug" CHECK(("case_study"."slug" <> '' and "case_study"."slug" not glob '*[^a-z0-9-]*' and "case_study"."slug" not glob '-*' and "case_study"."slug" not glob '*-')),
	CONSTRAINT "case_study_status" CHECK("case_study"."status" in ('draft', 'published')),
	CONSTRAINT "case_study_disclosure" CHECK("case_study"."disclosure" in ('named', 'anonymized')),
	CONSTRAINT "case_study_period_start" CHECK(("case_study"."period_start" glob '[0-9][0-9][0-9][0-9]-[0-9][0-9]' and substr("case_study"."period_start", 6, 2) between '01' and '12')),
	CONSTRAINT "case_study_period_end" CHECK("case_study"."period_end" is null or (("case_study"."period_end" glob '[0-9][0-9][0-9][0-9]-[0-9][0-9]' and substr("case_study"."period_end", 6, 2) between '01' and '12') and "case_study"."period_end" >= "case_study"."period_start")),
	CONSTRAINT "case_study_team" CHECK("case_study"."team_min" >= 1 and "case_study"."team_max" >= "case_study"."team_min")
);
--> statement-breakpoint
CREATE UNIQUE INDEX `case_study_slug_unique` ON `case_study` (`slug`);--> statement-breakpoint
CREATE TABLE `case_study_tag` (
	`id` integer PRIMARY KEY NOT NULL,
	`case_study_id` integer NOT NULL,
	`label` text NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`case_study_id`) REFERENCES `case_study`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "case_study_tag_label" CHECK(("case_study_tag"."label" is not null and trim("case_study_tag"."label") <> ''))
);
--> statement-breakpoint
CREATE TABLE `case_study_translation` (
	`case_study_id` integer NOT NULL,
	`locale` text NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`title` text,
	`summary` text,
	`role` text,
	`problem` text,
	`my_role` text,
	`choices` text,
	`result` text,
	`meta_description` text,
	PRIMARY KEY(`case_study_id`, `locale`),
	FOREIGN KEY (`case_study_id`) REFERENCES `case_study`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "case_study_translation_locale" CHECK("case_study_translation"."locale" in ('en', 'fr')),
	CONSTRAINT "case_study_translation_status" CHECK("case_study_translation"."status" in ('draft', 'published')),
	CONSTRAINT "case_study_translation_summary_length" CHECK("case_study_translation"."summary" is null or length("case_study_translation"."summary") <= 200),
	CONSTRAINT "case_study_translation_required_to_publish" CHECK("case_study_translation"."status" = 'draft'
        or ("case_study_translation"."locale" = 'en' and ("case_study_translation"."title" is not null and trim("case_study_translation"."title") <> '') and ("case_study_translation"."summary" is not null and trim("case_study_translation"."summary") <> '') and ("case_study_translation"."role" is not null and trim("case_study_translation"."role") <> '') and ("case_study_translation"."problem" is not null and trim("case_study_translation"."problem") <> '') and ("case_study_translation"."my_role" is not null and trim("case_study_translation"."my_role") <> '') and ("case_study_translation"."choices" is not null and trim("case_study_translation"."choices") <> '') and ("case_study_translation"."result" is not null and trim("case_study_translation"."result") <> ''))
        or ("case_study_translation"."locale" = 'fr' and ("case_study_translation"."title" is not null and trim("case_study_translation"."title") <> '') and ("case_study_translation"."summary" is not null and trim("case_study_translation"."summary") <> '')))
);
--> statement-breakpoint
CREATE TABLE `document` (
	`id` integer PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`locale` text NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`filename` text NOT NULL,
	`data` blob NOT NULL,
	`byte_size` integer NOT NULL,
	`sha256` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	CONSTRAINT "document_kind" CHECK("document"."kind" in ('cv')),
	CONSTRAINT "document_locale" CHECK("document"."locale" in ('en', 'fr')),
	CONSTRAINT "document_status" CHECK("document"."status" in ('draft', 'published')),
	CONSTRAINT "document_filename" CHECK("document"."filename" glob '?*.pdf' and "document"."filename" not glob '*[/\]*'),
	CONSTRAINT "document_byte_size" CHECK("document"."byte_size" = length("document"."data") and "document"."byte_size" between 1 and 4194304),
	CONSTRAINT "document_sha256" CHECK((length("document"."sha256") = 64 and "document"."sha256" not glob '*[^0-9a-f]*'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `document_kind_locale` ON `document` (`kind`,`locale`);--> statement-breakpoint
CREATE TABLE `profile` (
	`id` integer PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`location` text NOT NULL,
	`email` text NOT NULL,
	`github_url` text NOT NULL,
	`linkedin_url` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	CONSTRAINT "profile_single_row" CHECK("profile"."id" = 1)
);
--> statement-breakpoint
CREATE TABLE `profile_translation` (
	`profile_id` integer NOT NULL,
	`locale` text NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`headline` text,
	`intro` text,
	`about` text,
	`meta_description` text,
	PRIMARY KEY(`profile_id`, `locale`),
	FOREIGN KEY (`profile_id`) REFERENCES `profile`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "profile_translation_locale" CHECK("profile_translation"."locale" in ('en', 'fr')),
	CONSTRAINT "profile_translation_status" CHECK("profile_translation"."status" in ('draft', 'published')),
	CONSTRAINT "profile_translation_meta_description_length" CHECK("profile_translation"."meta_description" is null or length("profile_translation"."meta_description") <= 160),
	CONSTRAINT "profile_translation_required_to_publish" CHECK("profile_translation"."status" = 'draft'
        or ("profile_translation"."locale" = 'en' and ("profile_translation"."headline" is not null and trim("profile_translation"."headline") <> '') and ("profile_translation"."intro" is not null and trim("profile_translation"."intro") <> '') and ("profile_translation"."about" is not null and trim("profile_translation"."about") <> '') and ("profile_translation"."meta_description" is not null and trim("profile_translation"."meta_description") <> ''))
        or ("profile_translation"."locale" = 'fr' and ("profile_translation"."headline" is not null and trim("profile_translation"."headline") <> '')))
);
--> statement-breakpoint
CREATE TABLE `skill` (
	`id` integer PRIMARY KEY NOT NULL,
	`skill_group_id` integer NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`skill_group_id`) REFERENCES `skill_group`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `skill_group` (
	`id` integer PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	CONSTRAINT "skill_group_slug" CHECK(("skill_group"."slug" <> '' and "skill_group"."slug" not glob '*[^a-z0-9-]*' and "skill_group"."slug" not glob '-*' and "skill_group"."slug" not glob '*-'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `skill_group_slug_unique` ON `skill_group` (`slug`);--> statement-breakpoint
CREATE TABLE `skill_group_translation` (
	`skill_group_id` integer NOT NULL,
	`locale` text NOT NULL,
	`name` text NOT NULL,
	PRIMARY KEY(`skill_group_id`, `locale`),
	FOREIGN KEY (`skill_group_id`) REFERENCES `skill_group`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "skill_group_translation_locale" CHECK("skill_group_translation"."locale" in ('en', 'fr')),
	CONSTRAINT "skill_group_translation_name" CHECK(("skill_group_translation"."name" is not null and trim("skill_group_translation"."name") <> ''))
);
--> statement-breakpoint
CREATE TABLE `skill_translation` (
	`skill_id` integer NOT NULL,
	`locale` text NOT NULL,
	`label` text NOT NULL,
	PRIMARY KEY(`skill_id`, `locale`),
	FOREIGN KEY (`skill_id`) REFERENCES `skill`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "skill_translation_locale" CHECK("skill_translation"."locale" in ('en', 'fr')),
	CONSTRAINT "skill_translation_label" CHECK(("skill_translation"."label" is not null and trim("skill_translation"."label") <> ''))
);
