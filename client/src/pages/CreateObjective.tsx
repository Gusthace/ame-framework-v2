import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { ArrowRight, Loader2, ChevronDown } from "lucide-react";
import { AmeOrchestrator, OrchestratorResult } from "@/components/AmeOrchestrator";

type FormatType = "tiktok" | "thumbnail" | "image" | "prompt";
type TonePreset = "viral" | "professional" | "artistic";

// Preset defaults based on format and tone
const formatPresets: Record<FormatType, { name: string; icon: string; description: string }> = {
  tiktok: { name: "🎬 Vídeo TikTok/Reels", icon: "🎬", description: "Vertical 9:16" },
  thumbnail: { name: "🖼️ Thumbnail", icon: "🖼️", description: "Quadrado 1:1" },
  image: { name: "🎨 Imagem", icon: "🎨", description: "Paisagem 16:9" },
  prompt: { name: "📝 Prompt/Texto", icon: "📝", description: "Texto estruturado" },
};

const tonePresets: Record<TonePreset, { name: string; icon: string; description: string }> = {
  viral: { name: "🔥 Viral / Dinâmico", icon: "🔥", description: "Alto impacto, energético" },
  professional: { name: "👔 Profissional", icon: "👔", description: "Corporativo, refinado" },
  artistic: { name: "🎨 Artístico", icon: "🎨", description: "Criativo, experimental" },
};

export default function CreateObjective() {
  const [, navigate] = useLocation();
  const [selectedFormat, setSelectedFormat] = useState<FormatType | null>(null);
  const [selectedTone, setSelectedTone] = useState<TonePreset | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [orchestrating, setOrchestrating] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    desiredOutcome: "",
    priority: "high" as "high" | "medium" | "low",
    platform: "TikTok",
    format: "Vertical Video",
    duration: "20 seconds",
    style: "Dinâmico e Moderno",
    additionalConditions: {
      personagem: "Padrão",
      camera: "Câmera Fluida",
      lighting: "Iluminação Natural",
      background: "Cenário Urbano",
    },
  });

  const handleFormatSelect = (format: FormatType) => {
    setSelectedFormat(format);
    // Auto-populate name based on format
    if (!formData.name) {
      setFormData({
        ...formData,
        name: `Criação ${formatPresets[format].name}`,
      });
    }
  };

  const handleToneSelect = (tone: TonePreset) => {
    setSelectedTone(tone);
    // Enhance description with tone context
    if (formData.description && !formData.description.includes(tonePresets[tone].name)) {
      setFormData({
        ...formData,
        description: `${formData.description} (Estilo: ${tonePresets[tone].name})`,
      });
    }
  };

  const handleGenerateClick = async () => {
    if (!formData.description) {
      toast.error("Descreva sua ideia para prosseguir");
      return;
    }

    // Auto-generate name if not provided
    if (!formData.name) {
      setFormData({
        ...formData,
        name: `Projeto ${new Date().toLocaleDateString()}`,
      });
    }

    // Auto-generate desired outcome if not provided
    if (!formData.desiredOutcome) {
      setFormData(prev => ({
        ...prev,
        desiredOutcome: `Criar conteúdo de alta qualidade baseado em: ${prev.description}`,
      }));
    }

    // Trigger orchestration
    setOrchestrating(true);
  };

  const handleOrchestratorComplete = (result: OrchestratorResult) => {
    toast.success("🎉 Projeto gerado com sucesso!");
    // Navegar para a página de resultado
    navigate(`/decision/${result.objectiveId}/${result.contextId}`);
  };

  const handleOrchestratorError = (error: string) => {
    toast.error(`Erro na orquestração: ${error}`);
    setOrchestrating(false);
  };

  if (orchestrating) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 p-8">
        <div className="max-w-4xl mx-auto">
          <AmeOrchestrator
            formData={formData}
            onComplete={handleOrchestratorComplete}
            onError={handleOrchestratorError}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">O que você quer criar?</h1>
          <p className="text-purple-300">Descreva sua ideia em poucas palavras e deixe o AME fazer a magia</p>
        </div>

        {/* Form Card */}
        <Card className="bg-slate-900/50 border-purple-500/20 backdrop-blur-sm">
          <form onSubmit={(e) => { e.preventDefault(); handleGenerateClick(); }} className="p-8 space-y-6">
            {/* Format Chips */}
            <div className="space-y-3">
              <Label className="text-white text-sm font-semibold">Tipo de Conteúdo</Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {(Object.entries(formatPresets) as [FormatType, typeof formatPresets[FormatType]][]).map(
                  ([format, preset]) => (
                    <button
                      key={format}
                      type="button"
                      onClick={() => handleFormatSelect(format)}
                      className={`p-3 rounded-lg border-2 transition-all text-center ${
                        selectedFormat === format
                          ? "border-purple-500 bg-purple-500/20 text-white"
                          : "border-purple-500/30 bg-slate-800/50 text-purple-300 hover:border-purple-500/50"
                      }`}
                    >
                      <div className="text-2xl mb-1">{preset.icon}</div>
                      <div className="text-xs font-semibold">{preset.name.split(" ")[1]}</div>
                      <div className="text-xs text-purple-400/70">{preset.description}</div>
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Main Prompt Input */}
            <div className="space-y-2 pt-4 border-t border-purple-500/10">
              <Label htmlFor="description" className="text-white font-semibold">
                Descreva sua ideia
              </Label>
              <Textarea
                id="description"
                placeholder="Ex: Um Reels viral de dança para lançamento de produto, com transições dinâmicas e efeitos visuais"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                className="bg-slate-800/50 border-purple-500/30 text-white placeholder:text-slate-500 resize-none text-base focus:border-purple-500/60"
              />
              <p className="text-xs text-purple-400">Quanto mais detalhado, melhor o resultado!</p>
            </div>

            {/* Tone Presets */}
            <div className="space-y-3">
              <Label className="text-white text-sm font-semibold">Estilo / Tom</Label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {(Object.entries(tonePresets) as [TonePreset, typeof tonePresets[TonePreset]][]).map(
                  ([tone, preset]) => (
                    <button
                      key={tone}
                      type="button"
                      onClick={() => handleToneSelect(tone)}
                      className={`p-3 rounded-lg border-2 transition-all text-left ${
                        selectedTone === tone
                          ? "border-pink-500 bg-pink-500/20 text-white"
                          : "border-purple-500/30 bg-slate-800/50 text-purple-300 hover:border-purple-500/50"
                      }`}
                    >
                      <div className="font-semibold text-sm">{preset.name}</div>
                      <div className="text-xs text-purple-400/70 mt-1">{preset.description}</div>
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Advanced Options (Accordion) */}
            <div className="border-t border-purple-500/10 pt-4">
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center gap-2 text-purple-300 hover:text-purple-200 transition-colors"
              >
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${showAdvanced ? "rotate-180" : ""}`}
                />
                <span className="text-sm font-semibold">⚙️ Opções Avançadas (Opcional)</span>
              </button>

              {showAdvanced && (
                <div className="mt-4 space-y-4 p-4 bg-slate-800/30 rounded-lg border border-purple-500/10">
                  {/* Name */}
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-white text-sm">
                      Nome do Projeto
                    </Label>
                    <Input
                      id="name"
                      placeholder="Ex: Vídeo de dança TikTok urbano"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="bg-slate-800/50 border-purple-500/30 text-white placeholder:text-slate-500 text-sm"
                    />
                  </div>

                  {/* Desired Outcome */}
                  <div className="space-y-2">
                    <Label htmlFor="outcome" className="text-white text-sm">
                      Resultado Desejado
                    </Label>
                    <Textarea
                      id="outcome"
                      placeholder="Qualidade, duração, estilo, efeitos especiais, etc"
                      value={formData.desiredOutcome}
                      onChange={(e) => setFormData({ ...formData, desiredOutcome: e.target.value })}
                      rows={2}
                      className="bg-slate-800/50 border-purple-500/30 text-white placeholder:text-slate-500 resize-none text-sm"
                    />
                  </div>

                  {/* Priority */}
                  <div className="space-y-2">
                    <Label htmlFor="priority" className="text-white text-sm">
                      Prioridade
                    </Label>
                    <Select
                      value={formData.priority}
                      onValueChange={(value: any) => setFormData({ ...formData, priority: value })}
                    >
                      <SelectTrigger className="bg-slate-800/50 border-purple-500/30 text-white text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-900 border-purple-500/30">
                        <SelectItem value="high" className="text-white">
                          Alta
                        </SelectItem>
                        <SelectItem value="medium" className="text-white">
                          Média
                        </SelectItem>
                        <SelectItem value="low" className="text-white">
                          Baixa
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
            </div>

            {/* Buttons */}
            <div className="flex gap-4 pt-6 border-t border-purple-500/10">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/")}
                className="flex-1 border-purple-500/30 text-white hover:bg-purple-500/10"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={!formData.description}
                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <>
                  ⚡ Gerar Agora
                  <ArrowRight className="w-4 h-4" />
                </>
              </Button>
            </div>
          </form>
        </Card>

        {/* Info Box */}
        <div className="mt-8 p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
          <p className="text-purple-300 text-sm">
            💡 <strong>Dica:</strong> Clique em "Gerar Agora" para executar o ciclo completo da AME em tempo real. Você verá cada etapa sendo processada.
          </p>
        </div>
      </div>
    </div>
  );
}
