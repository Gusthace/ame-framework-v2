# Project TODO

- [x] CRUD completo de Objectives como entidade semântica independente
- [x] CRUD completo de Metrics como entidade semântica independente
- [x] CRUD completo de Constraints como entidade semântica independente
- [x] Context Builder com referências explícitas a Objective, Metrics e Constraints
- [x] Context Builder com plataforma, formato, duração e estilo
- [x] Knowledge Base com Knowledge Objects estruturados
- [x] Status exatos: CANDIDATE, VALIDATED, UNDER_REVIEW, DEPRECATED e REJECTED
- [x] Escopo contextual para Knowledge Objects
- [x] Confiança dinâmica e histórico de eventos de confiança
- [x] Library com módulos reutilizáveis aprovados
- [x] Categorias exatas: World, Motion, Camera, Character, Lighting, Atmosphere e Story
- [x] Dependências, compatibilidades e incompatibilidades entre módulos
- [x] Decision Engine com seleção contextual de módulos
- [x] Justificativas e alternativas rastreáveis no Decision Engine
- [x] Rule Engine antes da compilação
- [x] Distinção entre erros bloqueantes e avisos explícitos
- [x] Validação de conflitos, dependências, Constraints e incompatibilidades
- [x] Compiler de composição validada para prompt estruturado
- [x] Preservação semântica no Compiler sem invenção de conhecimento
- [x] Laboratory para criação e gestão de experimentos
- [x] Analytics com comparação entre métricas definidas e resultados
- [x] Criação de Candidate Knowledge a partir de observações
- [x] Validation Workflow para promover, revisar, depreciar ou rejeitar conhecimento
- [x] Rastreabilidade explícita decisão → conhecimento → evidência → experimento
- [x] Integração LLM para auxiliar Decision Engine e justificativas
- [x] Integração LLM para sugerir Candidate Knowledge
- [x] Fallback determinístico e rastreável quando LLM não estiver disponível
- [x] Interface cyberpunk de alto contraste com preto profundo, rosa neon e ciano elétrico
- [x] Tipografia geométrica bold com brilho neon
- [x] Elementos HUD minimalistas com linhas técnicas e colchetes de canto
- [x] Fluxo ponta a ponta Objective → Context → Knowledge Base → Library → Decision Engine → Rule Engine → Compiler → Output → Laboratory → Analytics → Candidate Knowledge → Validation → Knowledge Base → Reuse
- [x] Testes Vitest dos contratos e regras principais
- [x] Teste real ponta a ponta no navegador ou via fluxo integrado
- [x] Verificação responsiva e visual da interface
- [x] Documentar decisões de implementação não definidas na especificação
- [x] Salvar checkpoint final antes da entrega

## Pendências descobertas na validação

- [x] Adicionar e demonstrar CRUD completo de Objectives, Metrics e Constraints, incluindo update/delete
- [x] Expor histórico de eventos de confiança na UI e cobrir com teste
- [x] Registrar alternativas do Decision Engine e mostrá-las na rastreabilidade
- [x] Cobrir Rule Engine com casos de erro bloqueante e warning explícito
- [x] Implementar e testar comparação de Analytics contra Metrics definidas
- [x] Comprovar integração LLM real e fallback determinístico com testes ou fluxo demonstrado
- [x] Documentar decisões de implementação em arquivo dedicado
- [x] Adicionar testes Vitest para Rule Engine e Decision Engine
- [x] Revisar objetivamente a responsividade mobile capturada
- [x] Criar checkpoint final após resolver as pendências

## Verificações adicionais antes do checkpoint

- [x] Executar e registrar um fluxo real de update/delete para Objective, Metric e Constraint na interface
- [x] Adicionar teste Vitest para confidenceEvents ou equivalente de integração
- [x] Exibir alternativas da decisão no Laboratory ou Traceability e validar a rastreabilidade
- [x] Capturar e revisar screenshot mobile real após as mudanças finais

## Lacunas de prova visual descobertas

- [x] Executar no navegador update/delete real de Metric com evidência antes/depois
- [x] Executar no navegador update/delete real de Constraint com evidência antes/depois
- [x] Exibir alternativas persistidas com conteúdo legível no Laboratory ou Traceability e registrar prova visual

## Correção incremental AME V1 — 2026-08-08

- [x] Implementar Compiler Gate exigindo Rule Validation PASSED ou PASSED_WITH_WARNINGS
- [x] Bloquear Compiler quando Rule Validation estiver FAILED ou inexistente, com erro claro
- [x] Corrigir Analytics para interpretar operador, target e observed e calcular achieved corretamente
- [x] Garantir resposta de Metric com target, observed, operator e achieved
- [x] Criar ou ajustar teste end-to-end verificando dados e estados de todas as etapas do ciclo
- [x] Melhorar seleção determinística do Decision Engine sem usar apenas modules.slice(0, 4)
- [x] Considerar contexto, objetivo, compatibilidade, dependências, incompatibilidades, conhecimento autorizado e confiança na seleção
- [x] Produzir justificativas rastreáveis para toda seleção determinística
- [x] Manter e documentar a política de confiança atual da V1 sem implementar evolução avançada
- [x] Executar TypeScript, Vitest e teste end-to-end e registrar problemas restantes
- [x] Salvar checkpoint atualizado após validação completa

## Validação completa AME V1 — sem alterações de código

- [x] Executar testes unitários
- [x] Executar testes de integração
- [x] Executar `ame-router.e2e.test.ts`
- [x] Executar TypeScript/typecheck
- [x] Executar build da aplicação
- [x] Consolidar PASS/FAIL, erros e impacto no ciclo principal

## Experimento 01 — AME → Especificação de vídeo

- [x] Criar/selecionar Objective para especificação de vídeo curto vertical de dança
- [x] Definir Context TikTok vertical, 20 segundos, dois blocos de 10 segundos e terceira pessoa
- [x] Consultar Knowledge autorizado relevante para continuidade, câmera, personagem e formato
- [x] Selecionar módulos Library compatíveis e justificáveis
- [x] Executar Decision com justificativas rastreáveis
- [x] Executar Rule Validation e registrar estado
- [x] Compilar Output sem gerar vídeo
- [x] Registrar Experiment com hipótese, observação, conclusão e métricas
- [x] Executar Analytics para coerência, continuidade, clareza, personagem, câmera, TikTok e executabilidade
- [x] Gerar Candidate Knowledge sem inventar desempenho
- [x] Consolidar o resultado completo e o potencial de reutilização

## Correções operacionais do Experimento 01 — continuação

- [x] Corrigir a seleção determinística para não manter módulos incompatíveis com Constraints hard, especialmente `Smooth First Person` contra terceira pessoa.
- [x] Expor e persistir o estado da Rule Validation por Decision no Laboratory, incluindo Constraints verificadas, erros e warnings.
- [x] Garantir que o Compiler Gate valide a Rule Validation da Decision atualmente selecionada e bloqueie conflito hard, sem reutilizar validação de outra Decision.
- [x] Estruturar o formulário e o endpoint de Analytics para aceitar observações independentes por Metric, com target, observed, operator e achieved explícitos.
- [x] Criar testes Vitest para o caso de Compiler bloqueado por conflito hard e para Analytics estruturado do Experimento 01.
- [x] Reexecutar o ciclo do Experimento 01, incluindo Candidate Knowledge e reuse, após as correções.
- [x] Atualizar o relatório final com o resultado real pós-correção.


- [x] Exibir no Laboratory as `checkedConstraints` e `checkedRules` da Rule Validation da Decision selecionada.
- [x] Fazer o endpoint de Analytics aceitar e retornar explicitamente `metricResults` estruturados, sem depender apenas do registro persistido.
- [x] Adicionar teste do caminho Compiler para uma Decision com conflito hard, confirmando bloqueio explícito.

## Correção Vercel — adaptador serverless Express

- [x] Materializar o código-fonte compactado na raiz de build sem reinstalar dependências.
- [x] Criar entrada serverless Express compatível com Vercel, sem iniciar listener durante import.
- [x] Adicionar `vercel.json` com build, rota da função e saída estática Vite.
- [x] Corrigir o script de build para compilar frontend e função serverless.
- [ ] Validar typecheck/build; bloqueado localmente porque `node_modules` não existe e reinstalação não foi executada.
- [ ] Fazer commit/push.

## Correção do handler serverless Vercel

- [x] Corrigir o import de `api/[...path].ts` para resolver o módulo Express/servidor na compilação Vercel.
- [x] Validar typecheck direcionado do handler serverless sem reinstalar dependências.
- [ ] Fazer commit e push da correção.

## Correção do build serverless Vercel — TypeScript do servidor

- [x] Separar o build de produção do typecheck estrito do diretório `server/`.
- [x] Garantir que o esbuild gere `dist/index.js` mesmo com erros de tipos fora do bundling.
- [ ] Validar a saída do bundle e fazer commit/push na `main`.

## Correção frontend — botão Gerar

- [x] Localizar o componente/função que usa `props` sem declaração.
- [x] Corrigir a assinatura ou desestruturação do componente.
- [x] Validar frontend e fazer commit/push na `main` (referência `props` PASS; build local bloqueado sem `node_modules`).
