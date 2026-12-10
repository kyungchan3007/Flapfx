CREATE TABLE `imf_price_levels` (
	`country` text NOT NULL,
	`year` integer NOT NULL,
	`level` real NOT NULL,
	`source` text NOT NULL,
	`fetched_at` text NOT NULL,
	PRIMARY KEY(`country`, `year`)
);
