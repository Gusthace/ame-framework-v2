export type MetricDefinition = { id: number; name: string; target?: string | null };
export type MetricResult = { metricId?: number; metricName?: string; target?: string; observed?: string | number };

export type MetricComparison = {
  metricId: number;
  metricName: string;
  target: string;
  observed: string;
  operator: string;
  achieved: boolean;
};

function parseTarget(target?: string | null) {
  const raw = String(target ?? "").trim();
  const match = raw.match(/^(>=|<=|>|<|=|==)\s*(-?\d+(?:\.\d+)?)$/);
  if (!match) return { operator: "defined", threshold: undefined as number | undefined };
  return { operator: match[1]!, threshold: Number(match[2]) };
}

function evaluate(operator: string, threshold: number | undefined, observed: number | undefined) {
  if (threshold === undefined || observed === undefined || Number.isNaN(observed)) return false;
  if (operator === ">=") return observed >= threshold;
  if (operator === "<=") return observed <= threshold;
  if (operator === ">") return observed > threshold;
  if (operator === "<") return observed < threshold;
  if (operator === "=" || operator === "==") return observed === threshold;
  return false;
}

export function compareMetrics(metrics: MetricDefinition[], results: MetricResult[]): MetricComparison[] {
  return metrics.map(metric => {
    const result = results.find(item => item.metricId === metric.id || item.metricName === metric.name);
    const target = metric.target ?? "defined";
    const parsed = parseTarget(target);
    const observed = result?.observed === undefined ? "not observed" : String(result.observed);
    const observedNumber = result?.observed === undefined ? undefined : Number(result.observed);
    return {
      metricId: metric.id,
      metricName: metric.name,
      target,
      observed,
      operator: parsed.operator,
      achieved: evaluate(parsed.operator, parsed.threshold, observedNumber),
    };
  });
}
