import { describe, expect, it } from "vitest";
import { compareMetrics } from "../shared/ame-analytics";
import { assertCompilerGate } from "../shared/ame-compiler";
import { selectDeterministicModulesWithReasons, validateComposition } from "../shared/ame-engine";
import { evolveConfidence } from "../shared/ame-confidence";

describe("AME V1 central cycle end-to-end", () => {
  it("propagates data and states from Objective through validated Knowledge reuse", () => {
    const objective = { id: 1, name: "Create coherent cyberpunk prompt", desiredOutcome: "Readable neon composition" };
    const metric = { id: 2, name: "Clarity", target: ">= 0.75" };
    const constraint = { id: 3, name: "No incompatible modules", type: "hard" as const };
    const context = { id: 4, name: "TikTok cyberpunk", objectiveId: objective.id, metricIds: [metric.id], constraintIds: [constraint.id], platform: "TikTok", style: "Cyberpunk neon" };
    expect(context.objectiveId).toBe(objective.id);
    expect(context.metricIds).toContain(metric.id);
    expect(context.constraintIds).toContain(constraint.id);

    const knowledge = { id: 5, status: "VALIDATED", confidence: "0.84", relatedModuleIds: [11, 12] };
    const library = [
      { id: 11, name: "Cyberpunk Neon World", category: "World", description: "Cyberpunk neon world", confidence: "0.82", knowledgeIds: [knowledge.id] },
      { id: 12, name: "Slow Walk", category: "Motion", description: "Slow readable motion", confidence: "0.78", knowledgeIds: [knowledge.id] },
      { id: 13, name: "Incompatible Camera", category: "Camera", description: "Alternative camera", confidence: "0.40", incompatibleWith: [12] },
    ];
    const selection = selectDeterministicModulesWithReasons(library, { context, objective, authorizedKnowledge: [knowledge], maxModules: 2 });
    expect(selection.selected.map(module => module.id)).toEqual([11, 12]);
    expect(selection.reasons.every(reason => reason.reason.length > 0)).toBe(true);
    expect(selection.reasons.every(reason => reason.supportingKnowledgeIds.includes(knowledge.id))).toBe(true);

    const decision = { id: 6, contextId: context.id, selectedModuleIds: selection.selected.map(module => module.id), knowledgeIds: [knowledge.id], justifications: selection.reasons };
    expect(decision.selectedModuleIds).toEqual([11, 12]);
    const ruleValidation = validateComposition(selection.selected);
    expect(ruleValidation.status).toBe("PASSED");
    expect(assertCompilerGate(ruleValidation.status).allowed).toBe(true);

    const output = `OBJECTIVE: ${objective.name}\nMODULES: ${selection.selected.map(module => module.name).join(", ")}\nTRACE: decision #${decision.id} → context #${context.id} → objective #${objective.id}`;
    expect(output).toContain(objective.name);
    expect(output).toContain("Cyberpunk Neon World");
    expect(output).toContain(`decision #${decision.id}`);

    const experiment = { id: 7, objectiveId: objective.id, contextId: context.id, decisionId: decision.id, output, metricResults: [{ metricId: metric.id, observed: "0.82" }] };
    expect(experiment.decisionId).toBe(decision.id);
    const analytics = compareMetrics([metric], experiment.metricResults);
    expect(analytics[0]).toMatchObject({ target: ">= 0.75", observed: "0.82", operator: ">=", achieved: true });

    const candidate = { id: 8, status: "CANDIDATE", sourceExperimentIds: [experiment.id], relatedModuleIds: decision.selectedModuleIds, description: "Neon contrast improved clarity", confidence: "0.5" };
    expect(candidate.sourceExperimentIds).toContain(experiment.id);
    const validatedCandidate = { ...candidate, status: "VALIDATED", confidence: String(evolveConfidence(Number(candidate.confidence), "VALIDATED")) };
    expect(validatedCandidate.status).toBe("VALIDATED");
    expect(Number(validatedCandidate.confidence)).toBe(0.7);

    const reuseSelection = selectDeterministicModulesWithReasons(library, { context, objective, authorizedKnowledge: [validatedCandidate], maxModules: 2 });
    expect(reuseSelection.selected.map(module => module.id)).toEqual(decision.selectedModuleIds);
    expect(reuseSelection.reasons.some(reason => reason.supportingKnowledgeIds.includes(validatedCandidate.id))).toBe(true);
  });
});
