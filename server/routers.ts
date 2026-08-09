import { z } from "zod";
import { eq } from "drizzle-orm";
import { invokeLLM } from "./_core/llm";
import { generateImage } from "./_core/imageGeneration";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { getDb, getTraceability, listAmeData, listConfidenceEvents, analytics, compilations, confidenceEvents, constraints, contexts, decisions, evidence, experiments, knowledge, metrics, modules, objectives, ruleValidations, traceabilityEvents } from "./db";
import { AME_KNOWLEDGE_STATUSES, AME_LIBRARY_CATEGORIES } from "@shared/ame-contracts";
import { selectDeterministicModulesWithReasons, validateComposition } from "@shared/ame-engine";
import { evolveConfidence } from "@shared/ame-confidence";
import { compareMetrics } from "@shared/ame-analytics";
import { deterministicAssistantNote } from "@shared/ame-assistant";
import { assertCompilerGate } from "@shared/ame-compiler";

const jsonValue = z.unknown();
const categories = AME_LIBRARY_CATEGORIES;
const knowledgeStatuses = AME_KNOWLEDGE_STATUSES;

function asArray(value: unknown): unknown[] { return Array.isArray(value) ? value : []; }
function insertedId(result: unknown) { const r = result as any; return Number(r?.[0]?.insertId ?? r?.insertId ?? 0); }
async function trace(eventType: string, entityType: string, entityId: number, reason: string, experimentId?: number, decisionId?: number) {
  const db = await getDb();
  if (!db || !entityId) return;
  await db.insert(traceabilityEvents).values({ eventType, entityType, entityId, entityVersion: 1, reason, experimentId, decisionId });
}

const baseInput = {
  name: z.string().min(1),
  description: z.string().min(1),
};

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  ame: router({
    snapshot: publicProcedure.query(() => listAmeData()),
    traceability: publicProcedure.input(z.object({ entityType: z.string(), entityId: z.number() })).query(({ input }) => getTraceability(input.entityType, input.entityId)),
    confidenceEvents: publicProcedure.input(z.object({ knowledgeId: z.number() })).query(({ input }) => listConfidenceEvents(input.knowledgeId)),
    getAnalytics: publicProcedure.input(z.object({ analyticsId: z.number() })).query(async ({ input }) => {
      const db = await getDb(); if (!db) throw new Error("Database is unavailable");
      const rows = await db.select().from(analytics); const item = rows.find(row => row.id === input.analyticsId);
      if (!item) throw new Error("Analytics não encontrado");
      let parsed: { narrative?: string; metricComparison?: unknown } = {};
      try { parsed = JSON.parse(item.analysis || "{}"); } catch { parsed = { narrative: item.analysis }; }
      return { ...item, narrative: parsed.narrative ?? "", metricComparison: parsed.metricComparison ?? [] };
    }),

    createObjective: publicProcedure.input(z.object({ ...baseInput, desiredOutcome: z.string().min(1), priority: z.string().default("medium") })).mutation(async ({ input }) => {
      const db = await getDb(); if (!db) throw new Error("Database is unavailable");
      const result = await db.insert(objectives).values(input); const id = insertedId(result);
      await trace("created", "objective", id, "Objective criado"); return { id };
    }),
    createMetric: publicProcedure.input(z.object({ name: z.string().min(1), definition: z.string().min(1), measurementMethod: z.string().min(1), target: z.string().optional(), weight: z.string().default("1") })).mutation(async ({ input }) => {
      const db = await getDb(); if (!db) throw new Error("Database is unavailable");
      const result = await db.insert(metrics).values(input); const id = insertedId(result);
      await trace("created", "metric", id, "Metric criada"); return { id };
    }),
    createConstraint: publicProcedure.input(z.object({ ...baseInput, type: z.enum(["hard", "soft"]).default("hard"), validationRule: z.string().optional() })).mutation(async ({ input }) => {
      const db = await getDb(); if (!db) throw new Error("Database is unavailable");
      const result = await db.insert(constraints).values(input); const id = insertedId(result);
      await trace("created", "constraint", id, "Constraint criada"); return { id };
    }),
    updateObjective: publicProcedure.input(z.object({ id: z.number(), name: z.string().min(1).optional(), description: z.string().optional(), desiredOutcome: z.string().optional(), priority: z.string().optional() })).mutation(async ({ input }) => {
      const db = await getDb(); if (!db) throw new Error("Database is unavailable");
      const { id, ...changes } = input; await db.update(objectives).set(changes).where(eq(objectives.id, id)); await trace("updated", "objective", id, "Objective atualizado"); return { id };
    }),
    deleteObjective: publicProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      const db = await getDb(); if (!db) throw new Error("Database is unavailable");
      await db.delete(objectives).where(eq(objectives.id, input.id)); await trace("deleted", "objective", input.id, "Objective removido"); return { id: input.id };
    }),
    updateMetric: publicProcedure.input(z.object({ id: z.number(), name: z.string().min(1).optional(), definition: z.string().optional(), measurementMethod: z.string().optional(), target: z.string().optional(), weight: z.string().optional() })).mutation(async ({ input }) => {
      const db = await getDb(); if (!db) throw new Error("Database is unavailable");
      const { id, ...changes } = input; await db.update(metrics).set(changes).where(eq(metrics.id, id)); await trace("updated", "metric", id, "Metric atualizada"); return { id };
    }),
    deleteMetric: publicProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      const db = await getDb(); if (!db) throw new Error("Database is unavailable");
      await db.delete(metrics).where(eq(metrics.id, input.id)); await trace("deleted", "metric", input.id, "Metric removida"); return { id: input.id };
    }),
    updateConstraint: publicProcedure.input(z.object({ id: z.number(), name: z.string().min(1).optional(), description: z.string().optional(), type: z.enum(["hard", "soft"]).optional(), validationRule: z.string().optional() })).mutation(async ({ input }) => {
      const db = await getDb(); if (!db) throw new Error("Database is unavailable");
      const { id, ...changes } = input; await db.update(constraints).set(changes).where(eq(constraints.id, id)); await trace("updated", "constraint", id, "Constraint atualizada"); return { id };
    }),
    deleteConstraint: publicProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      const db = await getDb(); if (!db) throw new Error("Database is unavailable");
      await db.delete(constraints).where(eq(constraints.id, input.id)); await trace("deleted", "constraint", input.id, "Constraint removida"); return { id: input.id };
    }),
    createContext: publicProcedure.input(z.object({ name: z.string().min(1), objectiveId: z.number(), metricIds: z.array(z.number()), constraintIds: z.array(z.number()), platform: z.string().optional(), format: z.string().optional(), duration: z.string().optional(), style: z.string().optional(), model: z.string().optional(), additionalConditions: jsonValue.optional() })).mutation(async ({ input }) => {
      const db = await getDb(); if (!db) throw new Error("Database is unavailable");
      const result = await db.insert(contexts).values(input); const id = insertedId(result);
      await trace("created", "context", id, "Context criado com Objective, Metrics e Constraints explícitos"); return { id };
    }),
    createKnowledge: publicProcedure.input(z.object({ principle: z.string().min(1), description: z.string().min(1), type: z.string().default("hypothesis"), status: z.enum(knowledgeStatuses).default("CANDIDATE"), scope: jsonValue, evidenceIds: z.array(z.number()).default([]), sourceExperimentIds: z.array(z.number()).default([]), relatedModuleIds: z.array(z.number()).default([]), confidence: z.string().default("0.5"), origin: jsonValue })).mutation(async ({ input }) => {
      const db = await getDb(); if (!db) throw new Error("Database is unavailable");
      const result = await db.insert(knowledge).values(input); const id = insertedId(result);
      await trace("created", "knowledge", id, `Knowledge Object criado com status ${input.status}`); return { id };
    }),
    createModule: publicProcedure.input(z.object({ name: z.string().min(1), category: z.enum(categories), description: z.string().min(1), inputs: z.array(z.string()).default([]), outputs: z.array(z.string()).default([]), requiredDependencies: z.array(z.number()).default([]), optionalDependencies: z.array(z.number()).default([]), compatibleWith: z.array(z.number()).default([]), incompatibleWith: z.array(z.number()).default([]), constraints: z.array(z.string()).default([]), evidenceIds: z.array(z.number()).default([]), knowledgeIds: z.array(z.number()).default([]), confidence: z.string().default("0.5") })).mutation(async ({ input }) => {
      const db = await getDb(); if (!db) throw new Error("Database is unavailable");
      const result = await db.insert(modules).values({ ...input, status: "approved" }); const id = insertedId(result);
      await trace("created", "module", id, `Módulo ${input.category} criado na Library`); return { id };
    }),

    decide: publicProcedure.input(z.object({ contextId: z.number(), selectedModuleIds: z.array(z.number()).default([]), useLLM: z.boolean().default(true) })).mutation(async ({ input }) => {
      const db = await getDb(); if (!db) throw new Error("Database is unavailable");
      const [contextRows, moduleRows, knowledgeRows, objectiveRows, metricRows, constraintRows] = await Promise.all([
        db.select().from(contexts), db.select().from(modules), db.select().from(knowledge), db.select().from(objectives), db.select().from(metrics), db.select().from(constraints),
      ]);
      const context = contextRows.find(row => row.id === input.contextId);
      if (!context) throw new Error("Context não encontrado");
      const contextConstraints = constraintRows.filter(row => asArray(context.constraintIds).map(Number).includes(row.id));
      const engineContext = { ...context, constraints: contextConstraints };
      const objective = objectiveRows.find(row => row.id === context.objectiveId);
      const authorizedKnowledge = knowledgeRows.filter(row => row.status === "VALIDATED");
      const selection = selectDeterministicModulesWithReasons(moduleRows, { requestedIds: input.selectedModuleIds, context: engineContext, objective, authorizedKnowledge, maxModules: 4 });
      const selected = selection.selected;
      const selectedIds = selected.map(row => row.id);
      const validation = validateComposition(selected, engineContext);
      const { errors, warnings } = validation;
      const justifications = selection.reasons;
      let assistantNote = deterministicAssistantNote(authorizedKnowledge.length);
      if (input.useLLM) {
        try {
          const response = await invokeLLM({
            messages: [
              { role: "system", content: "Você é o Decision Engine assistido do AME. Responda com JSON curto, sem inventar módulos ou conhecimento." },
              { role: "user", content: JSON.stringify({ objective, context, selectedModules: selected, validatedKnowledge: authorizedKnowledge, metrics: metricRows.filter(m => asArray(context.metricIds).map(Number).includes(m.id)), constraints: constraintRows.filter(c => asArray(context.constraintIds).map(Number).includes(c.id)) }) },
            ],
            response_format: { type: "json_schema", json_schema: { name: "ame_decision_note", strict: true, schema: { type: "object", properties: { note: { type: "string" }, confidence: { type: "number" } }, required: ["note", "confidence"], additionalProperties: false } } },
          });
          assistantNote = String(response.choices?.[0]?.message?.content ?? assistantNote);
        } catch (error) {
          assistantNote = `${deterministicAssistantNote(authorizedKnowledge.length)} LLM indisponível nesta execução; erro controlado e registrado no fluxo.`;
        }
      }
      const decisionResult = await db.insert(decisions).values({ contextId: input.contextId, selectedModuleIds: selectedIds, knowledgeIds: authorizedKnowledge.map(item => item.id), justifications, alternatives: moduleRows.filter(row => !selectedIds.includes(row.id)).slice(0, 3).map(row => ({ moduleId: row.id, name: row.name })), confidence: String(Math.max(0.2, Math.min(0.98, 0.55 + authorizedKnowledge.length * 0.08 - errors.length * 0.2))), synthesis: { assistantNote }, status: errors.length ? "blocked" : "proposed" });
      const decisionId = insertedId(decisionResult);
      await db.insert(ruleValidations).values({ decisionId, status: errors.length ? "FAILED" : warnings.length ? "PASSED_WITH_WARNINGS" : "PASSED", errors, warnings, checkedConstraints: asArray(context.constraintIds), checkedRules: selected.flatMap(module => asArray(module.constraints)) });
      await trace("decision_created", "decision", decisionId, "Decision Engine selecionou módulos com justificativas e alternativas");
      return { decisionId, selected, authorizedKnowledge, justifications, errors, warnings, assistantNote };
    }),

    validateDecision: publicProcedure.input(z.object({ decisionId: z.number() })).mutation(async ({ input }) => {
      const db = await getDb(); if (!db) throw new Error("Database is unavailable");
      const [decisionRows, contextRows, moduleRows, constraintRows] = await Promise.all([db.select().from(decisions), db.select().from(contexts), db.select().from(modules), db.select().from(constraints)]);
      const decision = decisionRows.find(row => row.id === input.decisionId); if (!decision) throw new Error("Decision não encontrada");
      const context = contextRows.find(row => row.id === decision.contextId); if (!context) throw new Error("Context não encontrado");
      const selectedIds = asArray(decision.selectedModuleIds).map(Number); const selected = moduleRows.filter(row => selectedIds.includes(row.id));
      const engineContext = { ...context, constraints: constraintRows.filter(row => asArray(context.constraintIds).map(Number).includes(row.id)) };
      const validation = validateComposition(selected, engineContext);
      const { errors, warnings } = validation;
      const status = errors.length ? "FAILED" : warnings.length ? "PASSED_WITH_WARNINGS" : "PASSED";
      await db.insert(ruleValidations).values({ decisionId: input.decisionId, status, errors, warnings, checkedConstraints: asArray(context.constraintIds), checkedRules: selected.flatMap(module => asArray(module.constraints)) });
      await trace("rules_validated", "decision", input.decisionId, `Rule Engine: ${status}`);
      return { status, errors, warnings };
    }),

    compile: publicProcedure.input(z.object({ decisionId: z.number() })).mutation(async ({ input }) => {
      const db = await getDb(); if (!db) throw new Error("Database is unavailable");
      const [decisionRows, contextRows, moduleRows, objectiveRows, validationRows, constraintRows] = await Promise.all([db.select().from(decisions), db.select().from(contexts), db.select().from(modules), db.select().from(objectives), db.select().from(ruleValidations), db.select().from(constraints)]);
      const decision = decisionRows.find(row => row.id === input.decisionId); if (!decision) throw new Error("Decision não encontrada");
      const ruleValidation = validationRows.filter(row => row.decisionId === input.decisionId).sort((a, b) => Number(b.createdAt) - Number(a.createdAt))[0];
      assertCompilerGate(ruleValidation?.status);
      const context = contextRows.find(row => row.id === decision.contextId); if (!context) throw new Error("Context não encontrado");
      const modulesSelected = moduleRows.filter(row => asArray(decision.selectedModuleIds).map(Number).includes(row.id));
      const engineContext = { ...context, constraints: constraintRows.filter(row => asArray(context.constraintIds).map(Number).includes(row.id)) };
      const currentValidation = validateComposition(modulesSelected, engineContext);
      if (currentValidation.errors.length) throw new Error(`Compiler bloqueado: Rule Validation atual FAILED — ${currentValidation.errors.join("; ")}`);
      const objective = objectiveRows.find(row => row.id === context.objectiveId);
      const additionalConditions = context.additionalConditions ? (typeof context.additionalConditions === 'string' ? JSON.parse(context.additionalConditions) : context.additionalConditions) : {};
      const output = [
        `[AME STRUCTURED PROMPT]`,
        `OBJECTIVE: ${objective?.name ?? ""}`,
        `DESIRED OUTCOME: ${objective?.desiredOutcome ?? ""}`,
        ``,
        `CONTEXT:`,
        `  Platform: ${context.platform ?? "N/A"}`,
        `  Format: ${context.format ?? "N/A"}`,
        `  Duration: ${context.duration ?? "N/A"}`,
        `  Style: ${context.style ?? "N/A"}`,
        ``,
        `PERSONAGEM / CHARACTER:`,
        `  ${additionalConditions.subject || additionalConditions.personagem || additionalConditions.character || "Not specified"}`,
        ``,
        `CAMERA / CINEMATOGRAPHY:`,
        `  ${additionalConditions.camera || "Standard"}`,
        ``,
        `LIGHTING:`,
        `  ${additionalConditions.lighting || "Standard lighting"}`,
        ``,
        `ENVIRONMENT / SCENERY:`,
        `  ${additionalConditions.background || additionalConditions.cenario || "Not specified"}`,
        ``,
        `SELECTED MODULES:`,
        ...modulesSelected.map(module => `  [${module.category}] ${module.name}: ${module.description}`),
        ``,
        `CONSTRAINTS:`,
        `  Preserve all validated constraints and compatibility rules.`,
        `  Checked constraints: ${engineContext.constraints.map(c => c.name).join(", ") || "None"}`,
        ``,
        `TRACEABILITY:`,
        `  Decision #${input.decisionId} → Context #${context.id} → Objective #${context.objectiveId}`,
        `  Rule Validation Status: ${ruleValidation?.status || "UNKNOWN"}`
      ].join("\n");
      const result = await db.insert(compilations).values({ decisionId: input.decisionId, output }); const compilationId = insertedId(result);
      await trace("compiled", "compilation", compilationId, `Compiler gerou prompt estruturado após Rule Validation ${ruleValidation.status}`, undefined, input.decisionId);
      return { compilationId, output };
    }),

    createExperiment: publicProcedure.input(z.object({ name: z.string().min(1), objectiveId: z.number(), contextId: z.number(), decisionId: z.number().optional(), hypothesis: z.string().min(1), input: z.string().optional(), output: z.string().optional(), metricResults: jsonValue.default([]), constraintResults: jsonValue.default([]), problems: jsonValue.default([]), conclusion: z.string().optional(), status: z.enum(["DRAFT", "RUNNING", "PASSED", "FAILED", "REVIEW", "ARCHIVED"]).default("DRAFT") })).mutation(async ({ input }) => {
      const db = await getDb(); if (!db) throw new Error("Database is unavailable");
      const result = await db.insert(experiments).values(input); const id = insertedId(result);
      await trace("experiment_created", "experiment", id, "Experimento criado no Laboratory", id, input.decisionId); return { id };
    }),
    analyzeExperiment: publicProcedure.input(z.object({ experimentId: z.number(), quality: z.string().optional(), consistency: z.string().optional(), retention: z.string().optional(), observations: z.string().optional(), metricResults: jsonValue.optional(), analysis: z.string().min(1), createCandidate: z.boolean().default(true) })).mutation(async ({ input }) => {
      const db = await getDb(); if (!db) throw new Error("Database is unavailable");
      const [experimentRows, metricRows, contextRows, decisionRows] = await Promise.all([db.select().from(experiments), db.select().from(metrics), db.select().from(contexts), db.select().from(decisions)]); const experiment = experimentRows.find(row => row.id === input.experimentId); if (!experiment) throw new Error("Experimento não encontrado");
      const experimentContext = contextRows.find(row => row.id === experiment.contextId);
      const sourceDecision = experiment.decisionId ? decisionRows.find(row => row.id === experiment.decisionId) : undefined;
      const sourceModuleIds = asArray(sourceDecision?.selectedModuleIds).map(Number);
      const contextMetricIds = asArray(experimentContext?.metricIds).map(Number);
      const objectiveMetrics = contextMetricIds.length ? metricRows.filter(metric => contextMetricIds.includes(metric.id)) : metricRows;
      const metricResults = Array.isArray(input.metricResults) ? input.metricResults as any[] : (Array.isArray(experiment.metricResults) ? experiment.metricResults as any[] : []);
      const metricComparison = compareMetrics(objectiveMetrics, metricResults);
      const persistedAnalysis = JSON.stringify({ narrative: input.analysis, metricComparison });
      let candidateKnowledgeId: number | undefined;
      if (input.createCandidate) {
        const candidate = await db.insert(knowledge).values({ principle: `Observação do experimento #${input.experimentId}`, description: input.observations || input.analysis, type: "observation", status: "CANDIDATE", scope: { contextId: experiment.contextId }, evidenceIds: [], sourceExperimentIds: [input.experimentId], relatedModuleIds: sourceModuleIds, confidence: "0.5", origin: { type: "experiment", referenceId: String(input.experimentId) } });
        candidateKnowledgeId = insertedId(candidate);
        await trace("candidate_created", "knowledge", candidateKnowledgeId, "Candidate Knowledge criado a partir de Analytics", input.experimentId);
      }
      const result = await db.insert(analytics).values({ experimentId: input.experimentId, quality: input.quality, consistency: input.consistency, retention: input.retention, observations: input.observations, analysis: persistedAnalysis, candidateKnowledgeId });
      const analyticsId = insertedId(result); await trace("analyzed", "analytics", analyticsId, "Resultado analisado e vinculado ao experimento", input.experimentId);
      return { analyticsId, candidateKnowledgeId, metricResults, metricComparison };
    }),
    validateKnowledge: publicProcedure.input(z.object({ knowledgeId: z.number(), status: z.enum(knowledgeStatuses), reason: z.string().min(1), confidence: z.string().optional() })).mutation(async ({ input }) => {
      const db = await getDb(); if (!db) throw new Error("Database is unavailable");
      const rows = await db.select().from(knowledge); const item = rows.find(row => row.id === input.knowledgeId); if (!item) throw new Error("Knowledge Object não encontrado");
      const previous = Number(item.confidence); const next = evolveConfidence(previous, input.status, input.confidence ? Number(input.confidence) : undefined);
      await db.update(knowledge).set({ status: input.status, confidence: String(Math.max(0, Math.min(1, next))), lastValidatedAt: input.status === "VALIDATED" ? new Date() : item.lastValidatedAt, version: item.version + 1 }).where(eq(knowledge.id, input.knowledgeId));
      await db.insert(confidenceEvents).values({ knowledgeId: input.knowledgeId, previousValue: String(previous), newValue: String(next), reason: input.reason, policyVersion: "1.0" });
      await trace("knowledge_validated", "knowledge", input.knowledgeId, `Knowledge status atualizado para ${input.status}: ${input.reason}`);
      return { id: input.knowledgeId, status: input.status, confidence: next };
    }),
    generateImage: publicProcedure.input(z.object({ prompt: z.string().min(1), model: z.string().optional(), quality: z.string().optional() })).mutation(async ({ input }) => {
      try {
        const result = await generateImage({ prompt: input.prompt, model: input.model, quality: input.quality });
        return { imageUrl: result.url || "", success: true };
      } catch (error) {
        const message = error instanceof Error ? error.message : "Image generation failed";
        throw new Error(`Image generation error: ${message}`);
      }
    }),
    seedDemo: publicProcedure.mutation(async () => {
      const db = await getDb(); if (!db) throw new Error("Database is unavailable");
      const objectiveResult = await db.insert(objectives).values({ name: "Criar composição cyberpunk coerente", description: "Gerar um prompt visual reutilizável e rastreável.", desiredOutcome: "Composição visual clara, consistente e pronta para execução.", priority: "high" }); const objectiveId = insertedId(objectiveResult);
      const metricResult = await db.insert(metrics).values({ name: "Clareza", definition: "Mede se a composição é compreensível.", measurementMethod: "Avaliação de 0 a 1", target: ">= 0.75", weight: "1" }); const metricId = insertedId(metricResult);
      const constraintResult = await db.insert(constraints).values({ name: "Coerência visual", description: "Elementos selecionados não podem conflitar.", type: "hard", validationRule: "No incompatible modules" }); const constraintId = insertedId(constraintResult);
      const contextResult = await db.insert(contexts).values({ name: "TikTok cyberpunk 10s", objectiveId, metricIds: [metricId], constraintIds: [constraintId], platform: "TikTok", format: "Video", duration: "10 seconds", style: "Cyberpunk neon", model: "Generic" }); const contextId = insertedId(contextResult);
      const moduleData = [
        { name: "Cyberpunk Neon World", category: "World" as const, description: "Cidade futurista com neon e chuva.", inputs: ["theme"], outputs: ["world"], requiredDependencies: [], optionalDependencies: [], compatibleWith: [], incompatibleWith: [], constraints: [], evidenceIds: [], knowledgeIds: [], confidence: "0.82", status: "approved", version: 1 },
        { name: "Slow Walk", category: "Motion" as const, description: "Movimento lento e legível.", inputs: ["character"], outputs: ["motion"], requiredDependencies: [], optionalDependencies: [], compatibleWith: [], incompatibleWith: [], constraints: [], evidenceIds: [], knowledgeIds: [], confidence: "0.78", status: "approved", version: 1 },
        { name: "Smooth First Person", category: "Camera" as const, description: "Câmera em primeira pessoa com movimento suave.", inputs: ["world"], outputs: ["camera"], requiredDependencies: [], optionalDependencies: [], compatibleWith: [], incompatibleWith: [], constraints: [], evidenceIds: [], knowledgeIds: [], confidence: "0.86", status: "approved", version: 1 },
      ];
      for (const item of moduleData) await db.insert(modules).values(item);
      const kResult = await db.insert(knowledge).values({ principle: "Contraste neon melhora legibilidade em composição curta", description: "Em contexto cyberpunk de curta duração, contraste entre fundo escuro e elementos neon favorece clareza visual.", type: "principle", status: "VALIDATED", scope: { platform: "TikTok", format: "Video", duration: "10 seconds" }, evidenceIds: [], sourceExperimentIds: [], relatedModuleIds: [], confidence: "0.84", origin: { type: "seed", referenceId: "demo" }, lastValidatedAt: new Date() });
      const knowledgeId = insertedId(kResult); await trace("seeded", "objective", objectiveId, "Dataset mínimo demonstrativo criado");
      return { objectiveId, contextId, metricId, constraintId, knowledgeId };
    }),
  }),
});

export type AppRouter = typeof appRouter;
