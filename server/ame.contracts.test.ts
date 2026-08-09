import { describe, expect, it } from "vitest";
import { AME_KNOWLEDGE_STATUSES, AME_LIBRARY_CATEGORIES } from "@shared/ame-contracts";

describe("AME V1.1 contracts", () => {
  it("preserves the exact knowledge statuses required by the workflow", () => {
    expect(AME_KNOWLEDGE_STATUSES).toEqual([
      "CANDIDATE",
      "VALIDATED",
      "UNDER_REVIEW",
      "DEPRECATED",
      "REJECTED",
    ]);
  });

  it("preserves the exact Library categories required by the specification", () => {
    expect(AME_LIBRARY_CATEGORIES).toEqual([
      "World",
      "Motion",
      "Camera",
      "Character",
      "Lighting",
      "Atmosphere",
      "Story",
    ]);
  });
});
