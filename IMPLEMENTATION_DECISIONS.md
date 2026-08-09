# AME Framework V1 — Decisões de implementação

A V1 usa o stack full-stack já fornecido pelo projeto: React, tRPC, Express, Drizzle e MySQL/TiDB. A persistência é a fonte de verdade para entidades semânticas, decisões, validações, experimentos, analytics, conhecimento e eventos de rastreabilidade.

O `Context` referencia `Objective`, `Metrics` e `Constraints` por IDs, em vez de copiar suas definições. Essa decisão preserva a distinção semântica e evita que a mesma entidade seja redefinida dentro do contexto.

O Decision Engine seleciona os módulos aprovados da Library usando uma estratégia determinística simples: módulos explicitamente solicitados são respeitados; na ausência de seleção explícita, os módulos disponíveis são considerados; conhecimento `VALIDATED`, confiança e regras declaradas influenciam o resultado. O LLM é opcional e só pode produzir uma justificativa estruturada; ele não pode inventar módulos nem conhecimento e não substitui o Rule Engine.

O Rule Engine permanece como gate antes do Compiler. Dependências ausentes e incompatibilidades geram erros bloqueantes; confiança baixa gera warning explícito. O Compiler só deve ser chamado pelo fluxo quando a decisão tiver sido validada, embora a V1 mantenha a validação no procedimento para permitir inspeção do estado.

Candidate Knowledge é criado isolado com status `CANDIDATE`, escopo do contexto e referência ao experimento. A promoção para `VALIDATED` exige uma transição explícita com motivo. Cada transição registra um evento de confiança com valor anterior, novo valor, motivo e versão da política.

A análise de experimento é deliberadamente simples na V1. Ela preserva resultados de métricas e constraints como JSON e registra observações separadas do Knowledge Base. A comparação quantitativa avançada, calibração de confiança e avaliação estatística ficam para uma fase posterior.

O LLM usa o helper server-side preconfigurado e resposta JSON estruturada. Em indisponibilidade, o sistema preserva o resultado determinístico e acrescenta uma indicação explícita de fallback no registro da decisão. Nenhuma credencial é exposta ao frontend.

A UI usa a estética cyberpunk solicitada, com layout responsivo e controles de manutenção semântica no Context Builder. O uso de `window.prompt` para edição rápida de registros é uma decisão provisória de V1; uma edição em formulário/modal deve substituir esse mecanismo antes de uma versão de produção.

O dataset de referência é criado por uma ação explícita `seedDemo`, exclusivamente para demonstrar o ciclo ponta a ponta e não representa dados reais de usuários.


## Correção incremental AME V1 — 2026-08-08

### Compiler Gate

O Compiler consulta a Rule Validation mais recente da Decision e só permite compilação nos estados `PASSED` ou `PASSED_WITH_WARNINGS`. Ausência de validação ou estado `FAILED` produz erro explícito e bloqueante. O gate foi extraído para `shared/ame-compiler.ts` para manter a política testável e idêntica à usada no router.

### Analytics / Metrics

A avaliação interpreta targets numéricos com os operadores `>=`, `<=`, `>`, `<`, `=` e `==`. O resultado persistido inclui `target`, `observed`, `operator` e `achieved`. A consulta `ame.getAnalytics` expõe o `metricComparison` ao consumidor da API, em vez de retornar apenas o identificador do registro.

### Decision Engine

A seleção deixou de depender de posição no array. A política determinística combina confiança do módulo, correspondência textual com Context e Objective, Knowledge Object `VALIDATED` relacionado, dependências, incompatibilidades e compatibilidades declaradas. A seleção retorna justificativas com score, contexto, objetivo e IDs de conhecimento de suporte. Empates permanecem reproduzíveis por ID.

### Confidence

A política de confiança permanece deliberadamente simples na V1: valor solicitado quando fornecido; promoção para `VALIDATED` com piso de `0.7` quando não há override; clamp no intervalo `[0, 1]`. Não foi introduzida evolução estatística ou contextual nesta correção.

### Teste integrado

Além dos testes puros, `server/ame-router.e2e.test.ts` usa `appRouter.createCaller` e percorre procedures reais com persistência: seed, snapshot de Objective/Context/Knowledge/Library, Decision, Rule Validation, Compiler, Experiment, Analytics consultável, Candidate Knowledge, Validation e nova Decision com reutilização do conhecimento validado. Asserções verificam os dados propagados e os estados, não apenas a execução das procedures.
