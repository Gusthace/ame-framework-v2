import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

describe("Experiment 01 TikTok cycle", () => {
  it("runs the corrected objective-to-reuse cycle without generating video", async () => {
    const ctx = { user: undefined, req: { protocol: "https", headers: {} }, res: { clearCookie: () => undefined } } as unknown as TrpcContext;
    const caller = appRouter.createCaller(ctx);
    const objective = await caller.ame.createObjective({ name: `Experiment 01 objective ${Date.now()}`, description: "Short vertical dance specification", desiredOutcome: "20-second coherent third-person TikTok specification" });
    const retention = await caller.ame.createMetric({ name: `Retention ${Date.now()}`, definition: "Observed retention proxy", measurementMethod: "numeric observation", target: ">= 0.75" });
    const clarity = await caller.ame.createMetric({ name: `Clarity ${Date.now()}`, definition: "Action clarity", measurementMethod: "numeric observation", target: ">= 0.75" });
    const constraint = await caller.ame.createConstraint({ name: `Third person ${Date.now()}`, description: "Start directly in third person; no first-person opening", type: "hard", validationRule: "No first person start" });
    const knowledge = await caller.ame.createKnowledge({ principle: "Continuous two-block motion", description: "The second ten-second block should continue the first without random reset.", type: "pattern", status: "VALIDATED", scope: { platform: "TikTok", format: "vertical" }, evidenceIds: [], sourceExperimentIds: [], relatedModuleIds: [], confidence: "0.80", origin: { type: "experiment-01-seed" } });
    const module = await caller.ame.createModule({ name: `Third Person Dance ${Date.now()}`, category: "Camera", description: "Stable third-person camera following the continuous dance", requiredDependencies: [], optionalDependencies: [], compatibleWith: [], incompatibleWith: [], constraints: ["No first person start"], evidenceIds: [], knowledgeIds: [knowledge.id], confidence: "0.90" });
    const context = await caller.ame.createContext({ name: `Experiment 01 TikTok ${Date.now()}`, objectiveId: objective.id, metricIds: [retention.id, clarity.id], constraintIds: [constraint.id], platform: "TikTok", format: "vertical", duration: "20 seconds", style: "animal/personagem dancing; two continuous 10-second blocks", additionalConditions: { viewpoint: "third person", noVideoGeneration: true } });
    const decision = await caller.ame.decide({ contextId: context.id, selectedModuleIds: [module.id], useLLM: false });
    expect(decision.selected.map(item => item.id)).toContain(module.id);
    expect(decision.errors).toEqual([]);
    const validation = await caller.ame.validateDecision({ decisionId: decision.decisionId });
    expect(["PASSED", "PASSED_WITH_WARNINGS"]).toContain(validation.status);
    const compilation = await caller.ame.compile({ decisionId: decision.decisionId });
    expect(compilation.output).toContain("OBJECTIVE:");
    expect(compilation.output).not.toMatch(/video generated|vídeo gerado/i);
    const experiment = await caller.ame.createExperiment({ name: "Experimento 01 — especificação TikTok", objectiveId: objective.id, contextId: context.id, decisionId: decision.decisionId, hypothesis: "Knowledge e Constraints produzem especificação contínua e de terceira pessoa.", output: compilation.output, metricResults: [{ metricId: retention.id, observed: "0.82" }, { metricId: clarity.id, observed: "0.40" }], constraintResults: [{ constraintId: constraint.id, passed: true }], problems: [], conclusion: "Validade estrutural sem prova audiovisual.", status: "PASSED" });
    const analyzed = await caller.ame.analyzeExperiment({ experimentId: experiment.id, analysis: "Comparação semântica registrada.", observations: "Nenhum vídeo gerado; observações estruturadas do ciclo.", metricResults: [{ metricId: retention.id, observed: "0.82" }, { metricId: clarity.id, observed: "0.40" }], createCandidate: true });
    expect(analyzed.metricResults).toHaveLength(2);
    expect(analyzed.metricComparison).toEqual(expect.arrayContaining([
      expect.objectContaining({ metricId: retention.id, achieved: true }),
      expect.objectContaining({ metricId: clarity.id, achieved: false }),
    ]));
    const validated = await caller.ame.validateKnowledge({ knowledgeId: analyzed.candidateKnowledgeId!, status: "VALIDATED", reason: "Revisão estrutural do Experimento 01.", confidence: "0.70" });
    expect(validated.status).toBe("VALIDATED");
    const reused = await caller.ame.decide({ contextId: context.id, selectedModuleIds: [module.id], useLLM: false });
    expect(reused.authorizedKnowledge.some(item => item.id === analyzed.candidateKnowledgeId)).toBe(true);
    expect(reused.selected.map(item => item.id)).toEqual(decision.selected.map(item => item.id));
  });
});
