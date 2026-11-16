-- Hand-written migration (drizzle-kit generate --custom): rules that span two
-- tables, which a CHECK constraint cannot express. See docs/content-model.md.
-- Each trigger refuses the write with a short error code, which the import
-- script and the admin turn into a readable message.

-- A case study can be published only once its English translation is
-- published. A new row has no translation yet, so it cannot start published.
CREATE TRIGGER `case_study_publish_requires_english_insert`
BEFORE INSERT ON `case_study`
WHEN NEW.`status` = 'published'
BEGIN
	SELECT RAISE(ABORT, 'case_study_requires_published_english');
END;
--> statement-breakpoint
CREATE TRIGGER `case_study_publish_requires_english_update`
BEFORE UPDATE OF `status`, `id` ON `case_study`
WHEN NEW.`status` = 'published'
	AND NOT EXISTS (
		SELECT 1 FROM `case_study_translation`
		WHERE `case_study_id` = NEW.`id` AND `locale` = 'en' AND `status` = 'published'
	)
BEGIN
	SELECT RAISE(ABORT, 'case_study_requires_published_english');
END;
--> statement-breakpoint
CREATE TRIGGER `case_study_english_stays_published_update`
BEFORE UPDATE OF `status`, `locale`, `case_study_id` ON `case_study_translation`
WHEN OLD.`locale` = 'en' AND OLD.`status` = 'published'
	AND (NEW.`status` <> 'published' OR NEW.`locale` <> 'en' OR NEW.`case_study_id` <> OLD.`case_study_id`)
	AND EXISTS (
		SELECT 1 FROM `case_study` WHERE `id` = OLD.`case_study_id` AND `status` = 'published'
	)
BEGIN
	SELECT RAISE(ABORT, 'case_study_requires_published_english');
END;
--> statement-breakpoint
CREATE TRIGGER `case_study_english_stays_published_delete`
BEFORE DELETE ON `case_study_translation`
WHEN OLD.`locale` = 'en' AND OLD.`status` = 'published'
	AND EXISTS (
		SELECT 1 FROM `case_study` WHERE `id` = OLD.`case_study_id` AND `status` = 'published'
	)
BEGIN
	SELECT RAISE(ABORT, 'case_study_requires_published_english');
END;
--> statement-breakpoint
CREATE TRIGGER `asset_anonymized_diagrams_only_insert`
BEFORE INSERT ON `asset`
WHEN NEW.`kind` = 'screenshot'
	AND EXISTS (
		SELECT 1 FROM `case_study` WHERE `id` = NEW.`case_study_id` AND `disclosure` = 'anonymized'
	)
BEGIN
	SELECT RAISE(ABORT, 'anonymized_case_study_diagrams_only');
END;
--> statement-breakpoint
CREATE TRIGGER `asset_anonymized_diagrams_only_update`
BEFORE UPDATE OF `kind`, `case_study_id` ON `asset`
WHEN NEW.`kind` = 'screenshot'
	AND EXISTS (
		SELECT 1 FROM `case_study` WHERE `id` = NEW.`case_study_id` AND `disclosure` = 'anonymized'
	)
BEGIN
	SELECT RAISE(ABORT, 'anonymized_case_study_diagrams_only');
END;
--> statement-breakpoint
CREATE TRIGGER `case_study_anonymized_diagrams_only`
BEFORE UPDATE OF `disclosure` ON `case_study`
WHEN NEW.`disclosure` = 'anonymized'
	AND EXISTS (
		SELECT 1 FROM `asset` WHERE `case_study_id` = NEW.`id` AND `kind` = 'screenshot'
	)
BEGIN
	SELECT RAISE(ABORT, 'anonymized_case_study_diagrams_only');
END;
