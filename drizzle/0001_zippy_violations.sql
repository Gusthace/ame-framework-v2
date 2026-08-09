CREATE TABLE `ame_analytics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`experimentId` int NOT NULL,
	`quality` varchar(32),
	`consistency` varchar(32),
	`retention` varchar(32),
	`observations` text,
	`analysis` text NOT NULL,
	`candidateKnowledgeId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ame_analytics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ame_compilations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`decisionId` int NOT NULL,
	`compilerType` varchar(80) NOT NULL DEFAULT 'structured_prompt',
	`output` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ame_compilations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ame_confidence_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`knowledgeId` int NOT NULL,
	`previousValue` varchar(32) NOT NULL,
	`newValue` varchar(32) NOT NULL,
	`reason` text NOT NULL,
	`evidenceId` int,
	`experimentId` int,
	`policyVersion` varchar(32) NOT NULL DEFAULT '1.0',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ame_confidence_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ame_constraints` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(120) NOT NULL,
	`description` text NOT NULL,
	`type` enum('hard','soft') NOT NULL DEFAULT 'hard',
	`validationRule` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ame_constraints_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ame_contexts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(160) NOT NULL,
	`objectiveId` int NOT NULL,
	`metricIds` json NOT NULL,
	`constraintIds` json NOT NULL,
	`platform` varchar(120),
	`format` varchar(120),
	`duration` varchar(120),
	`style` varchar(180),
	`model` varchar(120),
	`additionalConditions` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ame_contexts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ame_decisions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`contextId` int NOT NULL,
	`selectedModuleIds` json NOT NULL,
	`knowledgeIds` json NOT NULL,
	`justifications` json NOT NULL,
	`alternatives` json NOT NULL,
	`confidence` varchar(32) NOT NULL DEFAULT '0.5',
	`synthesis` json,
	`status` varchar(32) NOT NULL DEFAULT 'proposed',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ame_decisions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ame_evidence` (
	`id` int AUTO_INCREMENT NOT NULL,
	`type` varchar(80) NOT NULL,
	`description` text NOT NULL,
	`source` varchar(240),
	`reliability` varchar(32) NOT NULL DEFAULT '0.5',
	`experimentId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ame_evidence_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ame_experiments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(180) NOT NULL,
	`objectiveId` int NOT NULL,
	`contextId` int NOT NULL,
	`decisionId` int,
	`hypothesis` text NOT NULL,
	`input` text,
	`output` text,
	`metricResults` json NOT NULL,
	`constraintResults` json NOT NULL,
	`problems` json NOT NULL,
	`conclusion` text,
	`confidence` varchar(32) NOT NULL DEFAULT '0.5',
	`status` enum('DRAFT','RUNNING','PASSED','FAILED','REVIEW','ARCHIVED') NOT NULL DEFAULT 'DRAFT',
	`version` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ame_experiments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ame_knowledge` (
	`id` int AUTO_INCREMENT NOT NULL,
	`principle` varchar(220) NOT NULL,
	`description` text NOT NULL,
	`type` varchar(40) NOT NULL DEFAULT 'hypothesis',
	`status` enum('CANDIDATE','VALIDATED','UNDER_REVIEW','DEPRECATED','REJECTED') NOT NULL DEFAULT 'CANDIDATE',
	`scope` json NOT NULL,
	`evidenceIds` json NOT NULL,
	`sourceExperimentIds` json NOT NULL,
	`relatedModuleIds` json NOT NULL,
	`confidence` varchar(32) NOT NULL DEFAULT '0.5',
	`version` int NOT NULL DEFAULT 1,
	`origin` json NOT NULL,
	`lastValidatedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ame_knowledge_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ame_metrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(120) NOT NULL,
	`definition` text NOT NULL,
	`measurementMethod` text NOT NULL,
	`target` varchar(180),
	`weight` varchar(32) NOT NULL DEFAULT '1',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ame_metrics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ame_modules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(160) NOT NULL,
	`category` enum('World','Motion','Camera','Character','Lighting','Atmosphere','Story') NOT NULL,
	`description` text NOT NULL,
	`inputs` json NOT NULL,
	`outputs` json NOT NULL,
	`requiredDependencies` json NOT NULL,
	`optionalDependencies` json NOT NULL,
	`compatibleWith` json NOT NULL,
	`incompatibleWith` json NOT NULL,
	`constraints` json NOT NULL,
	`evidenceIds` json NOT NULL,
	`knowledgeIds` json NOT NULL,
	`confidence` varchar(32) NOT NULL DEFAULT '0.5',
	`status` varchar(32) NOT NULL DEFAULT 'approved',
	`version` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ame_modules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ame_objectives` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(180) NOT NULL,
	`description` text NOT NULL,
	`desiredOutcome` text NOT NULL,
	`priority` varchar(32) NOT NULL DEFAULT 'medium',
	`status` varchar(32) NOT NULL DEFAULT 'active',
	`version` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ame_objectives_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ame_rule_validations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`decisionId` int NOT NULL,
	`status` varchar(32) NOT NULL,
	`errors` json NOT NULL,
	`warnings` json NOT NULL,
	`checkedConstraints` json NOT NULL,
	`checkedRules` json NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ame_rule_validations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ame_traceability_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`eventType` varchar(80) NOT NULL,
	`experimentId` int,
	`decisionId` int,
	`entityType` varchar(80) NOT NULL,
	`entityId` int NOT NULL,
	`entityVersion` int NOT NULL DEFAULT 1,
	`reason` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ame_traceability_events_id` PRIMARY KEY(`id`)
);
