PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_visit` (
	`id` integer PRIMARY KEY NOT NULL,
	`visited_at` integer DEFAULT (unixepoch()) NOT NULL,
	`kind` text NOT NULL,
	`path` text NOT NULL,
	`referrer_host` text,
	`previewer` text,
	`tab_id` text,
	`time_zone` text,
	CONSTRAINT "visit_kind" CHECK("__new_visit"."kind" in ('page', 'cv', 'preview')),
	CONSTRAINT "visit_path" CHECK("__new_visit"."path" glob '/*'),
	CONSTRAINT "visit_tab_id" CHECK("__new_visit"."tab_id" is null or (length("__new_visit"."tab_id") = 16 and "__new_visit"."tab_id" not glob '*[^0-9a-f]*')),
	CONSTRAINT "visit_time_zone" CHECK("__new_visit"."time_zone" is null or length("__new_visit"."time_zone") <= 64)
);
--> statement-breakpoint
INSERT INTO `__new_visit`("id", "visited_at", "kind", "path", "referrer_host", "previewer", "tab_id") SELECT "id", "visited_at", "kind", "path", "referrer_host", "previewer", "tab_id" FROM `visit`;--> statement-breakpoint
DROP TABLE `visit`;--> statement-breakpoint
ALTER TABLE `__new_visit` RENAME TO `visit`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `visit_visited_at` ON `visit` (`visited_at`);