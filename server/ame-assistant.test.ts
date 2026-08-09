import { describe, expect, it } from "vitest";
import { deterministicAssistantNote } from "../shared/ame-assistant";

describe("AME assistant fallback", () => {
  it("produces a traceable deterministic note without inventing knowledge", () => {
    const note = deterministicAssistantNote(2);
    expect(note).toContain("Fallback determinístico");
    expect(note).toContain("Knowledge autorizado: 2");
    expect(note).toContain("regras declaradas");
  });
});
