import { AME_LIBRARY_CATEGORIES } from "./ame-contracts";

export type EngineModule = {
  id: number;
  name: string;
  category?: string;
  description?: string;
  confidence: string | number;
  requiredDependencies?: unknown;
  optionalDependencies?: unknown;
  compatibleWith?: unknown;
  incompatibleWith?: unknown;
  constraints?: unknown;
  knowledgeIds?: unknown;
};

export type EngineConstraint = {
  id?: number;
  name?: string;
  description?: string;
  type?: string;
  validationRule?: string | null;
};

export type EngineContext = {
  name?: string;
  platform?: string | null;
  format?: string | null;
  duration?: string | null;
  style?: string | null;
  additionalConditions?: unknown;
  constraints?: EngineConstraint[];
};

export type EngineObjective = {
  name?: string;
  description?: string;
  desiredOutcome?: string;
};

export type AuthorizedKnowledge = {
  id: number;
  principle?: string;
  description?: string;
  confidence: string | number;
  relatedModuleIds?: unknown;
};

const asNumbers = (value: unknown) => Array.isArray(value) ? value.map(Number).filter(Number.isFinite) : [];
const asText = (value: unknown) => String(value ?? "").toLowerCase();
const normalize = (value: unknown) => asText(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function violatesContextConstraint(module: EngineModule, constraint: EngineConstraint) {
  if (constraint.type !== "hard") return false;
  const constraintText = normalize([constraint.name, constraint.description, constraint.validationRule].join(" "));
  const moduleText = normalize([module.name, module.description, module.category].join(" "));
  const firstPersonRule = /(terceira pessoa|nao.*primeira pessoa|sem.*primeira pessoa|third person|no.*first person)/.test(constraintText);
  const firstPersonModule = /(primeira pessoa|first person|pov)/.test(moduleText);
  return firstPersonRule && firstPersonModule;
}

export function validateComposition(modules: EngineModule[], context?: EngineContext) {
  const selectedIds = modules.map(module => module.id);
  const errors: string[] = [];
  if (!modules.length) errors.push("Nenhum módulo compatível foi selecionado para o Context.");
  const warnings: string[] = [];
  for (const module of modules) {
    for (const dependency of asNumbers(module.requiredDependencies)) {
      if (!selectedIds.includes(dependency)) errors.push(`${module.name} exige o módulo #${dependency}`);
    }
    for (const conflict of asNumbers(module.incompatibleWith)) {
      if (selectedIds.includes(conflict)) errors.push(`${module.name} é incompatível com o módulo #${conflict}`);
    }
    for (const constraint of context?.constraints ?? []) {
      if (violatesContextConstraint(module, constraint)) errors.push(`${module.name} viola a Constraint hard #${constraint.id ?? "?"}: ${constraint.name ?? "regra contextual"}`);
    }
    if (Number(module.confidence) < 0.45) warnings.push(`${module.name} possui confiança baixa (${module.confidence})`);
  }
  return {
    errors,
    warnings,
    status: errors.length ? "FAILED" : warnings.length ? "PASSED_WITH_WARNINGS" : "PASSED",
  } as const;
}

function scoreModule(module: EngineModule, context: EngineContext, objective: EngineObjective | undefined, authorizedKnowledge: AuthorizedKnowledge[]) {
  const searchable = [module.name, module.category, module.description, context.name, context.style, context.platform, context.format, objective?.name, objective?.description, objective?.desiredOutcome].map(asText).join(" ");
  let score = Number(module.confidence) || 0;
  const knowledgeForModule = authorizedKnowledge.filter(item => asNumbers(item.relatedModuleIds).includes(module.id) || asText(item.description).includes(asText(module.name)) || asText(item.description).includes(asText(module.category)));
  score += knowledgeForModule.reduce((sum, item) => sum + (Number(item.confidence) || 0) * 0.25, 0);
  if (context.style && searchable.includes(asText(context.style))) score += 0.25;
  if (context.platform && searchable.includes(asText(context.platform))) score += 0.15;
  if (objective?.desiredOutcome && searchable.includes(asText(objective.desiredOutcome))) score += 0.15;
  if (module.category && ["world", "motion", "camera"].includes(asText(module.category))) score += 0.05;
  return { score, knowledgeForModule };
}

export function selectDeterministicModulesWithReasons(modules: EngineModule[], options: { requestedIds?: number[]; context?: EngineContext; objective?: EngineObjective; authorizedKnowledge?: AuthorizedKnowledge[]; maxModules?: number } = {}) {
  const requestedIds = options.requestedIds ?? [];
  const context = options.context ?? {};
  const objective = options.objective;
  const authorizedKnowledge = options.authorizedKnowledge ?? [];
  const pool = requestedIds.length ? modules.filter(module => requestedIds.includes(module.id)) : modules;
  const ranked = pool.map(module => ({ module, ...scoreModule(module, context, objective, authorizedKnowledge) })).sort((a, b) => b.score - a.score || a.module.id - b.module.id);
  const selected: EngineModule[] = [];
  const reasons: Array<{ moduleId: number; moduleName: string; reason: string; score: number; supportingKnowledgeIds: number[] }> = [];
  const maxModules = options.maxModules ?? 4;

  for (const candidate of ranked) {
    if (selected.length >= maxModules) break;
    const dependencyIds = asNumbers(candidate.module.requiredDependencies);
    const missingDependency = dependencyIds.some(id => !pool.some(module => module.id === id));
    const conflictsSelected = asNumbers(candidate.module.incompatibleWith).filter(id => selected.some(module => module.id === id));
    const compatibilityIds = asNumbers(candidate.module.compatibleWith);
    const hasNoAvailableCompatibility = compatibilityIds.length > 0 && !compatibilityIds.some(id => pool.some(module => module.id === id));
    const hasCompatibilityConflict = compatibilityIds.length > 0 && selected.length > 0 && !selected.some(module => compatibilityIds.includes(module.id));
    const hardConstraintConflict = (context.constraints ?? []).find(constraint => violatesContextConstraint(candidate.module, constraint));
    if (missingDependency || conflictsSelected.length || hasNoAvailableCompatibility || hasCompatibilityConflict || hardConstraintConflict) continue;
    selected.push(candidate.module);
    const knowledgeIds = candidate.knowledgeForModule.map(item => item.id);
    const basis = [
      `score determinístico ${candidate.score.toFixed(3)}`,
      `contexto ${context.name ?? "não nomeado"}`,
      `objetivo ${objective?.name ?? "não informado"}`,
      knowledgeIds.length ? `conhecimento VALIDATED #${knowledgeIds.join(", #")}` : "sem Knowledge VALIDATED diretamente relacionado",
      `dependencies ${dependencyIds.length ? `presentes #${dependencyIds.join(", #")}` : "sem dependências obrigatórias"}`,
      "sem conflito com Constraints hard contextuais",
    ];
    reasons.push({ moduleId: candidate.module.id, moduleName: candidate.module.name, reason: `Selecionado por ${basis.join("; ")}.`, score: candidate.score, supportingKnowledgeIds: knowledgeIds });
  }
  return { selected, reasons };
}

export function selectDeterministicModules(modules: EngineModule[], requestedIds: number[] = [], options: Omit<Parameters<typeof selectDeterministicModulesWithReasons>[1], "requestedIds"> = {}) {
  return selectDeterministicModulesWithReasons(modules, { ...options, requestedIds }).selected;
}

export { AME_LIBRARY_CATEGORIES };
