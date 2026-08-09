# AME — PROJECT HANDOFF / RECOVERY PACK
## Documento de continuidade — V1

**Objetivo:** permitir continuar a AME em outra plataforma sem depender do histórico do Cloud ou desta conversa.

---

## 1. REGRA PRINCIPAL

O Cloud é apenas uma ferramenta de implementação. O projeto é o conjunto de:

- código-fonte;
- banco/schema e dados necessários;
- arquitetura;
- testes;
- documentação;
- decisões técnicas;
- changelog;
- bugs conhecidos;
- próximos passos.

**Nunca reconstruir a AME do zero antes de analisar o estado existente.**

Ao migrar:
1. importar o código atual;
2. analisar a estrutura;
3. executar/inspecionar os testes existentes;
4. ler este documento;
5. identificar o último ponto concluído;
6. continuar somente a partir daí.

---

# 2. VISÃO DA AME

A hipótese central é:

> É possível transformar conhecimento estruturado em decisões reutilizáveis, executar essas decisões, medir resultados, gerar conhecimento candidato, validá-lo e reutilizá-lo em novos experimentos.

A AME não deve ser tratada apenas como gerador de prompts ou vídeos.

Vídeo é apenas um primeiro caso de uso.

Possíveis domínios futuros:
- conteúdo;
- marketing;
- design;
- desenvolvimento;
- pesquisa;
- automação;
- prompts;
- workflows.

---

# 3. CICLO CENTRAL

O fluxo que deve ser preservado:

Objective
→ Context
→ Knowledge
→ Library
→ Decision
→ Rule Validation
→ Compiler
→ Output
→ Experiment
→ Analytics
→ Candidate Knowledge
→ Validation
→ Knowledge Base
→ Reuse

A V1 só deve ser considerada funcional quando esse ciclo puder ser demonstrado de ponta a ponta.

---

# 4. ESTADO ATUAL DA V1

O protótipo já possui estrutura funcional para:

- Knowledge Base;
- Library;
- Objective;
- Metrics;
- Constraints;
- Context;
- Decision Engine;
- Rule Engine;
- Compiler;
- Laboratory / Experiments;
- Analytics;
- Candidate Knowledge;
- Validation;
- Confidence Events;
- Traceability;
- testes automatizados;
- integração LLM com fallback.

O protótipo já demonstrou o ciclo principal em execução.

**Importante:** isso não significa que a V1 esteja 100% validada. Existem correções identificadas abaixo.

---

# 5. PROBLEMAS IDENTIFICADOS NO REVIEW DO PROTÓTIPO

## P0 — Compiler Gate

A arquitetura exige:

Decision
→ Rule Validation
→ PASSED / PASSED_WITH_WARNINGS
→ Compiler

O endpoint de compilação precisa verificar explicitamente a existência de uma validação aprovada antes de compilar.

### Correção obrigatória

Bloquear:
- validation inexistente;
- FAILED.

Permitir:
- PASSED;
- PASSED_WITH_WARNINGS, conforme a política da V1.

O Compiler não pode contornar silenciosamente o Rule Engine.

---

## P0 — Analytics / Metrics

A avaliação de métricas precisa comparar:

- target;
- operator;
- observed.

E produzir:

- achieved = true/false.

Exemplo:

`>= 0.75` + `0.82` → achieved = true

`>= 0.75` + `0.40` → achieved = false

Não considerar uma métrica atingida apenas porque existe um valor observado.

---

## P1 — Teste End-to-End

Criar teste automatizado que percorra:

Objective
→ Context
→ Knowledge
→ Library
→ Decision
→ Rule Validation
→ Compiler
→ Experiment
→ Analytics
→ Candidate Knowledge
→ Validation
→ Knowledge Reuse

O teste deve verificar dados e estados, não apenas HTTP 200.

---

## P1 — Decision Engine

A seleção determinística atual é simplificada e pode selecionar módulos pela posição, como `modules.slice(0, 4)`.

Isso é aceitável como simplificação inicial, mas precisa evoluir.

A seleção deve considerar, de forma determinística e explicável:

- objetivo;
- contexto;
- compatibilidade;
- dependências;
- incompatibilidades;
- conhecimento autorizado;
- confiança.

Não implementar ainda um sistema de IA complexo.

---

## P2 — Confidence

O sistema de confiança atual é simplificado para V1.

Não substituir agora por um modelo estatístico complexo.

Evolução futura pode considerar:
- qualidade da evidência;
- independência das evidências;
- resultados experimentais;
- contexto;
- contradições;
- idade do conhecimento.

---

# 6. O QUE NÃO FAZER AGORA

Não reconstruir a arquitetura.

Não adicionar:
- marketplace;
- múltiplos agentes complexos;
- automações avançadas;
- pesquisa automática em grande escala;
- dezenas de novos módulos;
- sistema estatístico sofisticado de confiança.

Primeiro provar o núcleo.

---

# 7. CRITÉRIO DE SUCESSO DA V1

A AME deve conseguir:

1. criar um Objective;
2. definir Context;
3. consultar Knowledge;
4. selecionar Library Modules;
5. tomar uma Decision;
6. validar a Decision com Rule Engine;
7. impedir compilação quando a validação não for permitida;
8. compilar um Output válido;
9. registrar um Experiment;
10. calcular Analytics corretamente;
11. criar Candidate Knowledge;
12. validar/promover conhecimento;
13. reutilizar esse conhecimento em uma nova Decision.

O ponto mais importante é demonstrar melhoria ou reutilização baseada em evidência, não apenas geração de interface.

---

# 8. PROTOCOLO DE MIGRAÇÃO

Quando o Cloud ficar sem créditos ou o projeto precisar mudar de plataforma:

### Passo 1
Copiar o ZIP/código-fonte mais recente.

### Passo 2
Copiar este arquivo junto com o projeto.

### Passo 3
Preservar:
- package/dependencies;
- variáveis de ambiente;
- schema/migrations;
- seed;
- testes;
- configurações;
- arquivos de build.

### Passo 4
Na nova plataforma, NÃO pedir “crie a AME”.

Usar uma instrução de continuidade:

> “Este é um projeto existente. Analise o código e o AME_PROJECT_HANDOFF.md. Não reconstrua a aplicação. Identifique o último estado implementado, execute os testes disponíveis e continue somente a partir dos próximos passos documentados.”

### Passo 5
Primeiro fazer a nova plataforma conseguir:
- instalar;
- iniciar;
- testar;
- acessar o banco;
- executar o fluxo existente.

Só depois alterar código.

---

# 9. PROMPT DE RECUPERAÇÃO PARA OUTRA IA

Use este prompt junto com o código:

```text
Este é um projeto EXISTENTE chamado AME Framework.

Não reconstrua o projeto do zero.

Leia primeiro:
1. AME_PROJECT_HANDOFF.md
2. documentação arquitetural disponível
3. código-fonte
4. schema/migrations
5. testes
6. configurações

Objetivo:
continuar exatamente de onde o desenvolvimento parou.

Primeiro faça um diagnóstico do estado atual.

Informe:
- o que já funciona;
- o que está parcialmente implementado;
- quais testes passam;
- quais testes falham;
- quais problemas conhecidos ainda existem;
- qual é o próximo passo correto.

Não altere arquitetura sem justificar.

Não substitua componentes funcionais por versões novas apenas por preferência.

Depois do diagnóstico, continue a implementação somente dos itens pendentes no handoff.

PRIORIDADE ATUAL:

P0:
1. Compiler exigir Rule Validation válida.
2. Analytics calcular corretamente achieved para Metrics.

P1:
3. Teste automatizado end-to-end.
4. Melhorar seleção determinística do Decision Engine.

P2:
5. Evolução futura do sistema de Confidence.

Critério de conclusão:
demonstrar o ciclo completo:

Objective
→ Context
→ Knowledge
→ Library
→ Decision
→ Rule Validation
→ Compiler
→ Output
→ Experiment
→ Analytics
→ Candidate Knowledge
→ Validation
→ Knowledge Reuse.

Não considere concluído apenas porque o código foi escrito.
Execute testes e informe os resultados.
```

---

# 10. PRINCÍPIO DE CONTINUIDADE

Cada nova versão deve registrar:

- versão;
- data;
- alterações;
- testes;
- bugs encontrados;
- decisões técnicas;
- próximos passos.

**Nunca depender apenas da memória de uma IA ou plataforma.**

---

# 11. ESTADO DESTE HANDOFF

Este documento representa o estado conhecido após o review do protótipo V1.

Ele deve ser atualizado depois de cada ciclo importante:

`implementação → teste → review → correção → novo snapshot`.

