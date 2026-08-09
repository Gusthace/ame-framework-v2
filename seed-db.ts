import { appRouter } from "./server/routers";
import { createCallerFactory } from "@trpc/server";

async function main() {
  process.env.DATABASE_URL = "mysql://ame_user:ame_pass@localhost:3306/ame_db";
  
  console.log("🌱 Populando banco de dados...");
  
  const createCaller = createCallerFactory(appRouter);
  const caller = createCaller({ user: null, req: {} as any, res: {} as any });
  
  try {
    const result = await caller.ame.seedDemo();
    console.log("✅ Banco de dados populado com sucesso!", result);
  } catch (error) {
    console.error("❌ Erro ao popular banco:", error);
  }
  
  process.exit(0);
}

main();
