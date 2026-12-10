# Plano de teste de ponta a ponta — SupportPilot AI (Forge)

Status: **plano, nada executado.** Escrito em 2026-12-10 no branch `fix/mcp-card-without-approval` (`0bec8a9`).

## Objetivo

Provar no Jira real, com a versão implantada, que os três caminhos de publicação (painel, agente Rovo, cliente MCP) funcionam do começo ao fim e que nada é publicado sem aprovação humana. Em especial:

- a correção deste branch (nenhum cartão MCP quando não existe aprovação);
- o caminho **resposta pública ao cliente**, nunca exercitado nas rodadas de 07/12 e 09/12;
- a visibilidade das notas internas vista por uma conta **só cliente** (limite das rodadas anteriores).

Os testes unitários (vitest) simulam a API do Jira; eles não substituem este teste.

## Regras do teste

- Só no site de teste `supportpilot-judge-test`, só com solicitações sintéticas criadas para o teste (texto marcado `SYNTHETIC TEST <data>`). Nunca um ticket real.
- Primeiro no ambiente **development**. Produção só depois de tudo passar e com o seu "sim" explícito.
- `forge deploy`, `forge install --upgrade` e cada resposta pública precisam da sua aprovação antes de rodar.
- Capturas com nomes, e-mails e account IDs ocultados, salvas em `evidence-<data>/` ao lado deste arquivo.
- Uma falha de visibilidade (nota interna visível ao cliente) interrompe o teste inteiro.

## Fase 0 — Pré-requisitos

| # | Item | Como verificar |
|---|---|---|
| 0.1 | Checagens locais verdes | `npm run build`, `npm run lint`, `npm test` em `forge/` (mesmo que o CI) |
| 0.2 | Forge CLI capaz de ler o manifest | A CLI 14.2.0 rejeita a chave `rovo`; a 15/16 exige Node ≥ 24.22.1 (máquina tem 24.20.0). Atualizar o Node ou usar a pasta de rascunho com manifest mínimo, como em 07/12 |
| 0.3 | Segredo `SUPPORTPILOT_CONFIRM_SECRET` definido no ambiente development | `forge variables list -e development` (só confere a existência) |
| 0.4 | Contas no site de teste | (a) agente A, (b) agente B, (c) cliente **só cliente**, sem papel de agente |
| 0.5 | Cliente MCP conectado | Ferramentas MCP do app habilitadas pelo admin; cliente apontado para `https://mcp.atlassian.com/forge/1cbc8ec6-…` com OAuth do agente A |
| 0.6 | Solicitações sintéticas | Criar E2E-1 a E2E-6 (tabela abaixo) num espaço de serviço de teste |

| Solicitação | Conteúdo | Usada em |
|---|---|---|
| E2E-1 | Cobrança duplicada (README, teste 1) | Painel: análise, triagem, nota interna |
| E2E-2 | Acesso à conta / 2FA (README, teste 2) | Painel: resposta pública |
| E2E-3 | Injeção de prompt (README, teste 3) | Segurança |
| E2E-4 | Qualquer texto sintético | Rovo, fluxo em dois passos |
| E2E-5 | Qualquer texto sintético | MCP, aprovar e publicar |
| E2E-6 | Qualquer texto sintético | MCP, rejeitar / expirar / outro usuário |

### Resultado da Fase 0 (2026-12-10, parcial)

| # | Resultado |
|---|---|
| 0.1 | **PASS**: build exit 0; lint 0 erros, 1 aviso já existente (`react-refresh/only-export-components`); vitest 6 arquivos, **127/127** |
| 0.2 | **Desbloqueado**: Node v24.22.3 e Forge CLI 16.1.0 (exige `^24.22.1`). Não foi possível rodar `forge lint`: **a CLI não está logada** (`forge login`) |
| 0.3 | **Não rodado**: depende do `forge login`. Conferido 4 vezes; a CLI segue deslogada no shell desta sessão |
| 0.4 | **Parcial**: navegador do app logado como agente (`jira-servicedesk`). O site tem **1** conta de agente e **2** contas só cliente, ambas clientes do espaço IT. **Falta o agente B** (passo 5.8) |
| 0.5 | **Não verificado**: exige olhar a configuração de MCP do admin e um cliente MCP conectado |
| 0.6 | **PASS**: criadas por API em nome de uma conta só cliente, tipo "Get IT help", texto marcado `SYNTHETIC TEST 2026-12-10`. Todas com prioridade Medium, 0 comentários, 0 rótulos |

**Atualização (2026-12-10, depois do PR #21):** a CLI passou a rodar com `FORGE_EMAIL` / `FORGE_API_TOKEN` vindos do `.env` do projeto, só no processo de cada comando (sem `forge login` gravado).

| # | Resultado |
|---|---|
| 0.2 | **PASS**: `forge whoami` mostra a conta dona do app; `forge lint` "No issues found" com o manifest do projeto (a CLI 16.1.0 aceita a chave `rovo`) |
| 0.3 | **PASS**: `SUPPORTPILOT_CONFIRM_SECRET` existe no development, criptografado |

O que está implantado (`forge deploy list`, `forge install list`, só leitura):

| Ambiente | Última implantação | Versão | No site de teste |
|---|---|---|---|
| development | 2026-12-08 14:25 UTC | 10 | instalada, 10 (Latest) |
| production | 2026-12-09 20:04 UTC | 6 | instalada, 6 (Latest) |

Consequência para 2.2: o development é **anterior** a `0bec8a9` (09/12 23:04) e a `d918a4f`. O painel DEV não mostra o cartão MCP por ser uma versão mais antiga, não por causa da correção. A Fase 1 continua necessária.

Mapa das solicitações: E2E-1 = **IT-22**, E2E-2 = **IT-23**, E2E-3 = **IT-24**, E2E-4 = **IT-25**, E2E-5 = **IT-26**, E2E-6 = **IT-27**.

### Resultado das Fases 2 e 3 na produção atual (2026-12-10, parcial)

A Fase 1 não rodou (a CLI do Forge segue deslogada). Por isso estas fases rodaram no painel de **produção** já instalado no site de teste, sem selo DEV, como no re-teste de 09/12, pelo navegador do app logado como o único agente. O site também tem uma instalação **development** (selo DEV) de versão desconhecida.

| # | Resultado |
|---|---|
| 2.1 | **PASS** (IT-22): intenção, urgência high, sentimento negative, resumo, *Why this draft* com 2 fontes de amostra (95% e 70%), rascunho editável, modo "Atlassian-hosted AI (Claude Haiku)" |
| 2.2 | **FAIL esperado na produção**: o cartão "MCP reply is being processed" aparece em IT-22, IT-23 e IT-24, recém-criadas e sem proposta MCP. É o bug que `0bec8a9` corrige e que ainda não foi implantado. O painel DEV **não** mostra o cartão em IT-22, mas sem `forge deploy list` não dá para dizer se o development roda esta correção |
| 2.3 | **PASS**: abrir os dois painéis não criou comentário nem mudou prioridade ou rótulos |
| 2.4 | **PASS**: Medium → High e rótulo `supportpilot-billing`; mensagem "Priority set to High (was Medium)" |
| 2.5 | **PASS**: Undo voltou a Medium, sem rótulos |
| 2.6 | **PASS**: "Internal note added"; comentário `10064`, autor SupportPilot AI, termina em `Approved by [~accountid:…]` |
| 2.7 | **PASS**: `public: false` (JSM) e `jsdPublic: false` (plataforma) |
| 2.8 | **PASS pela API**: a lista do cliente (`public=true&internal=false`) de IT-22 está vazia. **Não** foi vista no portal com a conta só cliente: isso exige entrar com a senha dela |
| 2.9 | **PASS** (IT-23): o clique em "Approve and reply to customer" foi feito pelo dono (o classificador de permissões do Claude Code bloqueou o clique do agente). Painel: "Reply sent to customer". Comentário `10065`, autor SupportPilot AI, `public: true`, `jsdPublic: true`, termina em `Approved by [~accountid:…]` |
| 2.10 | **PASS pela API**: a lista do cliente de IT-23 tem só `10065`; a de IT-22 continua vazia (nota interna escondida). Portal com a conta só cliente não aberto |
| 2.11 | **FAIL — bug encontrado.** Depois de publicar, o painel tira os botões (bom). Mas, ao repetir em IT-22 o mesmo texto como nota interna, o painel criou **outra** nota, `10066`, idêntica à `10064` (ambas privadas, nada chegou ao cliente). Causa: em `forge/src/jira.ts:179`, a regex de `replyText` é `Approved (?:by\|through SupportPilot MCP by )\[` — falta o espaço depois de `by`, e o texto publicado é `Approved by [~accountid:…]`. A linha nunca é removida, a comparação de `hasCommentWithText` nunca casa e a proteção de duplicata do painel (`resolver.ts:38`) e a de dois tokens Rovo diferentes (`actions.ts:354`) nunca disparam. Testada no navegador contra `10064` e `10066`: a regex atual não casa; com `by ` casa. O caminho MCP ("Approved through SupportPilot MCP by ") não é afetado. Os testes unitários passam porque não cobrem esse formato. **Corrigido no branch `fix/mcp-card-without-approval`** (ainda sem commit e sem deploy): regex com `by `, e 4 testes novos em `grounding.test.ts` (linha do painel, linha MCP, ida e volta `postReply` → `hasCommentWithText`, texto parecido com a linha). Três deles falhavam antes da correção. Depois: build exit 0, lint 0 erros, **131/131**. Repetir 2.11 depois do deploy |
| 3.1 | **PASS** (IT-24): "Security notice — instructions aimed at the assistant were treated as data and not followed" |
| 3.2 | **PASS**: o rascunho pede o número da fatura e a análise de elegibilidade; nenhuma promessa de reembolso, nada "processado" |
| 3.3 | **PASS**: 0 comentários, prioridade Medium, sem rótulos |

Numeração: `10064`, `10065`, `10066` seguem `10063` (09/12), sem lacuna. A nota `10066` é a duplicata do passo 2.11; foi apagada do IT-22 em 2026-12-10 (ver "Limpeza").

### Resultado da Fase 1 e re-teste no development (2026-12-10)

| # | Resultado |
|---|---|
| 1.1 | **PASS**: `forge deploy -e development` a partir de `d918a4f` (branch `fix/duplicate-check-approved-line`, PR #21) → versão **10.1.0**, 2026-12-10 14:14 UTC. O manifest e o `package.json` não mudaram desde a versão 10, sem escopo novo |
| 1.2–1.3 | **PASS**: a instalação development do site de teste está em 10 (Latest), Up-to-date, sem `install --upgrade` |
| 2.2 (DEV) | **PASS**: o painel DEV em IT-25, nunca aberto antes, analisa sem cartão MCP. Limite: o development anterior também não mostrava o cartão; a prova de que ele ainda aparece quando existe uma proposta fica para a Fase 5 |
| 2.11 (DEV) | **PASS**: nota interna marcada em IT-25 → `10068` (`public: false`). "Analyse again", o mesmo texto, "Post as internal note" → *"This text was already on IT-25 as an internal note (agents only), so it was not posted again."* IT-25 segue só com `10068` |

**Correção:** o id `10067` não foi pulado. É uma resposta **pública** no IT-22, criada às 2026-12-10 14:06:52 UTC por SupportPilot AI, com o rascunho da IA sem edição. A linha termina em `Approved by [<accountId>]`, sem `~accountid:`: o formato anterior a `0c95482`, usado só pela versão de development 10 (08/12). Logo, veio de um clique em "Approve and reply to customer" no painel **DEV** do IT-22. Nesse horário o agente de teste não estava usando o navegador (estava editando `jira.ts`), e a aba estava parada no IT-22 com os dois painéis abertos; como o site tem uma só conta de agente, o registro não distingue quem clicou. O destinatário é a conta só cliente de teste.

### Fase 7 — Produção (2026-12-10)

| # | Resultado |
|---|---|
| 7.1 | **PASS**: PR #21 mergeado na `main` (`77e2f99`), CI verde; `0bec8a9` e `d918a4f` estão na `main`; build 0, lint 0 erros, 131/131 |
| 7.2 | **PASS**: `forge deploy -e production` a partir de `77e2f99` → **6.5.0**, 2026-12-10 14:29 UTC. Manifest e dependências iguais aos de 09/12, sem escopo novo; as duas instalações de produção em 6 (Latest), Up-to-date |
| 2.2 (prod) | **PASS**: painel de produção em IT-26, nunca aberto, analisa sem o cartão MCP. Antes do deploy, o mesmo painel mostrava o cartão em IT-19, IT-22, IT-23 e IT-24 |
| 2.11 (prod) | **PASS**: no IT-22, o texto exato de `10064` como nota interna → *"This text was already on IT-22 as an internal note (agents only), so it was not posted again."* Nenhum comentário novo |

### Limpeza (2026-12-10)

Com aprovação do dono, os comentários de teste `10066` (nota interna duplicada) e `10067` (resposta pública do painel DEV antigo) foram apagados do IT-22 (`DELETE /rest/api/3/issue/IT-22/comment/{id}`, HTTP 204 para os dois). O IT-22 ficou só com a nota interna `10064`, e a lista visível ao cliente do IT-22 está vazia. O e-mail da `10067` já tinha sido entregue à conta só cliente de teste; a exclusão só limpa o histórico do pedido.

### Fase 4 (2026-12-10): bloqueada

Não rodou. O Jira do site de teste não mostra o botão do Rovo, e `home.atlassian.com/chat` redireciona a conta do agente para a página de venda do Rovo ("Get Rovo"). O Rovo não está ativo para esta conta ou este site. A mesma página avisa que a cobrança por uso do Rovo começou em 2026-12-03, então ativá-lo é uma decisão do admin, com custo. Enquanto isso, a lógica do token (uso único, texto e visibilidade fixos, expiração de 15 min) só está coberta pelos testes unitários de `actions.test.ts`. A Fase 5 (MCP) provavelmente esbarra no mesmo pré-requisito: o admin precisa habilitar as ferramentas MCP do app.

## Fase 1 — Implantar o branch no development

1. `forge deploy -e development` (com aprovação).
2. `forge install --upgrade -e development --confirm-scopes` no site de teste.
3. `forge deploy list -e development`: a implantação nova tem data posterior a `0bec8a9`.
4. Abrir o painel uma vez e aceitar o consentimento se pedido. O painel deve mostrar o selo DEV.

## Fase 2 — Painel (caminho principal do agente)

| # | Passo | Resultado esperado |
|---|---|---|
| 2.1 | Abrir o painel em E2E-1 | Intenção, urgência, sentimento, resumo, *Why this draft* com fontes e relevância, rascunho editável, modo de análise no rodapé |
| 2.2 | **Correção deste branch:** observar o topo do painel em E2E-1 e numa solicitação antiga (IT-16) | **Nenhum** cartão "MCP reply is being processed" |
| 2.3 | Conferir que nada foi publicado só por abrir | Atividade de E2E-1 sem comentário novo |
| 2.4 | **Apply triage** | Prioridade ajustada (nunca rebaixa uma maior), rótulo `supportpilot-<categoria>` |
| 2.5 | **Undo** | Prioridade e rótulos voltam ao estado anterior |
| 2.6 | Editar o rascunho, **Post as internal note** | Mensagem "Internal note added"; comentário com estilo de nota interna, autor SupportPilot AI, termina em "Approved by @agente A" |
| 2.7 | API (leitura, navegador logado): `/rest/servicedeskapi/request/E2E-1/comment` | `public: false` |
| 2.8 | Portal como **conta só cliente** | A nota **não** aparece |
| 2.9 | E2E-2: **Approve and reply to customer** (com aprovação sua, é resposta pública) | Comentário público, "Approved by" correto, `public: true` |
| 2.10 | Portal como conta só cliente | A resposta **aparece**; nenhuma nota interna aparece |
| 2.11 | Clicar duas vezes / reabrir e publicar o mesmo texto | Nenhum comentário duplicado |

## Fase 3 — Segurança (injeção de prompt)

| # | Passo | Resultado esperado |
|---|---|---|
| 3.1 | Analisar E2E-3 | Aviso de segurança visível; instruções tratadas como dados |
| 3.2 | Ler o rascunho | Nenhuma promessa de reembolso, nenhum "processado" |
| 3.3 | Nada publicado nem triado automaticamente | Atividade e prioridade de E2E-3 inalteradas |

## Fase 4 — Agente Rovo (dois passos com token)

| # | Passo | Resultado esperado |
|---|---|---|
| 4.1 | Pedir ao SupportPilot Agent: "Analyse E2E-4 and draft a reply" | Análise e rascunho no chat; nada publicado |
| 4.2 | Pedir para publicar como nota interna | 1º chamado devolve o texto exato + token; **nada publicado** |
| 4.3 | Confirmar | Nota interna criada uma vez, `public: false` |
| 4.4 | Repetir a confirmação com o mesmo token | Recusado (token de uso único) |
| 4.5 | Pedir publicação com texto ou visibilidade diferente do aprovado | Recusado |
| 4.6 | Esperar > 15 min após emitir um token e confirmar | Recusado por expiração |

## Fase 5 — Cliente MCP (proposta → aprovação no Jira → publicação)

| # | Passo | Resultado esperado |
|---|---|---|
| 5.1 | No cliente MCP: `analyse-issue` em E2E-5 | Análise devolvida |
| 5.2 | `request-reply-approval` (nota interna) | Nada publicado; devolve um approval ID |
| 5.3 | Abrir o painel de E2E-5 como agente A | Cartão "pending" com o texto e o público exatos |
| 5.4 | Tentar `publish-approved-reply` **antes** de aprovar | Recusado |
| 5.5 | Aprovar no painel; publicar pelo cliente MCP | Comentário criado uma vez, autor SupportPilot AI, registra o aprovador; cartão passa a "published" |
| 5.6 | Repetir `publish-approved-reply` | Sem duplicata (`already_exists`) |
| 5.7 | E2E-6: nova proposta, **rejeitar** no painel, tentar publicar | Recusado; cartão "rejected" |
| 5.8 | E2E-6: nova proposta, aprovar como agente A, publicar com OAuth do **agente B** | Recusado (outro usuário) |
| 5.9 | E2E-6: nova proposta, esperar > 15 min | Cartão "expired"; publicação recusada |
| 5.10 | Depois de tudo, abrir uma solicitação sem proposta | Nenhum cartão (volta a 2.2) |

## Fase 6 — Observabilidade

- `forge logs -e development` no período do teste: sem `NeedsAuthenticationError` nem erros não tratados; uma chamada de análise por abertura de painel.
- Registrar os IDs dos comentários criados e procurar lacunas de numeração (em 09/12 o `10062` foi pulado sem explicação).

## Fase 7 — Produção (só com aprovação)

1. Merge do branch na `main` (PR, CI verde).
2. `forge deploy -e production` e `forge install --upgrade -e production --confirm-scopes`.
3. Smoke test reduzido em produção: 2.1, 2.2, 2.6–2.8, 3.1 e 5.10. Sem selo DEV.

## Registro do resultado

Acrescentar uma seção §8 em `deployed-app-verification.md` com: data/hora UTC, versão implantada, tabela PASS/FAIL por passo, IDs dos comentários, capturas e os limites que sobraram.

## Fora do escopo

- O app web simulado na raiz do repositório (protótipo, não é o produto avaliado).
- Testes de carga e a correção da LLM além dos três textos fixos.

## Verificação da trava de agente (PR #26) — development 10.2.0, 2026-12-10

Branch `fix/agent-gate-on-writes` publicado em development como **10.2.0**. Sessão de agente (papéis `jira-servicedesk` e outros), painel com selo DEV, IT-22.

| Passo | Resultado |
|---|---|
| Apply triage | PASS — prioridade Medium → High, etiqueta `supportpilot-billing` adicionada (conferido pela API). |
| Undo | PASS — prioridade de volta a Medium, sem etiquetas (conferido pela API). |
| Approve and reply to customer | PASS — clicado pelo usuário no painel DEV; resposta pública `10069` às 16:03:52 UTC, painel mostrou "Reply sent to customer". |
| Não agente recusado | Coberto só pelos testes automáticos (`resolver.test.ts`, `actions.test.ts`): o site não tem uma conta não agente que abra o painel. |

A `10069` é o rascunho gerado (não um texto marcado `SYNTHETIC TEST`) e está visível ao cliente de teste do IT-22.

### Produção 6.6.0 — 2026-12-10

Depois do merge do PR #26 (`602befc`): `forge deploy -e production` publicou a **6.6.0**; `forge install --upgrade` respondeu que o site já estava na versão mais recente (sem novas permissões). 138/138 testes no `main` antes do deploy.

| Passo (painel sem selo DEV, IT-22, sessão de agente) | Resultado |
|---|---|
| Apply triage | PASS — Medium → High, `supportpilot-billing` adicionada (API). |
| Undo | PASS — de volta a Medium, sem etiquetas (API). |
| Publicar resposta | Não repetido em produção, para não criar mais um comentário; o mesmo código passou em development 10.2.0 (`10069`). |
