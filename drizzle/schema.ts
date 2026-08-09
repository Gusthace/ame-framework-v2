import { int, json, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const objectives = mysqlTable("ame_objectives", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 180 }).notNull(),
  description: text("description").notNull(),
  desiredOutcome: text("desiredOutcome").notNull(),
  priority: varchar("priority", { length: 32 }).default("medium").notNull(),
  status: varchar("status", { length: 32 }).default("active").notNull(),
  version: int("version").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const metrics = mysqlTable("ame_metrics", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  definition: text("definition").notNull(),
  measurementMethod: text("measurementMethod").notNull(),
  target: varchar("target", { length: 180 }),
  weight: varchar("weight", { length: 32 }).default("1").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const constraints = mysqlTable("ame_constraints", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  description: text("description").notNull(),
  type: mysqlEnum("type", ["hard", "soft"]).default("hard").notNull(),
  validationRule: text("validationRule"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const contexts = mysqlTable("ame_contexts", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  objectiveId: int("objectiveId").notNull(),
  metricIds: json("metricIds").notNull(),
  constraintIds: json("constraintIds").notNull(),
  platform: varchar("platform", { length: 120 }),
  format: varchar("format", { length: 120 }),
  duration: varchar("duration", { length: 120 }),
  style: varchar("style", { length: 180 }),
  model: varchar("model", { length: 120 }),
  additionalConditions: json("additionalConditions"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const knowledge = mysqlTable("ame_knowledge", {
  id: int("id").autoincrement().primaryKey(),
  principle: varchar("principle", { length: 220 }).notNull(),
  description: text("description").notNull(),
  type: varchar("type", { length: 40 }).default("hypothesis").notNull(),
  status: mysqlEnum("status", ["CANDIDATE", "VALIDATED", "UNDER_REVIEW", "DEPRECATED", "REJECTED"]).default("CANDIDATE").notNull(),
  scope: json("scope").notNull(),
  evidenceIds: json("evidenceIds").notNull(),
  sourceExperimentIds: json("sourceExperimentIds").notNull(),
  relatedModuleIds: json("relatedModuleIds").notNull(),
  confidence: varchar("confidence", { length: 32 }).default("0.5").notNull(),
  version: int("version").default(1).notNull(),
  origin: json("origin").notNull(),
  lastValidatedAt: timestamp("lastValidatedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const evidence = mysqlTable("ame_evidence", {
  id: int("id").autoincrement().primaryKey(),
  type: varchar("type", { length: 80 }).notNull(),
  description: text("description").notNull(),
  source: varchar("source", { length: 240 }),
  reliability: varchar("reliability", { length: 32 }).default("0.5").notNull(),
  experimentId: int("experimentId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const confidenceEvents = mysqlTable("ame_confidence_events", {
  id: int("id").autoincrement().primaryKey(),
  knowledgeId: int("knowledgeId").notNull(),
  previousValue: varchar("previousValue", { length: 32 }).notNull(),
  newValue: varchar("newValue", { length: 32 }).notNull(),
  reason: text("reason").notNull(),
  evidenceId: int("evidenceId"),
  experimentId: int("experimentId"),
  policyVersion: varchar("policyVersion", { length: 32 }).default("1.0").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const modules = mysqlTable("ame_modules", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  category: mysqlEnum("category", ["World", "Motion", "Camera", "Character", "Lighting", "Atmosphere", "Story"]).notNull(),
  description: text("description").notNull(),
  inputs: json("inputs").notNull(),
  outputs: json("outputs").notNull(),
  requiredDependencies: json("requiredDependencies").notNull(),
  optionalDependencies: json("optionalDependencies").notNull(),
  compatibleWith: json("compatibleWith").notNull(),
  incompatibleWith: json("incompatibleWith").notNull(),
  constraints: json("constraints").notNull(),
  evidenceIds: json("evidenceIds").notNull(),
  knowledgeIds: json("knowledgeIds").notNull(),
  confidence: varchar("confidence", { length: 32 }).default("0.5").notNull(),
  status: varchar("status", { length: 32 }).default("approved").notNull(),
  version: int("version").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const decisions = mysqlTable("ame_decisions", {
  id: int("id").autoincrement().primaryKey(),
  contextId: int("contextId").notNull(),
  selectedModuleIds: json("selectedModuleIds").notNull(),
  knowledgeIds: json("knowledgeIds").notNull(),
  justifications: json("justifications").notNull(),
  alternatives: json("alternatives").notNull(),
  confidence: varchar("confidence", { length: 32 }).default("0.5").notNull(),
  synthesis: json("synthesis"),
  status: varchar("status", { length: 32 }).default("proposed").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const ruleValidations = mysqlTable("ame_rule_validations", {
  id: int("id").autoincrement().primaryKey(),
  decisionId: int("decisionId").notNull(),
  status: varchar("status", { length: 32 }).notNull(),
  errors: json("errors").notNull(),
  warnings: json("warnings").notNull(),
  checkedConstraints: json("checkedConstraints").notNull(),
  checkedRules: json("checkedRules").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const compilations = mysqlTable("ame_compilations", {
  id: int("id").autoincrement().primaryKey(),
  decisionId: int("decisionId").notNull(),
  compilerType: varchar("compilerType", { length: 80 }).default("structured_prompt").notNull(),
  output: text("output").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const experiments = mysqlTable("ame_experiments", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 180 }).notNull(),
  objectiveId: int("objectiveId").notNull(),
  contextId: int("contextId").notNull(),
  decisionId: int("decisionId"),
  hypothesis: text("hypothesis").notNull(),
  input: text("input"),
  output: text("output"),
  metricResults: json("metricResults").notNull(),
  constraintResults: json("constraintResults").notNull(),
  problems: json("problems").notNull(),
  conclusion: text("conclusion"),
  confidence: varchar("confidence", { length: 32 }).default("0.5").notNull(),
  status: mysqlEnum("status", ["DRAFT", "RUNNING", "PASSED", "FAILED", "REVIEW", "ARCHIVED"]).default("DRAFT").notNull(),
  version: int("version").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const analytics = mysqlTable("ame_analytics", {
  id: int("id").autoincrement().primaryKey(),
  experimentId: int("experimentId").notNull(),
  quality: varchar("quality", { length: 32 }),
  consistency: varchar("consistency", { length: 32 }),
  retention: varchar("retention", { length: 32 }),
  observations: text("observations"),
  analysis: text("analysis").notNull(),
  candidateKnowledgeId: int("candidateKnowledgeId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const traceabilityEvents = mysqlTable("ame_traceability_events", {
  id: int("id").autoincrement().primaryKey(),
  eventType: varchar("eventType", { length: 80 }).notNull(),
  experimentId: int("experimentId"),
  decisionId: int("decisionId"),
  entityType: varchar("entityType", { length: 80 }).notNull(),
  entityId: int("entityId").notNull(),
  entityVersion: int("entityVersion").default(1).notNull(),
  reason: text("reason"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
