# AME Framework V1 — Experimento 01
## Relatório pós-correção operacional

## 1. Escopo e critério

O Experimento 01 transforma Objective, Context, Knowledge Base e Library em uma especificação estruturada de vídeo vertical para TikTok, sem gerar vídeo e sem utilizar APIs pagas audiovisuais.

> Objective → Context → Knowledge Base → Library → Decision Engine → Rule Engine → Compiler → Output → Laboratory → Analytics → Candidate Knowledge → Validation → Knowledge Base → Reuse

A validação separa o ciclo estrutural automatizado da prova audiovisual. O projeto não promete retenção, clareza, coerência visual ou continuidade real porque nenhum vídeo foi gerado ou observado.

## 2. Correções implementadas

A interface deixou de fixar o primeiro módulo da Library. O Decision Engine recebe o conjunto completo de módulos e aplica uma política determinística considerando Context, Objective, confiança, Knowledge autorizado, dependências, compatibilidades, incompatibilidades e Constraints hard.

Foi adicionada rejeição contextual para módulos de primeira pessoa quando o Context exige terceira pessoa ou proíbe primeira pessoa. A regra é aplicada durante a seleção, em `validateComposition`, em `validateDecision` e novamente antes da compilação.

O Laboratory passou a operar sobre a Decision selecionada, exibir o registro persistido de Rule Validation e executar o fluxo explícito `Validate → Compile`. São mostrados status, erros, warnings, Constraints verificadas e Rules verificadas. O Compiler recalcula a composição antes de aceitar o output e bloqueia conflito hard.

O formulário do Laboratory agora recebe `observed` separadamente para cada Metric. `analyzeExperiment` aceita `metricResults` estruturados, calcula a comparação semântica e retorna `metricComparison` diretamente com `target`, `observed`, `operator` e `achieved`.

## 3. Resultado técnico real

| Verificação | Resultado | Evidência |
|---|---:|---|
| TypeScript/typecheck | **PASS** | `pnpm check` terminou com código 0 |
| Vitest | **PASS** | 11 arquivos, 26 testes aprovados |
| `ame-router.e2e.test.ts` | **PASS** | ciclo via `appRouter.createCaller` aprovado |
| Seleção contextual | **PASS** | módulo de primeira pessoa excluído sob Constraint hard |
| Rule Validation hard | **PASS** | composição proibida retorna `FAILED` |
| Compiler Gate | **PASS** | `FAILED` lança bloqueio explícito |
| Analytics semântico | **PASS** | `>= 0.75` com `0.82` resulta `true`; com `0.40`, `false` |
| Build | **PASS com warning** | Vite e esbuild concluídos; chunk JavaScript acima de 500 kB |

A suíte executada foi: `10 passed`, `24 passed`. O pnpm também emitiu aviso não bloqueante sobre configuração obsoleta no campo `pnpm` do `package.json`.

## 4. Fluxo comprovado

O teste integrado cria o dataset semântico, vincula Objective, Metrics e Constraint ao Context, consulta Knowledge validado, seleciona módulos, produz Decision e justificativas, executa Rule Validation, compila somente após validação, registra Experiment, executa Analytics, cria Candidate Knowledge, promove-o para `VALIDATED` e executa uma nova Decision reutilizando o conhecimento.

O teste dedicado `ame-experiment-01.e2e.test.ts` reexecuta o cenário TikTok completo após as correções, incluindo Objective, duas Metrics, Constraint, Knowledge, Library, Decision, Rule Validation, Compiler, Experiment, Analytics com observações `0.82`/`0.40`, Candidate Knowledge, Validation e Reuse. A cobertura regressiva confirma especificamente que `Smooth First Person` é rejeitado sob Constraint de terceira pessoa e que uma composição explicitamente proibida resulta em `FAILED`, bloqueando o Compiler Gate. O teste de router também persiste uma Decision com conflito hard e verifica que a procedure concreta `compile` rejeita a operação.

## 5. Analytics

A comparação não trata a existência de observação como sucesso. Cada resultado é comparado pelo operador do target.

| Target | Observed | Operator | Achieved |
|---|---:|---:|---:|
| `>= 0.75` | `0.82` | `>=` | `true` |
| `>= 0.75` | `0.40` | `>=` | `false` |

Observações ausentes ou não numéricas permanecem como não atingidas. O endpoint e a UI agora suportam observações independentes por Metric; isso ainda não constitui medição audiovisual real.

## 6. Candidate Knowledge e reutilização

O Candidate Knowledge continua isolado do Knowledge normativo até validação explícita. Depois de promovido a `VALIDATED`, ele fica disponível ao Decision Engine no ciclo seguinte. A confiança permanece na política V1 simples e reproduzível; não foi implementado um sistema estatístico avançado.

A execução anterior criou o Candidate Knowledge `#150001`, inicialmente `CANDIDATE` com confiança `0.50`, e o promoveu para `VALIDATED` com confiança `0.70`. A promoção registra aceitação da observação estrutural, não evidência de desempenho em vídeo.

## 7. Resultado por etapa

| Etapa | Resultado pós-correção |
|---|---|
| Objective | **PASS** — criado e utilizado |
| Context | **PASS** — referenciado e bloqueado |
| Knowledge consulta | **PASS** — Knowledge autorizado usado como sinal |
| Library | **PASS** — seleção passa a filtrar conflito hard contextual |
| Decision | **PASS** — seleção e justificativas determinísticas |
| Rule Validation | **PASS** — persistida e exposta por Decision |
| Compiler | **PASS** — gate e revalidação bloqueiam conflito hard |
| Output | **PASS** — output estruturado; nenhum vídeo gerado |
| Experiment | **PASS** — registro persistido |
| Analytics | **PASS estrutural** — comparação por Metric explícita; não é prova audiovisual |
| Candidate Knowledge | **PASS** — criado sem inventar desempenho |
| Validation | **PASS** — promoção explícita e rastreável |
| Knowledge Base | **PASS** — conhecimento validado disponível |
| Reuse | **PASS estrutural** — nova Decision reutiliza o conhecimento |

## 8. Limitações restantes

O build mantém um aviso de otimização de bundle acima de 500 kB. Não é uma falha do ciclo AME.

A execução não prova retenção, clareza audiovisual, coerência de câmera em mídia, continuidade real da dança ou desempenho no TikTok. Esses pontos exigiriam geração/avaliação de vídeo e permanecem fora do escopo deste experimento.

Uma chamada que restrinja deliberadamente o pool a um módulo incompatível pode produzir composição inválida; nesse caso, a Rule Validation e o Compiler devem bloquear o fluxo, não corrigir silenciosamente a entrada do usuário.

## 9. Conclusão

A AME V1 está **validada para o ciclo estrutural automatizado**. O núcleo agora filtra a incompatibilidade de primeira pessoa sem falso positivo sobre módulos compatíveis, mostra a validação contextual, bloqueia compilação inválida e registra Analytics semântico por Metric. O teste dedicado do Experimento 01, a suíte de 26 testes, o typecheck e o build passam.

A conclusão é **PASS para composição, validação, rastreabilidade, aprendizagem e reutilização estruturais** e **não aplicável para desempenho audiovisual**, que deliberadamente não foi gerado nem inferido.
