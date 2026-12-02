-- Hand-written: adding the columns keeps the triggers of 0001_publish_rules.sql,
-- which recreating the table would drop.
ALTER TABLE `asset` ADD `section` text DEFAULT 'result' NOT NULL CONSTRAINT "asset_section" CHECK("section" in ('problem', 'myRole', 'choices', 'result'));--> statement-breakpoint
ALTER TABLE `asset` ADD `position` integer DEFAULT 0 NOT NULL;
