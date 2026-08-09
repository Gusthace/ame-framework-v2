import { describe, expect, it } from "vitest";
import { evolveConfidence } from "../shared/ame-confidence";

describe("AME confidence policy", () => {
  it("promotes validated knowledge to at least 0.70 and preserves higher confidence", () => {
    expect(evolveConfidence(0.5, "VALIDATED")).toBe(0.7);
    expect(evolveConfidence(0.84, "VALIDATED")).toBe(0.84);
  });

  it("records no artificial increase for non-validation states and clamps overrides", () => {
    expect(evolveConfidence(0.5, "UNDER_REVIEW")).toBe(0.5);
    expect(evolveConfidence(0.5, "VALIDATED", 1.4)).toBe(1);
    expect(evolveConfidence(0.5, "VALIDATED", -0.2)).toBe(0);
  });
});
