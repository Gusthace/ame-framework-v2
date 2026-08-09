export function evolveConfidence(previous: number, status: string, requested?: number) {
  const next = requested !== undefined ? requested : status === "VALIDATED" ? Math.max(previous, 0.7) : previous;
  return Math.max(0, Math.min(1, next));
}
