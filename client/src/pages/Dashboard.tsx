import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from "recharts";
import { ChevronLeft, Zap, TrendingUp, CheckCircle2 } from "lucide-react";

export default function Dashboard() {
  const [, navigate] = useLocation();
  const [stats, setStats] = useState({
    totalExperiments: 0,
    successRate: 0,
    avgConfidence: 0,
    knowledgeItems: 0,
  });

  // Fetch snapshot data
  const { data: snapshot } = trpc.ame.snapshot.useQuery();

  useEffect(() => {
    if (snapshot) {
      const experiments = snapshot.experiments || [];
      const knowledge = snapshot.knowledge || [];
      const analytics = snapshot.analytics || [];

      const successCount = experiments.filter((e: any) => e.status === "PASSED").length;
      const successRate = experiments.length > 0 ? (successCount / experiments.length) * 100 : 0;

      const avgConfidence =
        knowledge.length > 0
          ? knowledge.reduce((sum: number, k: any) => sum + (parseFloat(k.confidence) || 0), 0) / knowledge.length
          : 0;

      setStats({
        totalExperiments: experiments.length,
        successRate: Math.round(successRate),
        avgConfidence: Math.round(avgConfidence * 100),
        knowledgeItems: knowledge.filter((k: any) => k.status === "VALIDATED").length,
      });
    }
  }, [snapshot]);

  // Mock data for charts
  const experimentTrend = [
    { name: "Semana 1", experiments: 2, success: 1 },
    { name: "Semana 2", experiments: 4, success: 3 },
    { name: "Semana 3", experiments: 6, success: 5 },
    { name: "Semana 4", experiments: 8, success: 7 },
  ];

  const confidenceEvolution = [
    { name: "Mês 1", confidence: 45 },
    { name: "Mês 2", confidence: 58 },
    { name: "Mês 3", confidence: 72 },
    { name: "Mês 4", confidence: 85 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-purple-300 hover:text-purple-200 mb-4 transition"
          >
            <ChevronLeft className="w-4 h-4" />
            Voltar
          </button>
          <h1 className="text-4xl font-bold text-white mb-2">Dashboard de Experimentos</h1>
          <p className="text-purple-300">Visualize métricas, histórico e conhecimento validado</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-slate-900/50 border-purple-500/20 backdrop-blur-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-300 text-sm mb-1">Total de Experimentos</p>
                <p className="text-white font-bold text-3xl">{stats.totalExperiments}</p>
              </div>
              <Zap className="w-8 h-8 text-purple-400 opacity-50" />
            </div>
          </Card>

          <Card className="bg-slate-900/50 border-purple-500/20 backdrop-blur-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-300 text-sm mb-1">Taxa de Sucesso</p>
                <p className="text-white font-bold text-3xl">{stats.successRate}%</p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-400 opacity-50" />
            </div>
          </Card>

          <Card className="bg-slate-900/50 border-purple-500/20 backdrop-blur-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-300 text-sm mb-1">Confiança Média</p>
                <p className="text-white font-bold text-3xl">{stats.avgConfidence}%</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-blue-400 opacity-50" />
            </div>
          </Card>

          <Card className="bg-slate-900/50 border-purple-500/20 backdrop-blur-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-300 text-sm mb-1">Conhecimento Validado</p>
                <p className="text-white font-bold text-3xl">{stats.knowledgeItems}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-pink-400 opacity-50" />
            </div>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Experiment Trend */}
          <Card className="bg-slate-900/50 border-purple-500/20 backdrop-blur-sm p-6">
            <h2 className="text-xl font-bold text-white mb-4">Tendência de Experimentos</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={experimentTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#6b21a8" />
                <XAxis stroke="#a78bfa" />
                <YAxis stroke="#a78bfa" />
                <Tooltip contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #9333ea" }} />
                <Legend />
                <Bar dataKey="experiments" fill="#9333ea" name="Total" />
                <Bar dataKey="success" fill="#ec4899" name="Sucesso" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Confidence Evolution */}
          <Card className="bg-slate-900/50 border-purple-500/20 backdrop-blur-sm p-6">
            <h2 className="text-xl font-bold text-white mb-4">Evolução de Confiança</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={confidenceEvolution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#6b21a8" />
                <XAxis stroke="#a78bfa" />
                <YAxis stroke="#a78bfa" />
                <Tooltip contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #9333ea" }} />
                <Legend />
                <Line type="monotone" dataKey="confidence" stroke="#ec4899" strokeWidth={2} name="Confiança %" />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Recent Experiments */}
        <Card className="bg-slate-900/50 border-purple-500/20 backdrop-blur-sm p-6 mb-8">
          <h2 className="text-xl font-bold text-white mb-4">Experimentos Recentes</h2>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg border border-purple-500/20">
                <div>
                  <p className="text-white font-semibold">Experimento #{i}</p>
                  <p className="text-purple-300 text-sm">Criado há {i} dias</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${i === 1 ? "bg-green-500/20 text-green-300" : "bg-blue-500/20 text-blue-300"}`}>
                  {i === 1 ? "✓ Passou" : "Em Progresso"}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            onClick={() => navigate("/chat-setup")}
            className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold"
          >
            + Novo Experimento
          </Button>
          <Button
            onClick={() => navigate("/")}
            variant="outline"
            className="flex-1 border-purple-500/30 text-white hover:bg-purple-500/10"
          >
            Voltar ao Início
          </Button>
        </div>
      </div>
    </div>
  );
}
