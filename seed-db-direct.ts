import { drizzle } from "drizzle-orm/mysql2";
import { objectives, metrics, constraints, contexts, modules, knowledge, traceabilityEvents } from "./server/db";

async function main() {
  const connectionString = "mysql://ame_user:ame_pass@localhost:3306/ame_db";
  const db = drizzle(connectionString);
  
  console.log("🌱 Populando banco de dados diretamente...");
  
  try {
    // Objective
    const [objectiveResult] = await db.insert(objectives).values({
      name: "Criar composição cyberpunk coerente",
      description: "Gerar um prompt visual reutilizável e rastreável.",
      desiredOutcome: "Composição visual clara, consistente e pronta para execução.",
      priority: "high"
    });
    const objectiveId = (objectiveResult as any).insertId;

    // Metric
    const [metricResult] = await db.insert(metrics).values({
      name: "Clareza",
      definition: "Mede se a composição é compreensível.",
      measurementMethod: "Avaliação de 0 a 1",
      target: ">= 0.75",
      weight: "1"
    });
    const metricId = (metricResult as any).insertId;

    // Constraint
    const [constraintResult] = await db.insert(constraints).values({
      name: "Coerência visual",
      description: "Elementos selecionados não podem conflitar.",
      type: "hard",
      validationRule: "No incompatible modules"
    });
    const constraintId = (constraintResult as any).insertId;

    // Context
    const [contextResult] = await db.insert(contexts).values({
      name: "TikTok cyberpunk 10s",
      objectiveId,
      metricIds: [metricId],
      constraintIds: [constraintId],
      platform: "TikTok",
      format: "Video",
      duration: "10 seconds",
      style: "Cyberpunk neon",
      model: "Generic"
    });
    const contextId = (contextResult as any).insertId;

    // Modules
    const moduleData = [
      { name: "Cyberpunk Neon World", category: "World" as const, description: "Cidade futurista com neon e chuva.", inputs: [], outputs: [], requiredDependencies: [], optionalDependencies: [], compatibleWith: [], incompatibleWith: [], constraints: [], evidenceIds: [], knowledgeIds: [], confidence: "0.82", status: "approved", version: 1 },
      { name: "Slow Walk", category: "Motion" as const, description: "Movimento lento e legível.", inputs: [], outputs: [], requiredDependencies: [], optionalDependencies: [], compatibleWith: [], incompatibleWith: [], constraints: [], evidenceIds: [], knowledgeIds: [], confidence: "0.78", status: "approved", version: 1 },
      { name: "Smooth First Person", category: "Camera" as const, description: "Câmera em primeira pessoa com movimento suave.", inputs: [], outputs: [], requiredDependencies: [], optionalDependencies: [], compatibleWith: [], incompatibleWith: [], constraints: [], evidenceIds: [], knowledgeIds: [], confidence: "0.86", status: "approved", version: 1 },
    ];
    for (const item of moduleData) {
      await db.insert(modules).values(item as any);
    }

    // Knowledge
    await db.insert(knowledge).values({
      principle: "Contraste neon melhora legibilidade em composição curta",
      description: "Em contexto cyberpunk de curta duração, contraste entre fundo escuro e elementos neon favorece clareza visual.",
      type: "principle",
      status: "VALIDATED",
      scope: { platform: "TikTok", format: "Video", duration: "10 seconds" },
      evidenceIds: [],
      sourceExperimentIds: [],
      relatedModuleIds: [],
      confidence: "0.84",
      origin: { type: "seed", referenceId: "demo" },
      lastValidatedAt: new Date()
    });

    console.log("✅ Banco de dados populado com sucesso!");
  } catch (error) {
    console.error("❌ Erro ao popular banco:", error);
  }
  
  process.exit(0);
}

main();
