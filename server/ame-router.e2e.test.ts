import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

describe("AME router cycle integration", () => {
  it("uses real tRPC procedures from seed through validation and knowledge reuse", async () => {
    const ctx = {
      user: undefined,
      req: { protocol: "https", headers: {} },
      res: { clearCookie: () => undefined },
    } as unknown as TrpcContext;
    const caller = appRouter.createCaller(ctx);

    const seeded = await caller.ame.seedDemo();
    expect(seeded.objectiveId).toBeGreaterThan(0);
    expect(seeded.contextId).toBeGreaterThan(0);
    expect(seeded.metricId).toBeGreaterThan(0);
    expect(seeded.constraintId).toBeGreaterThan(0);
    expect(seeded.knowledgeId).toBeGreaterThan(0);

    const initial = await caller.ame.snapshot();
    const seededContext = initial.contexts.find(item => item.id === seeded.contextId);
    expect(seededContext?.objectiveId).toBe(seeded.objectiveId);
    expect(seededContext?.metricIds).toContain(seeded.metricId);
    expect(seededContext?.constraintIds).toContain(seeded.constraintId);
    expect(initial.knowledge.find(item => item.id === seeded.knowledgeId)?.status).toBe("VALIDATED");
    expect(initial.modules.length).toBeGreaterThanOrEqual(3);

    const decision = await caller.ame.decide({ contextId: seeded.contextId, selectedModuleIds: [], useLLM: false });
    expect(decision.decisionId).toBeGreaterThan(0);
    expect(decision.selected.length).toBeGreaterThan(0);
    expect(decision.authorizedKnowledge.some(item => item.id === seeded.knowledgeId)).toBe(true);
    expect(decision.justifications.length).toBe(decision.selected.length);
    expect(decision.justifications.every(item => item.reason.length > 0)).toBe(true);

    const validation = await caller.ame.validateDecision({ decisionId: decision.decisionId });
    expect(["PASSED", "PASSED_WITH_WARNINGS"]).toContain(validation.status);
    expect(validation.status).not.toBe("FAILED");

    const compilation = await caller.ame.compile({ decisionId: decision.decisionId });
    expect(compilation.compilationId).toBeGreaterThan(0);
    expect(compilation.output).toContain(`Decision #${decision.decisionId}`);
    expect(compilation.output).toContain("OBJECTIVE:");
    expect(compilation.output).toContain("CONTEXT:");
    expect(compilation.output).toContain("PERSONAGEM");
    expect(compilation.output).toContain("SELECTED MODULES:");

    const experiment = await caller.ame.createExperiment({
      name: `Router E2E ${Date.now()}`,
      objectiveId: seeded.objectiveId,
      contextId: seeded.contextId,
      decisionId: decision.decisionId,
      hypothesis: "A composição validada mantém clareza acima do target.",
      input: "Contexto e módulos selecionados",
      output: compilation.output,
      metricResults: [{ metricId: seeded.metricId, observed: "0.82" }],
      constraintResults: [{ constraintId: seeded.constraintId, passed: true }],
      problems: [],
      conclusion: "Target atingido.",
      status: "PASSED",
    });
    expect(experiment.id).toBeGreaterThan(0);

    const analyzed = await caller.ame.analyzeExperiment({
      experimentId: experiment.id,
      analysis: "A composição foi clara e coerente.",
      observations: "Contraste neon preservou legibilidade.",
      createCandidate: true,
    });
    expect(analyzed.analyticsId).toBeGreaterThan(0);
    expect(analyzed.candidateKnowledgeId).toBeGreaterThan(0);

    const analytics = await caller.ame.getAnalytics({ analyticsId: analyzed.analyticsId });
    expect(analytics.metricComparison).toEqual(expect.arrayContaining([
      expect.objectContaining({ target: ">= 0.75", observed: "0.82", operator: ">=", achieved: true }),
    ]));

    const candidateBefore = (await caller.ame.snapshot()).knowledge.find(item => item.id === analyzed.candidateKnowledgeId);
    expect(candidateBefore?.status).toBe("CANDIDATE");
    expect(candidateBefore?.sourceExperimentIds).toContain(experiment.id);
    expect(candidateBefore?.relatedModuleIds).toEqual(expect.arrayContaining(decision.selected.map(item => item.id)));

    const validated = await caller.ame.validateKnowledge({ knowledgeId: analyzed.candidateKnowledgeId!, status: "VALIDATED", reason: "Evidência do experimento confirmou o target.", confidence: "0.70" });
    expect(validated.status).toBe("VALIDATED");
    expect(validated.confidence).toBe(0.7);

    const afterValidation = (await caller.ame.snapshot()).knowledge.find(item => item.id === analyzed.candidateKnowledgeId);
    expect(afterValidation?.status).toBe("VALIDATED");
    expect(Number(afterValidation?.confidence)).toBe(0.7);

    const reused = await caller.ame.decide({ contextId: seeded.contextId, selectedModuleIds: [], useLLM: false });
    expect(reused.selected.map(item => item.id)).toEqual(decision.selected.map(item => item.id));
    expect(reused.authorizedKnowledge.some(item => item.id === analyzed.candidateKnowledgeId)).toBe(true);
  });

  it("blocks the concrete compile procedure for a persisted hard-conflict decision", async () => {
    const ctx = { user: undefined, req: { protocol: "https", headers: {} }, res: { clearCookie: () => undefined } } as unknown as TrpcContext;
    const caller = appRouter.createCaller(ctx);
    const objective = await caller.ame.createObjective({ name: `Hard conflict objective ${Date.now()}`, description: "Third-person composition", desiredOutcome: "No first-person opening" });
    const constraint = await caller.ame.createConstraint({ name: `No first person ${Date.now()}`, description: "The composition must remain third person", type: "hard", validationRule: "No first person start" });
    const module = await caller.ame.createModule({ name: `Smooth First Person ${Date.now()}`, category: "Camera", description: "First person POV camera", requiredDependencies: [], optionalDependencies: [], compatibleWith: [], incompatibleWith: [], constraints: [], evidenceIds: [], knowledgeIds: [], confidence: "0.95" });
    const context = await caller.ame.createContext({ name: `Hard conflict context ${Date.now()}`, objectiveId: objective.id, metricIds: [], constraintIds: [constraint.id], platform: "TikTok", format: "vertical", duration: "20 seconds", additionalConditions: { viewpoint: "third person" } });
    const decision = await caller.ame.decide({ contextId: context.id, selectedModuleIds: [module.id], useLLM: false });
    expect(decision.errors.length).toBeGreaterThan(0);
    await expect(caller.ame.compile({ decisionId: decision.decisionId })).rejects.toThrow("Compiler bloqueado");
  });
});
