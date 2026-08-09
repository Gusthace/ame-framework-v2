import { describe, expect, it } from "vitest";
import { selectDeterministicModulesWithReasons, validateComposition } from "../shared/ame-engine";

describe("AME engine", () => {
  it("selects deterministically using context, objective, knowledge and confidence", () => {
    const result = selectDeterministicModulesWithReasons([
      { id: 1, name: "Generic Module", category: "World", description: "Generic", confidence: "0.60" },
      { id: 2, name: "Cyberpunk Neon World", category: "World", description: "Cyberpunk neon world for TikTok", confidence: "0.82" },
      { id: 3, name: "Slow Walk", category: "Motion", description: "Slow readable motion", confidence: "0.78", knowledgeIds: [10] },
      { id: 4, name: "Conflicting Camera", category: "Camera", description: "Conflicts with module #3", confidence: "0.90", incompatibleWith: [3] },
    ], {
      context: { name: "TikTok cyberpunk", platform: "TikTok", style: "Cyberpunk neon" },
      objective: { name: "Create coherent cyberpunk composition", desiredOutcome: "Cyberpunk neon world" },
      authorizedKnowledge: [{ id: 10, description: "Slow Walk is validated for readable motion", confidence: "0.84", relatedModuleIds: [3] }],
      maxModules: 2,
    });
    expect(result.selected.map(module => module.id)).toEqual([3, 2]);
    expect(result.reasons).toHaveLength(2);
    expect(result.reasons[0]?.reason).toContain("score determinístico");
    expect(result.reasons.some(reason => reason.supportingKnowledgeIds.includes(10))).toBe(true);
  });

  it("honors requested modules but skips candidates with missing dependencies or selected conflicts", () => {
    const result = selectDeterministicModulesWithReasons([
      { id: 1, name: "Camera", confidence: "0.8", requiredDependencies: [2] },
      { id: 2, name: "World", confidence: "0.8" },
      { id: 3, name: "Conflict", confidence: "0.9", incompatibleWith: [2] },
    ], { requestedIds: [1, 3], maxModules: 4 });
    expect(result.selected.map(module => module.id)).toEqual([3]);
  });

  it("requires explicit compatibility with the selected set when compatibleWith is declared", () => {
    const result = selectDeterministicModulesWithReasons([
      { id: 1, name: "World", confidence: "0.9" },
      { id: 2, name: "Compatible Camera", confidence: "0.8", compatibleWith: [1] },
      { id: 3, name: "Isolated Camera", confidence: "0.95", compatibleWith: [99] },
    ], { requestedIds: [1, 2, 3], maxModules: 3 });
    expect(result.selected.map(module => module.id)).toEqual([1, 2]);
  });

  it("blocks missing dependencies and incompatible combinations", () => {
    const result = validateComposition([
      { id: 1, name: "Camera", confidence: "0.8", requiredDependencies: [2], incompatibleWith: [3] },
      { id: 3, name: "Conflicting Module", confidence: "0.8" },
    ]);
    expect(result.status).toBe("FAILED");
    expect(result.errors).toEqual(expect.arrayContaining([
      "Camera exige o módulo #2",
      "Camera é incompatível com o módulo #3",
    ]));
  });

  it("keeps low confidence as an explicit warning when no blocking error exists", () => {
    const result = validateComposition([{ id: 1, name: "Atmosphere", confidence: "0.3" }]);
    expect(result.status).toBe("PASSED_WITH_WARNINGS");
    expect(result.warnings[0]).toContain("confiança baixa");
  });
});
