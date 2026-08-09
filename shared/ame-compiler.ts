export type RuleValidationStatus = "FAILED" | "PASSED" | "PASSED_WITH_WARNINGS" | string;

export function assertCompilerGate(status: RuleValidationStatus | undefined) {
  if (!status) throw new Error("Compiler bloqueado: a Decision ainda não possui Rule Validation.");
  if (status !== "PASSED" && status !== "PASSED_WITH_WARNINGS") {
    throw new Error(`Compiler bloqueado: Rule Validation ${status}. Corrija a composição antes de compilar.`);
  }
  return { allowed: true as const, status };
}
