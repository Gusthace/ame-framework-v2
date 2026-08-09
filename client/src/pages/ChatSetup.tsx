import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Send, Mic, MicOff, Loader2, ChevronLeft } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export default function ChatSetup() {
  const [, navigate] = useLocation();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "Olá! 👋 Bem-vindo ao AME Framework.\n\nDescreva seu projeto em detalhes. Exemplo:\n\"Quero um vídeo de dança TikTok urbano, 20 segundos, com uma garota jovem em estilo urbano, câmera em terceira pessoa, iluminação dourada ao pôr do sol, em um rooftop\"",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [extractedData, setExtractedData] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const createObjective = trpc.ame.createObjective.useMutation({
    onSuccess: (objective) => {
      toast.success(`Objetivo criado: #${objective.id}`);
      // Navigate to context creation
      navigate(`/create-context/${objective.id}`);
    },
    onError: (error) => {
      toast.error(`Erro: ${error.message}`);
    },
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const parseUserInput = (text: string) => {
    // Simple parsing logic to extract key information
    const lowerText = text.toLowerCase();
    
    // Extract platform
    let platform = "TikTok";
    if (lowerText.includes("instagram")) platform = "Instagram";
    if (lowerText.includes("youtube")) platform = "YouTube";
    if (lowerText.includes("foto") || lowerText.includes("fotografia")) platform = "Photography";

    // Extract duration
    let duration = "20 seconds";
    const durationMatch = text.match(/(\d+)\s*(segundo|seg|s|minuto|min|m)/i);
    if (durationMatch) duration = `${durationMatch[1]} ${durationMatch[2]}`;

    // Extract style
    let style = "Urban";
    if (lowerText.includes("cyberpunk")) style = "Cyberpunk";
    if (lowerText.includes("minimalista")) style = "Minimalist";
    if (lowerText.includes("futurista")) style = "Futuristic";
    if (lowerText.includes("vintage")) style = "Vintage";

    // Extract format
    let format = "Vertical Video";
    if (lowerText.includes("horizontal")) format = "Horizontal Video";
    if (lowerText.includes("quadrado")) format = "Square";

    // Extract character description
    const charMatch = text.match(/(?:com|de|uma?)\s+([^,\.]+?)(?:em|com|para|,|\.)/i);
    const personagem = charMatch ? charMatch[1].trim() : "Not specified";

    // Extract camera description
    const cameraMatch = text.match(/(?:câmera|camera)\s+([^,\.]+?)(?:,|\.)/i);
    const camera = cameraMatch ? cameraMatch[1].trim() : "Third person";

    // Extract lighting
    const lightingMatch = text.match(/(?:iluminação|lighting|luz)\s+([^,\.]+?)(?:,|\.)/i);
    const lighting = lightingMatch ? lightingMatch[1].trim() : "Natural";

    // Extract background
    const bgMatch = text.match(/(?:em|cenário|background|ambiente)\s+([^,\.]+?)(?:,|\.)/i);
    const background = bgMatch ? bgMatch[1].trim() : "Outdoor";

    return {
      objectiveName: text.substring(0, 100),
      objectiveDescription: text,
      desiredOutcome: `Especificação estruturada para ${platform} com ${duration}`,
      priority: "high" as const,
      platform,
      format,
      duration,
      style,
      additionalConditions: {
        personagem,
        camera,
        lighting,
        background,
      },
    };
  };

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    // Parse user input
    const parsed = parseUserInput(input);
    setExtractedData(parsed);

    // Simulate processing delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Add assistant message with summary
    const summaryMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: `✅ Entendi assim:\n\n📌 **Objetivo**: ${parsed.objectiveName}\n🎬 **Plataforma**: ${parsed.platform}\n📐 **Formato**: ${parsed.format}\n⏱️ **Duração**: ${parsed.duration}\n🎨 **Estilo**: ${parsed.style}\n👤 **Personagem**: ${parsed.additionalConditions.personagem}\n📹 **Câmera**: ${parsed.additionalConditions.camera}\n💡 **Iluminação**: ${parsed.additionalConditions.lighting}\n🌍 **Ambiente**: ${parsed.additionalConditions.background}\n\nTá certo? Posso criar o projeto com esses dados?`,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, summaryMessage]);
    setShowConfirmation(true);
    setIsLoading(false);
  };

  const handleConfirmAndCreate = async () => {
    if (!extractedData) return;

    setIsLoading(true);
    await createObjective.mutateAsync({
      name: extractedData.objectiveName,
      description: extractedData.objectiveDescription,
      desiredOutcome: extractedData.desiredOutcome,
      priority: extractedData.priority,
    });
    setIsLoading(false);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        toast.info("Voz capturada! (Transcrição em desenvolvimento)");
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      toast.error("Erro ao acessar microfone");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
      setIsRecording(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 p-4 md:p-8">
      <div className="max-w-2xl mx-auto h-screen flex flex-col">
        {/* Header */}
        <div className="mb-4">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-purple-300 hover:text-purple-200 transition"
          >
            <ChevronLeft className="w-4 h-4" />
            Voltar
          </button>
        </div>

        {/* Chat Container */}
        <Card className="flex-1 bg-slate-900/50 border-purple-500/20 backdrop-blur-sm flex flex-col overflow-hidden">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-3 rounded-lg text-sm md:text-base ${
                    message.role === "user"
                      ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-br-none"
                      : "bg-slate-800 text-purple-100 rounded-bl-none border border-purple-500/20"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{message.content}</p>
                  <span className="text-xs opacity-70 mt-1 block">
                    {message.timestamp.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-slate-800 text-purple-100 px-4 py-3 rounded-lg rounded-bl-none border border-purple-500/20 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Processando...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Confirmation Buttons */}
          {showConfirmation && (
            <div className="border-t border-purple-500/20 p-4 space-y-2">
              <Button
                onClick={handleConfirmAndCreate}
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Criando...
                  </>
                ) : (
                  <>
                    ✓ Confirmar e Criar Projeto
                  </>
                )}
              </Button>
              <Button
                onClick={() => {
                  setShowConfirmation(false);
                  setExtractedData(null);
                  setMessages((prev) => prev.slice(0, -1));
                }}
                variant="outline"
                className="w-full border-purple-500/30 text-white hover:bg-purple-500/10"
              >
                ✎ Ajustar
              </Button>
            </div>
          )}

          {/* Input Area */}
          {!showConfirmation && (
            <div className="border-t border-purple-500/20 p-4 space-y-3">
              <div className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                  placeholder="Descreva seu projeto aqui..."
                  disabled={isLoading}
                  className="bg-slate-800/50 border-purple-500/30 text-white placeholder:text-slate-500 flex-1"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={isLoading || !input.trim()}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>

              {/* Voice Button */}
              <Button
                onClick={isRecording ? stopRecording : startRecording}
                className={`w-full ${
                  isRecording
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-slate-800 hover:bg-slate-700 border border-purple-500/30"
                } text-white flex items-center justify-center gap-2`}
              >
                {isRecording ? (
                  <>
                    <MicOff className="w-4 h-4" />
                    Parar Gravação
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4" />
                    Falar ao invés de digitar
                  </>
                )}
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
