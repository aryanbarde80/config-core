CREATE TABLE `auditLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`configId` int NOT NULL,
	`service` varchar(255) NOT NULL,
	`key` varchar(255) NOT NULL,
	`env` enum('dev','staging','prod') NOT NULL,
	`action` enum('create','update','delete','rollback') NOT NULL,
	`oldValue` json,
	`newValue` json,
	`author` varchar(255) DEFAULT 'system',
	`reason` text,
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `auditLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `configVersions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`configId` int NOT NULL,
	`version` int NOT NULL,
	`value` json NOT NULL,
	`author` varchar(255) DEFAULT 'system',
	`reason` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `configVersions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `configs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`service` varchar(255) NOT NULL,
	`key` varchar(255) NOT NULL,
	`env` enum('dev','staging','prod') NOT NULL,
	`value` json NOT NULL,
	`version` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `configs_id` PRIMARY KEY(`id`)
);
