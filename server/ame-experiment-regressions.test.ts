import { describe, expect, it } from "vitest";
import { selectDeterministicModulesWithReasons, validateComposition } from "../shared/ame-engine";
import { compareMetrics } from "../shared/ame-analytics";
import { assertCompilerGate } from "../shared/ame-compiler";

describe("Experiment 01 operational regressions", () => {
  const modules = [
    { id: 1, name: "Third Person Dance", category: "Camera", description: "Third person camera", confidence: "0.80", requiredDependencies: [], optionalDependencies: [], compatibleWith: [], incompatibleWith: [], constraints: [], knowledgeIds: [] },
    { id: 2, name: "Smooth First Person", category: "Camera", description: "First person POV camera", confidence: "0.95", requiredDependencies: [], optionalDependencies: [], compatibleWith: [], incompatibleWith: [], constraints: [], knowledgeIds: [] },
  ];
  const context = { name: "TikTok vertical", platform: "TikTok", format: "vertical", constraints: [{ id: 10, name: "Terceira pessoa", description: "Não iniciar em primeira pessoa", type: "hard", validationRule: "No first person start" }] };

  it("excludes a first-person module under a third-person hard constraint", () => {
    const result = selectDeterministicModulesWithReasons(modules, { context, maxModules: 4 });
    expect(result.selected.map(module => module.id)).toEqual([1]);
    expect(result.selected.map(module => module.name)).not.toContain("Smooth First Person");
    expect(result.reasons[0]?.reason).toContain("sem conflito com Constraints hard contextuais");
  });

  it("fails validation when a forbidden first-person module is explicitly selected", () => {
    const result = validateComposition([modules[1]!], context);
    expect(result.status).toBe("FAILED");
    expect(result.errors.join(" ")).toContain("Smooth First Person");
  });

  it("blocks the compiler after a hard-constraint validation failure", () => {
    const validation = validateComposition([modules[1]!], context);
    expect(validation.status).toBe("FAILED");
    expect(() => assertCompilerGate(validation.status)).toThrow("Compiler bloqueado: Rule Validation FAILED");
  });

  it("evaluates each observed metric semantically", () => {
    const result = compareMetrics([
      { id: 1, name: "Retenção", target: ">= 0.75" },
      { id: 2, name: "Clareza", target: ">= 0.75" },
    ], [
      { metricId: 1, observed: "0.82" },
      { metricId: 2, observed: "0.40" },
    ]);
    expect(result).toEqual([
      expect.objectContaining({ metricId: 1, target: ">= 0.75", observed: "0.82", operator: ">=", achieved: true }),
      expect.objectContaining({ metricId: 2, target: ">= 0.75", observed: "0.40", operator: ">=", achieved: false }),
    ]);
  });
});
