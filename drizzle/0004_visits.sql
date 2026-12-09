CREATE TABLE `visit` (
	`id` integer PRIMARY KEY NOT NULL,
	`visited_at` integer DEFAULT (unixepoch()) NOT NULL,
	`kind` text NOT NULL,
	`path` text NOT NULL,
	`referrer_host` text,
	`previewer` text,
	`tab_id` text,
	CONSTRAINT "visit_kind" CHECK("visit"."kind" in ('page', 'cv', 'preview')),
	CONSTRAINT "visit_path" CHECK("visit"."path" glob '/*'),
	CONSTRAINT "visit_tab_id" CHECK("visit"."tab_id" is null or (length("visit"."tab_id") = 16 and "visit"."tab_id" not glob '*[^0-9a-f]*'))
);
--> statement-breakpoint
CREATE INDEX `visit_visited_at` ON `visit` (`visited_at`);