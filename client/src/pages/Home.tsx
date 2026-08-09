import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sparkles, Zap, BarChart3, Rocket } from "lucide-react";

export default function Home() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950">
      {/* Header */}
      <div className="border-b border-purple-500/20 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">AME Framework</h1>
          </div>
          <div className="text-sm text-purple-300">v2.0</div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-white mb-4">
            Gere Especificações Estruturadas
          </h2>
          <p className="text-xl text-purple-300 mb-8">
            Use o AME Framework para transformar objetivos em especificações detalhadas com Decision Engine, Rule Validation e Knowledge Reuse
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Button
              onClick={() => navigate("/create-objective")}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold px-8 py-6 text-lg flex items-center gap-2"
            >
              <Rocket className="w-5 h-5" />
              Começar Novo Projeto
            </Button>
            <Button
              onClick={() => navigate("/dashboard")}
              variant="outline"
              className="border-purple-500/30 text-white hover:bg-purple-500/10 font-semibold px-8 py-6 text-lg flex items-center gap-2"
            >
              <BarChart3 className="w-5 h-5" />
              Dashboard
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {/* Feature 1 */}
          <Card className="bg-slate-900/50 border-purple-500/20 backdrop-blur-sm p-6 hover:border-purple-500/40 transition">
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-4">
              <Sparkles className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-white font-semibold mb-2">Objetivo Estruturado</h3>
            <p className="text-purple-300 text-sm">
              Defina seu objetivo com descrição, resultado desejado e prioridade
            </p>
          </Card>

          {/* Feature 2 */}
          <Card className="bg-slate-900/50 border-purple-500/20 backdrop-blur-sm p-6 hover:border-purple-500/40 transition">
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-4">
              <Zap className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-white font-semibold mb-2">Decision Engine</h3>
            <p className="text-purple-300 text-sm">
              Seleção automática de módulos baseada em contexto e constraints
            </p>
          </Card>

          {/* Feature 3 */}
          <Card className="bg-slate-900/50 border-purple-500/20 backdrop-blur-sm p-6 hover:border-purple-500/40 transition">
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-4">
              <BarChart3 className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-white font-semibold mb-2">Rule Validation</h3>
            <p className="text-purple-300 text-sm">
              Validação de composição com constraints e compatibilidade
            </p>
          </Card>

          {/* Feature 4 */}
          <Card className="bg-slate-900/50 border-purple-500/20 backdrop-blur-sm p-6 hover:border-purple-500/40 transition">
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-4">
              <Rocket className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-white font-semibold mb-2">Knowledge Reuse</h3>
            <p className="text-purple-300 text-sm">
              Reutilização de conhecimento validado em futuras decisões
            </p>
          </Card>
        </div>

        {/* How It Works */}
        <div className="bg-slate-900/50 border border-purple-500/20 rounded-lg p-8 backdrop-blur-sm">
          <h3 className="text-2xl font-bold text-white mb-8">Como Funciona</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-lg">1</span>
              </div>
              <h4 className="text-white font-semibold mb-2">Objetivo</h4>
              <p className="text-purple-300 text-sm">Defina o que você quer criar</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-lg">2</span>
              </div>
              <h4 className="text-white font-semibold mb-2">Contexto</h4>
              <p className="text-purple-300 text-sm">Configure plataforma e estilo</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-lg">3</span>
              </div>
              <h4 className="text-white font-semibold mb-2">Decisão</h4>
              <p className="text-purple-300 text-sm">AME seleciona módulos</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-lg">4</span>
              </div>
              <h4 className="text-white font-semibold mb-2">Especificação</h4>
              <p className="text-purple-300 text-sm">Receba resultado estruturado</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-purple-500/20 backdrop-blur-sm mt-20">
        <div className="max-w-7xl mx-auto px-8 py-8 text-center text-purple-300 text-sm">
          <p>AME Framework v2.0 — Adaptive Modular Engine para geração de especificações estruturadas</p>
        </div>
      </div>
    </div>
  );
}
