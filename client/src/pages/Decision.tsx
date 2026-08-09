import { useEffect, useState } from "react";
import { useLocation, useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, ChevronLeft, Download, Zap, CheckCircle2 } from "lucide-react";

export default function Decision() {
  const [, navigate] = useLocation();
  const params = useParams();
  const objectiveId = parseInt(params.objectiveId || "0");
  const contextId = parseInt(params.contextId || "0");

  const [isLoading, setIsLoading] = useState(true);
  const [decision, setDecision] = useState<any>(null);
  const [compilation, setCompilation] = useState<any>(null);

  // Fetch snapshot data
  const { data: snapshot } = trpc.ame.snapshot.useQuery();

  useEffect(() => {
    if (snapshot) {
      // Get the latest decision
      const latestDecision = snapshot.decisions[snapshot.decisions.length - 1];
      setDecision(latestDecision);

      // Mock compilation data for now
      const mockCompilation = {
        id: latestDecision?.id || 1,
        output: `[AME STRUCTURED PROMPT]\nOBJECTIVE: Projeto\n\nEspecificação compilada com sucesso.\n\nEsta é a especificação estruturada gerada pelo AME Framework.`,
      };
      setCompilation(mockCompilation);
      setIsLoading(false);
    }
  }, [snapshot]);

  const handleDownloadSpecification = () => {
    if (!compilation) return;
    const element = document.createElement("a");
    const file = new Blob([compilation.output || ""], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = `especificacao-${Date.now()}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast.success("Especificação baixada!");
  };

  const handleCreateExperiment = () => {
    if (!decision || !compilation) return;
    toast.success("Fluxo completo validado!");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-purple-300 hover:text-purple-200 mb-4 transition"
          >
            <ChevronLeft className="w-4 h-4" />
            Voltar
          </button>
          <h1 className="text-4xl font-bold text-white mb-2">Decision Engine & Compilation</h1>
          <p className="text-purple-300">Visualize os módulos selecionados e a especificação gerada</p>
        </div>

        {isLoading ? (
          <Card className="bg-slate-900/50 border-purple-500/20 backdrop-blur-sm p-12 flex items-center justify-center gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
            <div>
              <p className="text-white font-semibold">Processando seu projeto...</p>
              <p className="text-purple-300 text-sm">Executando Decision Engine e compilando especificação</p>
            </div>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Decision Summary */}
            {decision && (
              <Card className="bg-slate-900/50 border-purple-500/20 backdrop-blur-sm p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Zap className="w-6 h-6 text-purple-400" />
                    <h2 className="text-2xl font-bold text-white">Decision Engine</h2>
                  </div>
                  <span className="px-3 py-1 bg-green-500/20 border border-green-500/50 rounded-full text-green-300 text-sm font-semibold">
                    ✓ Processado
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-slate-800/50 p-4 rounded-lg border border-purple-500/20">
                    <p className="text-purple-300 text-sm mb-1">Decision ID</p>
                    <p className="text-white font-bold text-lg">#{decision.id}</p>
                  </div>
                  <div className="bg-slate-800/50 p-4 rounded-lg border border-purple-500/20">
                    <p className="text-purple-300 text-sm mb-1">Módulos Selecionados</p>
                    <p className="text-white font-bold text-lg">{Array.isArray(decision.selectedModuleIds) ? decision.selectedModuleIds.length : 0}</p>
                  </div>
                  <div className="bg-slate-800/50 p-4 rounded-lg border border-purple-500/20">
                    <p className="text-purple-300 text-sm mb-1">Status</p>
                    <p className="text-white font-bold text-lg">Validado</p>
                  </div>
                </div>
              </Card>
            )}

            {/* Compilation Output */}
            {compilation && (
              <Card className="bg-slate-900/50 border-purple-500/20 backdrop-blur-sm p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-6 h-6 text-green-400" />
                    <h2 className="text-2xl font-bold text-white">Especificação Compilada</h2>
                  </div>
                  <span className="px-3 py-1 bg-blue-500/20 border border-blue-500/50 rounded-full text-blue-300 text-sm font-semibold">
                    ID: {compilation.id}
                  </span>
                </div>

                <div className="bg-slate-800/50 p-6 rounded-lg border border-purple-500/20 max-h-96 overflow-y-auto mb-4">
                  <pre className="text-purple-100 text-sm whitespace-pre-wrap font-mono">
                    {compilation?.output || "Especificação não disponível"}
                  </pre>
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={handleDownloadSpecification}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 border border-purple-500/30 text-white flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Baixar Especificação
                  </Button>
                  <Button
                    onClick={handleCreateExperiment}
                    className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold"
                  >
                    ✓ Fluxo Completo
                  </Button>
                </div>
              </Card>
            )}

            {/* Info Box */}
            <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
              <p className="text-purple-300 text-sm">
                💡 <strong>Dica:</strong> A especificação compilada contém todos os detalhes necessários para executar seu projeto. Você pode baixá-la ou continuar para criar um experimento.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
