# Checklist de encerramento com evidências — SupportPilot AI

Data: 2026-12-14. `main` em `7f1c393` (PR #45). Produção: **6.9.0**, implantada a partir do `77bf7d5`; nenhuma mudança em `forge/` desde então (PRs #43–#45 só tocaram em documentação). Devpost atualizado em 2026-12-14.
Development no site de teste: **10.3.0**.

**Atualização 2026-12-19:** a produção passou para **6.11.0** (development 10.5.0), com a correção do PR #53 (nova tentativa quando a resposta do modelo vem cortada ou sem JSON). Com o merge do PR #53, o `main` (`30dab4e`) volta a ser o que a produção executa. Manifesto e escopos sem mudança. Os testes ao vivo citados abaixo como "produção 6.9.0" foram feitos nessa versão e continuam válidos como registro. Fonte: descrição do PR #53 [INSPECIONADO; a versão em produção não foi consultada nesta revisão].

Cada item só conta como concluído quando há uma evidência que outra pessoa
consegue conferir: um comentário no Jira, uma resposta da API, um commit, uma
execução de CI ou uma captura. "Os testes automáticos passam" não conta para
os itens de validação real.

## Resultado medido

**33 de 47 pontos (70%)** dos itens de validação e encerramento (29/47 em 2026-12-14; +4 com o item 13, MCP, verificado ao vivo em 2026-12-16).

Esse número mede **a prova final**, não o produto construído: as
funcionalidades estão implementadas e testadas no código, e a submissão está
publicada. O que falta é, sobretudo, validação que depende de ações fora do
código (Rovo no site dos juízes e recusa de token por outro utilizador, uma conta que não seja agente, uma KB real).

**Critério de saída atingido em 2026-12-14.** Todas as decisões pendentes foram tomadas (ver abaixo). O projeto está encerrado para o Codegeist 2026.

## Itens

Pontos: os pesos da lista original. ✓ = concluído com evidência; ◐ = parcial
(conta 0); ✗ = pendente ou bloqueado (conta 0); ⊘ = aceito como limitação da
plataforma, documentado (conta 0).

### Submissão

| # | Item | Pts | Estado | Evidência / o que falta |
|---|---|---|---|---|
| 1 | Vídeo atual com menos de 5 minutos | 2 | ✓ | `VdxwCPJgTeE`: **2:32** (`PT2M32S`), público, conferido no YouTube em 2026-12-10. |
| 2 | Categoria e prêmios bônus selecionados no formulário Devpost | 2 | ✓ | Lido no formulário (logado, nada salvo) em 2026-12-10: status **SUBMITTED, 5/5**; categoria **Apps for Business Teams**; bônus **Best app with Atlassian MCP** (o campo aceita só um prêmio, e o Rovo não está escolhido); link de instalação idêntico ao do README (1450 caracteres); App ID `1cbc8ec6-…`; vídeo `VdxwCPJgTeE`; as três declarações de elegibilidade marcadas. |
| 3 | Link de instalação validado como um jurado | 3 | ✓ | 2026-12-14, site de desenvolvedor criado do zero: instalado pelo link público e Path A percorrido de ponta a ponta seguindo o README, com agente e cliente em navegadores separados. Pedido **IS-1** aberto pelo portal por uma conta `customer`; nota interna `10000` (`jsdPublic: false`) não vista pelo cliente; resposta pública `10001` vista pelo cliente; follow-up do cliente `10002`. Dois defeitos achados e corrigidos: (a) em sites novos, *Add customers* é recusado e o cliente só entra depois de ligar *"Allow customers to get support in Jira Service Management"* na administração — o README passou a dizer isso (branch `docs/readme-item3-clean-site`); (b) a análise ignorava o follow-up — corrigido nos PRs #38 e #40 e verificado na produção 6.8.0: resumo e rascunho respondem ao follow-up, nada publicado (IS-1 com 3 comentários, Medium, sem etiquetas). Limitação registrada no README: depois da nota interna, *Analyse again* gera um rascunho novo, que o agente precisa ler antes de aprovar. Capturas 01–24 locais, fora do repositório, com `INDEX.md`; precisam de revisão de privacidade antes de publicar. |

### Validação funcional

| # | Item | Pts | Estado | Evidência / o que falta |
|---|---|---|---|---|
| 4 | Resposta pública é pública no Jira | 4 | ✓ | `10065` (IT-23, produção 6.5.0): `public: true`; vista pelo cliente no portal. `10069` (IT-22, development 10.2.0, com a trava de agente). |
| 5 | Nota interna não é vista pelo cliente | 5 | ✓ | `10064` (IT-22): `public: false` e `jsdPublic: false`. No IT-21, uma conta **só cliente** viu no portal apenas a pública `10060`; a interna `10059` não aparece. |
| 6 | "Approved by" com o nome do agente | 2 | ✓ | Portal do IT-23 visto por conta só cliente: *Approved by @<nome do agente>* (captura 6 do README). |
| 7 | Apply triage e Undo em produção | 3 | ✓ | Produção 6.6.0, IT-22: Medium → High + `supportpilot-billing`, e de volta (API). |
| 8 | Busca real na base de conhecimento e em pedidos resolvidos | 3 | ✗ | O site de teste não tem artigos de KB: o IT-22 usou as fontes de amostra (marcadas como amostra). Falta um site com KB e um pedido resolvido parecido. |

### Segurança e permissões

| # | Item | Pts | Estado | Evidência / o que falta |
|---|---|---|---|---|
| 9 | Agente autorizado publica e faz a triagem | 3 | ✓ | Com a trava (PR #26): publicação `10069` e triagem em development 10.2.0; triagem e Undo em produção 6.6.0. |
| 10 | Não agente não consegue escrever | 4 | ⊘ | **Aceito sem pontuação como limitação da plataforma** (decisão de 2026-12-14): para quem não é agente do JSM, o Jira não mostra o painel do SupportPilot, então não há caminho pela interface até as ações de escrita. A defesa no servidor existe e é coberta por testes automáticos, mas não foi exercida ao vivo. Teste manual **bloqueado pela plataforma** (2026-12-14). Conta de teste com só `jira-software`, sem `jira-servicedesk`, papel *Member* no IT; no IT-21 a API deu `SERVICEDESK_AGENT: false` e `ADD_COMMENTS`/`EDIT_ISSUES: true`. A conta abre o IT-21, mas o Jira não mostra o SupportPilot: sem ícone sob o título, sem entrada em *Mais ações*, nada na paleta (Ctrl+K). Não há como chegar às ações de escrita do app pela interface; a recusa do servidor (*"Only a Jira Service Management agent…"*) não foi alcançada e segue só nos testes automáticos (`resolver.test.ts`, `actions.test.ts`). Que o JSM oculta painéis de apps para não agentes é inferência, sem documentação conferida. IT-21 inalterado (6 comentários, Medium, sem etiquetas). Capturas locais, fora do repositório. |
| 11 | Injeção de prompt e fallback sem publicação automática | 3 | ◐ | Injeção: PASS no IT-24 (aviso de segurança, rascunho sem promessa, nada publicado). Fallback com a IA indisponível ou saída inválida: só testes automáticos. |

### Bônus e demonstração

| # | Item | Pts | Estado | Evidência / o que falta |
|---|---|---|---|---|
| 12 | Rovo: análise, confirmação, publicação, recusa de token | 4 | ◐ | **Parcial**: em 2026-12-16, no `one-atlas-igij`, produção 6.9.0, ITS-6267, foram testadas a análise, confirmação do texto e audiência, publicação de nota **interna** `84938` e reutilização do token com resultado `already_posted`, sem duplicata. A nota `public: false` foi conferida pela API. Registo e capturas locais, não publicados: `docs/screenshots/rovo-mcp-2026-12-16-local/INDEX.md`; algumas capturas estão cortadas. Pendente: rejeição por outro utilizador e disponibilidade no site dos juízes. Detalhes e limitações no [relatório E2E](../e2e-final-2026-12-16/FINAL-E2E-REPORT.md). Não é a prova MCP do item 13. |
| 13 | MCP: proposta, aprovação no painel, publicação | 4 | ✓ | **Verificado ao vivo em 2026-12-16** na produção **6.9.0**, site de teste `supportpilot-judge-test`, sem mudança de código. Cliente MCP: VS Code (Copilot) ligado ao servidor `https://mcp.atlassian.com/forge/1cbc8ec6-…` com OAuth. Pedido **IT-25** (tipo de pedido *Get IT help*). (1) `analyse-issue` devolveu a análise (modo LLM, fonte IT-13). (2) `request-reply-approval` com audiência `internal` devolveu `approval_required`; nada foi publicado. (3) No painel SupportPilot de **produção** apareceu *"MCP reply needs your review"* com o texto exato e a audiência; aprovado com *Approve exact text* (o painel DEV do mesmo pedido não mostra a proposta, porque ela fica no armazenamento da produção). (4) `publish-approved-reply` devolveu `{"status":"posted","visibility":"internal"}`. Conferido pela API (`/rest/servicedeskapi/request/IT-25/comment`): uma única nota nova, `public: false`, criada às 19:06:08 UTC, com o texto aprovado e a linha *"Approved through SupportPilot MCP by …"*. O console de desenvolvedor mostrou as chamadas MCP no `supportpilot-judge-test`, ambiente Production. Notas: (a) o OAuth do cliente MCP fica ligado ao site escolhido no primeiro consentimento; ao reconectar, o VS Code não voltou a perguntar o site, e pedidos de outro site deram `Jira API 404`; (b) durante o teste entraram no IT-25 duas respostas **públicas** pelo painel (19:04:41 e 19:04:49 UTC), por cliques em *Approve and reply to customer*: não vieram do MCP. Capturas: não foram feitas. |

### Fecho

| # | Item | Pts | Estado | Evidência / o que falta |
|---|---|---|---|---|
| 14 | Devpost, README, vídeo e produção descrevem o mesmo produto | 3 | ✓ | 2026-12-14: a produção **6.9.0** é o `main`, e o Devpost foi alinhado com o README novo. *Testing instructions*: o bloco do cliente foi trocado pelos 6 passos do Path A (interruptor *Portal-only customers* quando *Add customers* é recusado, nota interna, **Send this text to the customer**, follow-up). *About the project*: aponta para "How to test (for judges)", Path A; ganhou o item *Keep the same reviewed text* e uma nota dizendo que o vídeo é de uma versão anterior. Página pública conferida (lida, nada salvo): as três mudanças aparecem e a referência antiga "End-to-end: customer and support agent" sumiu. Formulário conferido depois de salvar, numa leitura separada sem salvar nada: *Testing instructions* com o bloco de 6 passos idêntico ao texto proposto, as 7 frases-chave presentes, a frase antiga "Use a private window…" ausente, e os blocos *Requirements*, Rovo e MCP intactos; link de instalação com 1450 caracteres; vídeo `VdxwCPJgTeE`; status **SUBMITTED, 5/5**; categoria **Apps for Business Teams**; bônus **Best app with Atlassian MCP**. Antes: a produção 6.7.0 era o `main`; o README descreve a trava de agente e o token do Rovo como são (PRs #28 e #31); o link e o vídeo do Devpost são os mesmos do README. Em 2026-12-10 o Devpost recebeu o requisito de acesso de agente e o percurso cliente–agente, na página pública e nas instruções de teste do formulário (texto em `devpost-text-changes.md`). Conferido depois de salvar: a submissão continua SUBMITTED, com a mesma categoria e o mesmo bônus. |
| 15 | Decisão formal sobre o onboarding | 2 | ✓ | Decisão registrada em 2026-12-14: congelar o onboarding depois do PR 2; os PRs 3 e 4 ficam fora desta entrega. O PR 2 está no `main`; a decisão consta também em **Decisões de encerramento** abaixo. |

## Percurso cliente → agente → cliente no site de teste (não conta pontos)

A central de ajuda (`/servicedesk/customer/portals`) é a porta de entrada do
cliente. Ela mostra ainda o conteúdo padrão do modelo (destaque, carrossel e
vídeo "How to create a help center"), o que não atrapalha: os jurados usam o
próprio site, e não há plano de personalizá-la nem de pô-la no README.

Evidência por etapa, conferida pela API em 2026-12-10 (contas identificadas
só pelo tipo):

| Etapa | Estado | Evidência |
|---|---|---|
| 1. Cliente abre a central de ajuda | ✓ | Página acessível, com o IT Service Project e a busca; captura local, fora do repositório. |
| 2. Cliente cria o pedido no portal | ✓ | **IT-21** (2026-12-08): quem criou é quem relatou, uma conta do tipo `customer`. Os IT-22 a IT-27 foram criados pela API em nome de um cliente, não pelo portal. |
| 3. Agente abre o pedido e o SupportPilot analisa | ✓ | IT-21 no painel (capturas do README e do Devpost). |
| 4. Agente aprova nota interna e resposta pública | ✓ | IT-21: `10059` interna e `10060` pública, as duas com "Approved by". |
| 5. Cliente vê só a resposta pública | ✓ | Conta só cliente viu `10060` e não viu `10059` (item 5). Captura 6 do README: IT-23 visto pela conta só cliente. |
| 6. Cliente responde de novo e o agente reanalisa | ◐ | 2026-12-10, IT-21. Cliente (conta `customer`, quem abriu o pedido, sessão no navegador do app) publicou pelo portal o comentário público `10070`: *office Wi-Fi*, *ethernet* estável, *VPN client version 5.2*. Agente (outra sessão, no Chrome) abriu o pedido; os painéis de produção 6.7.0 e DEV 10.3.0 analisaram de novo. **Wi-Fi e ethernet: aparecem** no tipo de pedido, no resumo, no "Why this draft" e nos dois rascunhos ("Since the VPN stays connected all day on ethernet, please use a network cable…"). **Versão 5.2: não aparece** em nenhum dos dois. O texto entra no modelo (está no mesmo comentário que o Wi-Fi), então é escolha do modelo, não falta de dado; o rascunho só deixou de sugerir "instalar a versão mais recente do cliente VPN", que a resposta anterior (`10060`) sugeria. Nada foi publicado: o IT-21 continua com `10059`, `10060` e `10070`. Capturas locais, fora do repositório. |
| 7. Gravação contínua do percurso inteiro | ✗ | Não existe; o vídeo de 2:32 mostra o lado do agente. Opcional, não exigido pelo Codegeist. |

A etapa 6 passou no essencial: a análise usa a nova resposta do cliente. Fica
aberto se o rascunho deveria citar fatos como a versão do cliente VPN; isso é
ajuste de prompt, não defeito de leitura, e não bloqueia a submissão.

## O que destrava cada ponto restante

| Quem | Ação | Itens |
|---|---|---|
| Você + eu | KB real: um artigo de base de conhecimento ou um pedido resolvido no site limpo, e analisar um pedido parecido (o item 3 já foi feito em 2026-12-14) | 8 |
| Você | Verificar o Rovo no site dos juízes e a recusa de token por outro utilizador; o fluxo de nota interna já foi testado em outro site | 12 |

## Critério de saída proposto

Pronto quando os itens **1–7, 9 e 14** estiverem ✓ (27 de 47 pontos) e o
item 10 estiver documentado como limitação da plataforma. (Critério original:
1–7, 9, 10 e 14, 31 pontos; revisto em 2026-12-14 porque o item 10 não pode
ser fechado pela interface.)
Rovo e MCP (12, 13) só entram se você decidir concorrer com prova de ponta a
ponta; a KB real (8) entra se o site limpo tiver artigos.

Estado em 2026-12-14: **critério revisto atingido** (29/47 medidos; limiar de
27/47). A partir de agora, só correções de defeito, de requisito oficial ou de
segurança.

Atualização em 2026-12-16: o item 13 (MCP) passou a ✓ com prova de ponta a
ponta na produção 6.9.0, sem mudança de código: **33/47**. O item 12 (Rovo)
passou a ◐ após o teste no `one-atlas-igij`; permanece sem pontos enquanto
os dois cenários pendentes não forem verificados.

## Decisões de encerramento (2026-12-14)

**A7 — Dependências (`npm audit --omit=dev` em `forge/`):** 0 críticas, 9 altas, 7 moderadas. Todas indiretas, vindas de `@forge/react`, `@forge/bridge` e `@forge/manifest` (pacotes da Atlassian). A única advisory com CVE diretamente identificável é GHSA-c8x8-7fp4-3x9w (XSS em paste do ProseMirror) — **não alcançável** no painel SupportPilot (o UI Kit não expõe paste de HTML arbitrário). Fix requer major bump em pacotes da Atlassian (`isSemVerMajor: true`), fora do controlo do app. **Risco aceite** (INFERIDO: a não-alcançabilidade é inferida, não verificada por auditoria de código). Ação pós-Codegeist: actualizar `@forge/react` e `@forge/bridge` quando a Atlassian publicar versões sem a vulnerabilidade.

**B4b — "Approved by @agente" visível para o cliente:** mantido. O README e o Devpost descrevem este comportamento explicitamente. Mudar agora exigiria alterações coordenadas em código, README e Devpost durante o período de julgamento. Decisão: manter o comportamento actual.

**Onboarding — PRs 3 e 4:** adiar para depois desta entrega. Evidência: o PR 2
já está no `main`; a revisão em `docs/onboarding-design/review.md` documenta o
plano original de PRs 2–4; e a decisão de encerramento é congelar o onboarding
após o PR 2. Os PRs 3 e 4 não fazem parte da submissão do Codegeist 2026.

**Credenciais do `.env` local lidas por um agente (decisão de 2026-12-19):** em
2026-12-18, durante a sessão E2E conjunta, um agente leu o `.env` local e o
conteúdo apareceu na saída da ferramenta e no histórico daquela conversa. O
arquivo nunca foi rastreado pelo git: está no `.gitignore` e não aparece em
nenhum commit, então nada foi publicado no repositório. O proprietário avaliou
o risco e decidiu **aceitá-lo sem trocar as credenciais**. Regra mantida: nenhum
agente lê ou mostra o `.env`; quando precisam dos valores, eles entram só no
ambiente do processo.
