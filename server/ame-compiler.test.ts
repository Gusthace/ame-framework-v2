import { describe, expect, it } from "vitest";
import { assertCompilerGate } from "../shared/ame-compiler";

describe("AME compiler gate", () => {
  it("blocks compilation without a Rule Validation", () => {
    expect(() => assertCompilerGate(undefined)).toThrow("Compiler bloqueado: a Decision ainda não possui Rule Validation");
  });

  it("blocks FAILED validation", () => {
    expect(() => assertCompilerGate("FAILED")).toThrow("Compiler bloqueado: Rule Validation FAILED");
  });

  it("allows only PASSED and PASSED_WITH_WARNINGS", () => {
    expect(assertCompilerGate("PASSED")).toEqual({ allowed: true, status: "PASSED" });
    expect(assertCompilerGate("PASSED_WITH_WARNINGS")).toEqual({ allowed: true, status: "PASSED_WITH_WARNINGS" });
  });
});
