import { describe, expect, it } from "vitest";
import { compareMetrics } from "../shared/ame-analytics";

describe("AME analytics metric comparison", () => {
  it("marks >= 0.75 as achieved for observed 0.82 and not achieved for 0.40", () => {
    const achieved = compareMetrics([{ id: 1, name: "Clareza", target: ">= 0.75" }], [{ metricId: 1, observed: "0.82" }])[0];
    expect(achieved).toMatchObject({ target: ">= 0.75", observed: "0.82", operator: ">=", achieved: true });

    const failed = compareMetrics([{ id: 1, name: "Clareza", target: ">= 0.75" }], [{ metricId: 1, observed: "0.40" }])[0];
    expect(failed).toMatchObject({ target: ">= 0.75", observed: "0.40", operator: ">=", achieved: false });
  });

  it("supports <=, >, < and equality operators", () => {
    const result = compareMetrics([
      { id: 1, name: "A", target: "<= 10" },
      { id: 2, name: "B", target: "> 0.5" },
      { id: 3, name: "C", target: "< 1" },
      { id: 4, name: "D", target: "= 3" },
    ], [
      { metricId: 1, observed: 10 },
      { metricId: 2, observed: 0.5 },
      { metricId: 3, observed: 0.9 },
      { metricId: 4, observed: 3 },
    ]);
    expect(result.map(item => item.achieved)).toEqual([true, false, true, true]);
  });

  it("does not mark a metric achieved only because an observation exists", () => {
    const result = compareMetrics([{ id: 1, name: "Coerência", target: ">= 0.75" }], [{ metricId: 1, observed: "0.40" }])[0];
    expect(result).toMatchObject({ observed: "0.40", operator: ">=", achieved: false });
  });

  it("marks an absent observation as not achieved", () => {
    const result = compareMetrics([{ id: 1, name: "Coerência", target: ">= 0.75" }], [])[0];
    expect(result).toMatchObject({ observed: "not observed", operator: ">=", achieved: false });
  });
});
