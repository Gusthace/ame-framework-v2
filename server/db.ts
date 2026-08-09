import { and, desc, eq, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  analytics,
  compilations,
  confidenceEvents,
  constraints,
  contexts,
  decisions,
  evidence,
  experiments,
  knowledge,
  metrics,
  modules,
  objectives,
  ruleValidations,
  traceabilityEvents,
  users,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;
  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  const textFields = ["name", "email", "loginMethod"] as const;
  textFields.forEach(field => {
    if (user[field] !== undefined) {
      values[field] = user[field] ?? null;
      updateSet[field] = user[field] ?? null;
    }
  });
  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  } else {
    values.lastSignedIn = new Date();
    updateSet.lastSignedIn = new Date();
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

export async function listAmeData() {
  const db = await getDb();
  if (!db) throw new Error("Database is unavailable");
  const [objectiveRows, metricRows, constraintRows, contextRows, knowledgeRows, moduleRows, decisionRows, validationRows, experimentRows, analyticsRows, traceRows] = await Promise.all([
    db.select().from(objectives).orderBy(desc(objectives.createdAt)),
    db.select().from(metrics).orderBy(desc(metrics.createdAt)),
    db.select().from(constraints).orderBy(desc(constraints.createdAt)),
    db.select().from(contexts).orderBy(desc(contexts.createdAt)),
    db.select().from(knowledge).orderBy(desc(knowledge.updatedAt)),
    db.select().from(modules).orderBy(desc(modules.createdAt)),
    db.select().from(decisions).orderBy(desc(decisions.createdAt)),
    db.select().from(ruleValidations).orderBy(desc(ruleValidations.createdAt)),
    db.select().from(experiments).orderBy(desc(experiments.createdAt)),
    db.select().from(analytics).orderBy(desc(analytics.createdAt)),
    db.select().from(traceabilityEvents).orderBy(desc(traceabilityEvents.createdAt)).limit(100),
  ]);
  return { objectives: objectiveRows, metrics: metricRows, constraints: constraintRows, contexts: contextRows, knowledge: knowledgeRows, modules: moduleRows, decisions: decisionRows, ruleValidations: validationRows, experiments: experimentRows, analytics: analyticsRows, traceability: traceRows };
}

export async function listConfidenceEvents(knowledgeId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is unavailable");
  return db.select().from(confidenceEvents).where(eq(confidenceEvents.knowledgeId, knowledgeId)).orderBy(desc(confidenceEvents.createdAt));
}

export async function getTraceability(entityType: string, entityId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is unavailable");
  return db.select().from(traceabilityEvents).where(and(eq(traceabilityEvents.entityType, entityType), eq(traceabilityEvents.entityId, entityId))).orderBy(desc(traceabilityEvents.createdAt));
}

export { analytics, compilations, confidenceEvents, constraints, contexts, decisions, evidence, experiments, knowledge, metrics, modules, objectives, ruleValidations, traceabilityEvents };
