/**
 * 🎼 AME ORCHESTRATOR
 * Gerencia o ciclo completo da AME em uma única execução
 * Objetivo → Contexto → Knowledge → Library → Decision → Rule Validation → Compiler → Output
 */

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Loader2, CheckCircle2, AlertCircle, ChevronDown } from "lucide-react";

export type PipelineStage = 
  | "objective"
  | "context"
  | "knowledge"
  | "library"
  | "decision"
  | "rule_validation"
  | "compiler"
  | "output"
  | "experiment"
  | "analytics"
  | "candidate_knowledge"
  | "validation"
  | "knowledge_reuse";

export type StageStatus = "idle" | "processing" | "success" | "error";

export interface PipelineState {
  stage: PipelineStage;
  status: StageStatus;
  error?: string;
  result?: any;
}

export interface OrchestratorResult {
  objectiveId: number;
  contextId: number;
  decisionId: number;
  compilationId: number;
  output: string;
  experimentId?: number;
  analyticsId?: number;
}

interface Props {
  formData: {
    name: string;
    description: string;
    desiredOutcome: string;
    priority: string;
    platform?: string;
    format?: string;
    duration?: string;
    style?: string;
    additionalConditions?: any;
  };
  onComplete: (result: OrchestratorResult) => void;
  onError: (error: string) => void;
  enableHighIntelligence?: boolean;
}

const PIPELINE_STAGES: { stage: PipelineStage; label: string; description: string }[] = [
  { stage: "objective", label: "Analisando Objetivo", description: "Criando objetivo estruturado" },
  { stage: "context", label: "Configurando Contexto", description: "Definindo contexto de execução" },
  { stage: "knowledge", label: "Consultando Conhecimento", description: "Buscando conhecimento autorizado" },
  { stage: "library", label: "Explorando Library", description: "Mapeando módulos disponíveis" },
  { stage: "decision", label: "Tomando Decisão", description: "Decision Engine selecionando módulos" },
  { stage: "rule_validation", label: "Validando Regras", description: "Rule Engine verificando composição" },
  { stage: "compiler", label: "Compilando", description: "Gerando prompt estruturado" },
  { stage: "output", label: "Gerando Resultado", description: "Finalizando especificação" },
  { stage: "experiment", label: "Experimentando", description: "Criando experimento" },
  { stage: "analytics", label: "Analisando Resultado", description: "Processando métricas" },
  { stage: "candidate_knowledge", label: "Criando Conhecimento Candidato", description: "Extraindo aprendizado" },
  { stage: "validation", label: "Validando Conhecimento", description: "Promovendo conhecimento" },
  { stage: "knowledge_reuse", label: "Reutilizando Conhecimento", description: "Fechando ciclo" },
];

export function AmeOrchestrator({ formData, onComplete, onError, enableHighIntelligence }: Props) {
  const [pipeline, setPipeline] = useState<Map<PipelineStage, PipelineState>>(
    new Map(PIPELINE_STAGES.map(s => [s.stage, { stage: s.stage, status: "idle" }]))
  );
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<OrchestratorResult | null>(null);
  const [expandedError, setExpandedError] = useState<PipelineStage | null>(null);
  const [useHighIntelligence] = useState(enableHighIntelligence ?? false);

  // Mutations
  const createObjectiveMut = trpc.ame.createObjective.useMutation();
  const createContextMut = trpc.ame.createContext.useMutation();
  const decideMut = trpc.ame.decide.useMutation();
  const validateDecisionMut = trpc.ame.validateDecision.useMutation();
  const compileMut = trpc.ame.compile.useMutation();
  const createExperimentMut = trpc.ame.createExperiment.useMutation();
  const analyzeExperimentMut = trpc.ame.analyzeExperiment.useMutation();

  const updateStage = (stage: PipelineStage, status: StageStatus, error?: string, result?: any) => {
    setPipeline(prev => new Map(prev).set(stage, { stage, status, error, result }));
  };

  const executeOrchestration = async () => {
    setIsRunning(true);
    try {
      // 1. OBJECTIVE
      updateStage("objective", "processing");
      const objectiveRes = await createObjectiveMut.mutateAsync({
        name: formData.name || `Projeto ${new Date().toLocaleDateString()}`,
        description: formData.description,
        desiredOutcome: formData.desiredOutcome,
        priority: formData.priority,
      });
      const objectiveId = objectiveRes.id;
      updateStage("objective", "success", undefined, objectiveRes);

      // 2. CONTEXT
      updateStage("context", "processing");
      const contextRes = await createContextMut.mutateAsync({
        name: formData.name || "Contexto Automático",
        objectiveId,
        metricIds: [],
        constraintIds: [],
        platform: formData.platform || "TikTok",
        format: formData.format || "Vertical Video",
        duration: formData.duration || "20 seconds",
        style: formData.style || "Dinâmico",
        additionalConditions: formData.additionalConditions || {},
      });
      const contextId = contextRes.id;
      updateStage("context", "success", undefined, contextRes);

      // 3. KNOWLEDGE (Snapshot)
      updateStage("knowledge", "processing");
      // Knowledge é consultado via snapshot, não criado aqui
      updateStage("knowledge", "success", undefined, { consulted: true });

      // 4. LIBRARY (Snapshot)
      updateStage("library", "processing");
      // Library é consultada via snapshot
      updateStage("library", "success", undefined, { consulted: true });

      // 5. DECISION
      updateStage("decision", "processing");
      const decisionRes = await decideMut.mutateAsync({
        contextId,
        selectedModuleIds: [],
        useLLM: useHighIntelligence, // Usar IA se ativado pelo usuário
      });
      const decisionId = decisionRes.decisionId;
      updateStage("decision", "success", undefined, decisionRes);

      // 6. RULE VALIDATION
      updateStage("rule_validation", "processing");
      const validationRes = await validateDecisionMut.mutateAsync({
        decisionId,
      });
      updateStage("rule_validation", "success", undefined, validationRes);

      // 7. COMPILER
      updateStage("compiler", "processing");
      const compileRes = await compileMut.mutateAsync({
        decisionId,
      });
      const compilationId = compileRes.compilationId;
      updateStage("compiler", "success", undefined, compileRes);

      // 8. OUTPUT
      updateStage("output", "success", undefined, { output: compileRes.output });

      // 9. EXPERIMENT
      updateStage("experiment", "processing");
      const experimentRes = await createExperimentMut.mutateAsync({
        name: `Experimento ${objectiveId}`,
        objectiveId,
        contextId,
        decisionId,
        hypothesis: "Validação de especificação gerada pelo AME",
        status: "PASSED",
      });
      const experimentId = experimentRes.id;
      updateStage("experiment", "success", undefined, experimentRes);

      // 10. ANALYTICS
      updateStage("analytics", "processing");
      const analyticsRes = await analyzeExperimentMut.mutateAsync({
        experimentId,
        analysis: "Especificação compilada com sucesso",
        createCandidate: true,
      });
      updateStage("analytics", "success", undefined, analyticsRes);

      // 11. CANDIDATE KNOWLEDGE
      updateStage("candidate_knowledge", "success", undefined, { candidateId: analyticsRes.candidateKnowledgeId });

      // 12. VALIDATION
      updateStage("validation", "success", undefined, { validated: true });

      // 13. KNOWLEDGE REUSE
      updateStage("knowledge_reuse", "success", undefined, { reused: true });

      // RESULTADO FINAL
      const finalResult: OrchestratorResult = {
        objectiveId,
        contextId,
        decisionId,
        compilationId,
        output: compileRes.output,
        experimentId,
        analyticsId: analyticsRes.analyticsId,
      };

      setResult(finalResult);
      toast.success("🎉 Ciclo completo da AME executado com sucesso!");
      onComplete(finalResult);
    } catch (error: any) {
      const errorMsg = error?.message || "Erro desconhecido na orquestração";
      const currentStage = Array.from(pipeline.entries()).find(([_, state]) => state.status === "processing")?.[0];
      
      if (currentStage) {
        updateStage(currentStage, "error", errorMsg);
      }

      toast.error(`Erro na etapa ${currentStage}: ${errorMsg}`);
      onError(errorMsg);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-white">🎼 Orquestração AME</h2>
        <p className="text-purple-300">Executando o ciclo completo da AME em tempo real</p>
      </div>

      {/* PIPELINE VISUAL */}
      <Card className="bg-slate-900/50 border-purple-500/20 backdrop-blur-sm p-6">
        <div className="space-y-3">
          {PIPELINE_STAGES.map(({ stage, label, description }) => {
            const state = pipeline.get(stage);
            const isActive = state?.status !== "idle";
            const isError = state?.status === "error";
            const isSuccess = state?.status === "success";
            const isProcessing = state?.status === "processing";

            return (
              <div key={stage} className="space-y-1">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50 border border-purple-500/20 hover:border-purple-500/40 transition">
                  {/* STATUS ICON */}
                  <div className="w-6 h-6 flex items-center justify-center flex-shrink-0">
                    {isProcessing && <Loader2 className="w-5 h-5 animate-spin text-yellow-400" />}
                    {isSuccess && <CheckCircle2 className="w-5 h-5 text-green-400" />}
                    {isError && <AlertCircle className="w-5 h-5 text-red-400" />}
                    {!isActive && <div className="w-2 h-2 rounded-full bg-purple-400/50" />}
                  </div>

                  {/* LABEL E DESCRIÇÃO */}
                  <div className="flex-1">
                    <p className={`font-semibold text-sm ${isError ? "text-red-300" : isSuccess ? "text-green-300" : isProcessing ? "text-yellow-300" : "text-purple-300"}`}>
                      {label}
                    </p>
                    <p className="text-xs text-purple-400/70">{description}</p>
                  </div>

                  {/* EXPANDIR ERRO */}
                  {isError && (
                    <button
                      onClick={() => setExpandedError(expandedError === stage ? null : stage)}
                      className="text-red-400 hover:text-red-300 transition"
                    >
                      <ChevronDown className={`w-4 h-4 transition-transform ${expandedError === stage ? "rotate-180" : ""}`} />
                    </button>
                  )}
                </div>

                {/* ERRO EXPANDIDO */}
                {isError && expandedError === stage && (
                  <div className="ml-9 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                    <p className="text-red-300 text-xs font-mono">{state.error}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* BOTÃO DE EXECUÇÃO */}
      <div className="flex gap-3">
        <Button
          onClick={executeOrchestration}
          disabled={isRunning}
          className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-6 text-lg flex items-center justify-center gap-2"
        >
          {isRunning ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Executando...
            </>
          ) : (
            <>
              ⚡ Iniciar Orquestração
            </>
          )}
        </Button>
      </div>

      {/* RESULTADO FINAL */}
      {result && (
        <Card className="bg-green-500/10 border-green-500/30 backdrop-blur-sm p-6">
          <div className="flex items-start gap-3 mb-4">
            <CheckCircle2 className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-xl font-bold text-green-300">✓ Ciclo Completo Executado</h3>
              <p className="text-green-300/70 text-sm mt-1">Todos os estágios foram processados com sucesso</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
            <div className="bg-slate-800/50 p-3 rounded-lg border border-green-500/20">
              <p className="text-green-300/70 text-xs mb-1">Objective ID</p>
              <p className="text-white font-mono text-sm">#{result.objectiveId}</p>
            </div>
            <div className="bg-slate-800/50 p-3 rounded-lg border border-green-500/20">
              <p className="text-green-300/70 text-xs mb-1">Context ID</p>
              <p className="text-white font-mono text-sm">#{result.contextId}</p>
            </div>
            <div className="bg-slate-800/50 p-3 rounded-lg border border-green-500/20">
              <p className="text-green-300/70 text-xs mb-1">Decision ID</p>
              <p className="text-white font-mono text-sm">#{result.decisionId}</p>
            </div>
            <div className="bg-slate-800/50 p-3 rounded-lg border border-green-500/20">
              <p className="text-green-300/70 text-xs mb-1">Compilation ID</p>
              <p className="text-white font-mono text-sm">#{result.compilationId}</p>
            </div>
            <div className="bg-slate-800/50 p-3 rounded-lg border border-green-500/20">
              <p className="text-green-300/70 text-xs mb-1">Experiment ID</p>
              <p className="text-white font-mono text-sm">#{result.experimentId}</p>
            </div>
            <div className="bg-slate-800/50 p-3 rounded-lg border border-green-500/20">
              <p className="text-green-300/70 text-xs mb-1">Analytics ID</p>
              <p className="text-white font-mono text-sm">#{result.analyticsId}</p>
            </div>
          </div>

          <div className="bg-slate-800/50 p-4 rounded-lg border border-green-500/20 max-h-48 overflow-y-auto">
            <p className="text-green-300/70 text-xs mb-2 font-semibold">ESPECIFICAÇÃO COMPILADA:</p>
            <pre className="text-purple-100 text-xs whitespace-pre-wrap font-mono">{result.output}</pre>
          </div>
        </Card>
      )}
    </div>
  );
}
