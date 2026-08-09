import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { ArrowRight, Loader2, ChevronLeft, Sliders } from "lucide-react";

export default function CreateContext() {
  const [, navigate] = useLocation();
  const params = useParams();
  const objectiveId = parseInt(params.objectiveId || "0");

  const [formData, setFormData] = useState({
    name: "Projeto Principal",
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
  const [isLoading, setIsLoading] = useState(false);
  const [showAdvancedTabs, setShowAdvancedTabs] = useState(false);

  const createContext = trpc.ame.createContext.useMutation({
    onSuccess: (data) => {
      toast.success(`Contexto criado: #${data.id}`);
      navigate(`/create-modules/${objectiveId}/${data.id}`);
    },
    onError: (error) => {
      toast.error(`Erro: ${error.message}`);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await createContext.mutateAsync({
      name: formData.name || "Projeto Automático",
      objectiveId,
      metricIds: [],
      constraintIds: [],
      platform: formData.platform,
      format: formData.format,
      duration: formData.duration,
      style: formData.style,
      additionalConditions: formData.additionalConditions,
    });
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 p-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-purple-300 hover:text-purple-200 mb-4 transition"
          >
            <ChevronLeft className="w-4 h-4" />
            Voltar
          </button>
          <h1 className="text-4xl font-bold text-white mb-2">Configuração de Contexto</h1>
          <p className="text-purple-300">Tudo pronto para gerar! Personalize os detalhes apenas se desejar.</p>
        </div>

        {/* Form Card */}
        <Card className="bg-slate-900/50 border-purple-500/20 backdrop-blur-sm">
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            
            {/* ABAS DE PROGRESSIVE DISCLOSURE */}
            <Tabs defaultValue="geral" className="w-full">
              <div className="flex items-center justify-between mb-4 border-b border-purple-500/20 pb-4">
                <TabsList className="bg-slate-800/60 border border-purple-500/30">
                  <TabsTrigger value="geral" className="text-white data-[state=active]:bg-purple-600">
                    📂 Geral (Essencial)
                  </TabsTrigger>
                  <TabsTrigger value="avancado" className="text-purple-300 data-[state=active]:bg-purple-600 data-[state=active]:text-white">
                    ⚙️ Configurações Avançadas
                  </TabsTrigger>
                </TabsList>
              </div>

              {/* ABA GERAL (NUNCA OBRIGA A ABRIR MAIS NADA) */}
              <TabsContent value="geral" className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="platform" className="text-white font-semibold">
                    Plataforma Principal
                  </Label>
                  <Select value={formData.platform} onValueChange={(value) => setFormData({ ...formData, platform: value })}>
                    <SelectTrigger className="bg-slate-800/50 border-purple-500/30 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-purple-500/30">
                      <SelectItem value="TikTok" className="text-white">TikTok / Reels (9:16)</SelectItem>
                      <SelectItem value="Instagram" className="text-white">Instagram Post (1:1)</SelectItem>
                      <SelectItem value="YouTube" className="text-white">YouTube (16:9)</SelectItem>
                      <SelectItem value="Photography" className="text-white">Fotografia Profissional</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="format" className="text-white font-semibold">Formato</Label>
                    <Select value={formData.format} onValueChange={(value) => setFormData({ ...formData, format: value })}>
                      <SelectTrigger className="bg-slate-800/50 border-purple-500/30 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-900 border-purple-500/30">
                        <SelectItem value="Vertical Video" className="text-white">Vídeo Vertical</SelectItem>
                        <SelectItem value="Horizontal Video" className="text-white">Vídeo Horizontal</SelectItem>
                        <SelectItem value="Square" className="text-white">Quadrado</SelectItem>
                        <SelectItem value="Portrait" className="text-white">Retrato</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="duration" className="text-white font-semibold">Duração Estimada</Label>
                    <Input
                      id="duration"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      className="bg-slate-800/50 border-purple-500/30 text-white"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="style" className="text-white font-semibold">Estilo Visual / Tom</Label>
                  <Input
                    id="style"
                    value={formData.style}
                    onChange={(e) => setFormData({ ...formData, style: e.target.value })}
                    className="bg-slate-800/50 border-purple-500/30 text-white"
                  />
                </div>
              </TabsContent>

              {/* ABA AVANÇADA (WORKSPACES CONTEXTUAIS) */}
              <TabsContent value="avancado" className="space-y-6 pt-2">
                <p className="text-sm text-purple-300">
                  Ajustes finos opcionais para refinamento técnico da AME. O sistema já possui padrões inteligentes para estes campos.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-white text-sm">Câmera e Movimento</Label>
                    <Input
                      value={formData.additionalConditions.camera}
                      onChange={(e) => setFormData({
                        ...formData,
                        additionalConditions: { ...formData.additionalConditions, camera: e.target.value }
                      })}
                      className="bg-slate-800/50 border-purple-500/30 text-white text-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-white text-sm">Iluminação</Label>
                    <Input
                      value={formData.additionalConditions.lighting}
                      onChange={(e) => setFormData({
                        ...formData,
                        additionalConditions: { ...formData.additionalConditions, lighting: e.target.value }
                      })}
                      className="bg-slate-800/50 border-purple-500/30 text-white text-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-white text-sm">Personagem / Ator</Label>
                    <Input
                      value={formData.additionalConditions.personagem}
                      onChange={(e) => setFormData({
                        ...formData,
                        additionalConditions: { ...formData.additionalConditions, personagem: e.target.value }
                      })}
                      className="bg-slate-800/50 border-purple-500/30 text-white text-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-white text-sm">Cenário / Ambiente</Label>
                    <Input
                      value={formData.additionalConditions.background}
                      onChange={(e) => setFormData({
                        ...formData,
                        additionalConditions: { ...formData.additionalConditions, background: e.target.value }
                      })}
                      className="bg-slate-800/50 border-purple-500/30 text-white text-sm"
                    />
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            {/* BOTÃO DE AÇÃO PRINCIPAL EM DESTAQUE */}
            <div className="flex gap-4 pt-6 border-t border-purple-500/20">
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
                disabled={isLoading}
                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold flex items-center justify-center gap-2 py-6 text-lg"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processando...
                  </>
                ) : (
                  <>
                    ⚡ Gerar Agora
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
