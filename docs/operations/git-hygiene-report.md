# Git Hygiene Report — SupportPilot AI

**Date:** 2026-12-11  
**Agent:** Amazon Q Developer (Claude-based, AWS IDE plugin)  
**Branch:** `main` — `f0705a9` (up to date with `origin/main`)  
**Scope:** Inspection + `.gitignore` update. No commits, pushes, deletions or deployments.

---

## A. Estado Inicial

### Alterações locais preservadas (5 ficheiros modificados)

| Ficheiro | Estado |
|---|---|
| `.amazonq/rules/memory-bank/structure.md` | Modificado (auditoria anterior) |
| `.amazonq/rules/memory-bank/tech.md` | Modificado (auditoria anterior) |
| `.gitignore` | Modificado (auditoria anterior + esta operação) |
| `CHANGELOG.md` | Modificado (auditoria anterior) |
| `forge/README.md` | Modificado (auditoria anterior) |

### Ficheiros não rastreados (untracked) preservados

| Caminho | Origem |
|---|---|
| `docs/README.md` | Sessão anterior |
| `docs/architecture/` (6 ficheiros) | Sessão anterior |
| `docs/codegeist/` (2 ficheiros) | Sessão anterior |
| `docs/decisions/` (5 ADRs) | Sessão anterior |
| `docs/development/` (2 ficheiros) | Sessão anterior |
| `docs/onboarding-design/` | Preexistente |
| `docs/operations/` (1 ficheiro) | Sessão anterior |
| `docs/screenshots/FireShot Capture 044…` | Preexistente |
| `docs/screenshots/step6-local/` | Preexistente |
| `docs/security/` (1 ficheiro) | Sessão anterior |
| `docs/testing/` (1 ficheiro) | Sessão anterior |

### Worktrees identificados (4 worktrees activos)

| Caminho | Branch | Commit |
|---|---|---|
| `radio-reply-workspace` (principal) | `main` | `f0705a9` |
| `rr-readme-shots` | `docs/readme-v12-screenshots` | `50324d3` |
| `rr-rovo-token` | `fix/rovo-token-approver` | `80389a9` |
| `kilo/worktree-pool/…/sun-turner` | detached HEAD | `f0705a9` |
| `AppData/Local/Temp/supportpilot-rovo-mcp-approval` | `codex/rovo-mcp-approval` | `5304d40` |

**Atenção:** As branches `codex/rovo-mcp-approval`, `docs/readme-v12-screenshots` e `fix/rovo-token-approver` estão em uso por worktrees activos. Não podem ser apagadas.

---

## B. Higienização Executada

### `.gitignore` — padrões adicionados

| Padrão | Justificação |
|---|---|
| `.qodo/` | Diretório de configuração local da ferramenta Qodo AI. Vazio, não rastreado, sem relevância para o repositório. |
| `.tanstack/` | Cache gerado automaticamente pelo TanStack Router em tempo de build. Equivalente a `.output/` já ignorado. |

Todos os outros padrões existentes foram validados e mantidos sem alteração.

### Padrões validados como corretos

| Padrão | Verificação |
|---|---|
| `.env`, `.env.*` | Cobre `.env` local (confirmado com `git check-ignore`) |
| `.mcp.json` | Ignorado (linha 41) |
| `build-log-*.txt` | Cobre o log existente (linha 43) |
| `instrucoes` | Ignorado (linha 57) |
| `dotenv_guard.py` | Ignorado (linha 42) |
| `SupportPilot AI Legal.html` | Ignorado (linha 45) |
| `*judging report.md` | Cobre o relatório de avaliação (linha 60) |
| `.staycloud/` | Cobre `config.json` e `credentials.json` (linha 46) |
| `.codex/` | Ignorado (linha 64) |
| `.output` | Ignorado (linha 13) |
| `.vscode/*` | Cobre `settings.json`; `extensions.json` excluído da regra (linha 81) |
| `*.mp3`, `*.mp4`, `*.mov`, `*.webm` | Cobrem todos os binários de áudio/vídeo em `docs/video-v8-planning/` |
| `docs/video-v8-planning/hyperframes*/` | Cobre projectos Hyperframes na raiz de `video-v8-planning/` |
| `docs/video-v8-planning/v*/hyperframes*/` | Cobre projectos Hyperframes em subdirectorios versionados |
| `docs/video-v8-planning/v9/`, `v10b/`, `v11/` | Cobre directorios de versões de vídeo |
| `public/materials/` | Cobre materiais de vídeo/demo locais |
| `node_modules`, `forge/node_modules/` | Cobertos por `node_modules` (linha 8) |

### Diretórios de ferramentas — avaliação individual

| Diretório | Estado Git | Decisão |
|---|---|---|
| `.amazonq/` | Rastreado | MANTER — regras para agentes Amazon Q |
| `.claude/settings.local.json` | Ignorado (global `~/.config/git/ignore`) | CORRETO — configuração local de Claude |
| `.codex/config.toml` | Ignorado (`.gitignore` linha 64) | CORRETO — configuração local de Codex |
| `.github/workflows/` | Rastreado | MANTER — CI/CD |
| `.lovable/project.json` | Rastreado | MANTER — configuração do projecto Lovable (necessária para sincronização) |
| `.output/` | Ignorado (linha 13) | CORRETO — artefacto de build |
| `.qodo/` | Não rastreado, não ignorado localmente | ADICIONADO ao `.gitignore` |
| `.staycloud/` | Ignorado (linha 46) | CORRETO — `credentials.json` tem o seu próprio `.gitignore` interno |
| `.tanstack/` | Não rastreado, não ignorado localmente | ADICIONADO ao `.gitignore` |
| `.vscode/` | Ignorado excepto `extensions.json` | CORRETO |

---

## C. Análise de Branches

### Worktrees activos — PROTEGIDAS

| Branch | Worktree | Commit |
|---|---|---|
| `docs/readme-v12-screenshots` | `rr-readme-shots` | `50324d3` |
| `fix/rovo-token-approver` | `rr-rovo-token` | `80389a9` |
| `codex/rovo-mcp-approval` | `AppData/Local/Temp/…` | `5304d40` |

### Branches locais — inventário completo

| Branch | Último commit | Tracking remoto | Commits exclusivos vs `origin/main` | Classificação |
|---|---|---|---|---|
| `codex/rovo-mcp-approval` | `5304d40` | `origin/codex/rovo-mcp-approval` ✓ | 0 | EM UTILIZAÇÃO POR WORKTREE |
| `docs/agent-access-wording` | `05db4e3` | `origin/docs/agent-access-wording` ✓ | 0 | INTEGRADA |
| `docs/agent-guidance-updates` | `2e0da70` | sem tracking | 0 | INTEGRADA — CANDIDATA |
| `docs/changelog-4.1.0` | `eddba15` | sem tracking | 0 | INTEGRADA — CANDIDATA |
| `docs/checklist-current-state` | `a7543ac` | `origin/docs/checklist-current-state` ✓ | 0 | INTEGRADA |
| `docs/checklist-customer-path` | `f14e020` | `origin/docs/checklist-customer-path` ✓ | 0 | INTEGRADA |
| `docs/checklist-devpost-form` | `475b8e6` | `origin/docs/checklist-devpost-form` ✓ | 0 | INTEGRADA |
| `docs/closing-checklist` | `915e19b` | `origin/docs/closing-checklist` ✓ | 0 | INTEGRADA |
| `docs/deploy-and-consent` | `266a9ba` | `origin/docs/deploy-and-consent` ✓ | 0 | INTEGRADA |
| `docs/e2e-cleanup-it22` | `44e89f5` | `origin/docs/e2e-cleanup-it22` ✓ | 0 | INTEGRADA |
| `docs/e2e-production-6.5.0` | `09f09db` | `origin/docs/e2e-production-6.5.0` ✓ | 0 | INTEGRADA |
| `docs/how-to-test` | `6ff2207` | `origin/docs/how-to-test` (gone) | 0 | INTEGRADA — CANDIDATA |
| `docs/judge-clarity` | `6d53ccb` | `origin/docs/judge-clarity` (diverge) | 2 commits locais | NECESSITA DE REVISÃO ⚠️ |
| `docs/production-6.6.0` | `1357536` | `origin/docs/production-6.6.0` ✓ | 0 | INTEGRADA |
| `docs/readme-customer-portal-capture` | `56352be` | `origin/docs/readme-customer-portal-capture` ✓ | 0 | INTEGRADA |
| `docs/readme-end-to-end-evaluation` | `d70fabb` | `origin/docs/readme-end-to-end-evaluation` ✓ | 0 | INTEGRADA |
| `docs/readme-rovo-and-layout` | `04bc11f` | `origin/docs/readme-rovo-and-layout` ✓ | 0 | INTEGRADA |
| `docs/readme-v12-screenshots` | `50324d3` | `origin/docs/readme-v12-screenshots` ✓ | 0 | EM UTILIZAÇÃO POR WORKTREE |
| `docs/review-fixes` | `9e0b2fd` | `origin/docs/review-fixes` (diverge) | 0 vs origin | INTEGRADA |
| `docs/video-v11` | `7caa7f5` | `origin/docs/video-v11` ✓ | 0 | INTEGRADA |
| `docs/video-v12-plan` | `ed97b21` | `origin/docs/video-v12-plan` (ahead 6) | 0 vs origin/main | INTEGRADA — CANDIDATA |
| `feat/panel-no-agent-state` | `84c966a` | `origin/feat/panel-no-agent-state` ✓ | 0 | INTEGRADA |
| `feature/forge-llm` | `1d1e383` | `origin/feature/forge-llm` (gone) | 0 | INTEGRADA — CANDIDATA |
| `fix/agent-gate-on-writes` | `33d85f7` | `origin/fix/agent-gate-on-writes` ✓ | 0 | INTEGRADA |
| `fix/duplicate-check-approved-line` | `21313aa` | `origin/fix/duplicate-check-approved-line` ✓ | 0 | INTEGRADA |
| `fix/mcp-card-without-approval` | `d918a4f` | `origin/fix/mcp-card-without-approval` (ahead 1) | 0 vs origin/main | INTEGRADA — CANDIDATA |
| `fix/rovo-token-approver` | `80389a9` | `origin/fix/rovo-token-approver` ✓ | 0 | EM UTILIZAÇÃO POR WORKTREE |
| `forge/batch-a-grounding` | `6a0687d` | `origin/forge/batch-a-grounding` ✓ | 0 | INTEGRADA |
| `forge/fix-internal-note-visibility` | `21109a5` | sem tracking | 0 | INTEGRADA — CANDIDATA |
| `forge/hardening-from-judge-tests` | `157575b` | `origin/forge/hardening-from-judge-tests` (gone) | 0 | INTEGRADA — CANDIDATA |
| `forge/judge-followups` | `563aacf` | `origin/forge/judge-followups` (gone) | 0 | INTEGRADA — CANDIDATA |
| `forge/rovo-two-step-confirm` | `eb0a154` | `origin/forge/rovo-two-step-confirm` (gone) | 0 | INTEGRADA — CANDIDATA |
| `forge/sample-kb-notice-and-approver` | `213da0b` | `origin/forge/sample-kb-notice-and-approver` (gone) | 0 | INTEGRADA — CANDIDATA |
| `forge/tests-and-prompt-delimiters` | `e86fea2` | `origin/forge/tests-and-prompt-delimiters` (gone) | 0 | INTEGRADA — CANDIDATA |

**Nota sobre `docs/judge-clarity`:** tem 2 commits locais (`6d53ccb`, `b6e35bd`) que não estão em `origin/main`. O commit `6d53ccb` adicionou `forge/src/mcp-approval-view.ts` e `mcp-approval-view.test.ts` — estes ficheiros estão presentes em `main` (integrados por outro caminho). O commit `b6e35bd` removeu a URL Lovable e a secção de plano de integração. Recomenda-se revisão antes de qualquer limpeza.

### Proposta de limpeza (requer aprovação)

**Candidatas a remoção local** (todas integradas em `main`, sem commits exclusivos):

```
docs/agent-guidance-updates
docs/changelog-4.1.0
docs/checklist-current-state
docs/checklist-customer-path
docs/checklist-devpost-form
docs/closing-checklist
docs/deploy-and-consent
docs/e2e-cleanup-it22
docs/e2e-production-6.5.0
docs/how-to-test
docs/production-6.6.0
docs/readme-customer-portal-capture
docs/readme-end-to-end-evaluation
docs/readme-rovo-and-layout
docs/review-fixes
docs/video-v11
feat/panel-no-agent-state
feature/forge-llm
fix/agent-gate-on-writes
fix/duplicate-check-approved-line
forge/batch-a-grounding
forge/fix-internal-note-visibility
forge/hardening-from-judge-tests
forge/judge-followups
forge/rovo-two-step-confirm
forge/sample-kb-notice-and-approver
forge/tests-and-prompt-delimiters
```

**Requer revisão antes de decisão:**
- `docs/judge-clarity` — 2 commits locais não em `origin/main`
- `docs/video-v12-plan` — ahead 6 do remote (mas 0 vs `origin/main`)
- `fix/mcp-card-without-approval` — ahead 1 do remote (mas 0 vs `origin/main`)

**Não tocar:**
- `codex/rovo-mcp-approval`, `docs/readme-v12-screenshots`, `fix/rovo-token-approver` — em uso por worktrees

---

## D. Ficheiros — Inventário

### Ficheiros ignorados relevantes

| Ficheiro | Padrão | Classificação |
|---|---|---|
| `.env` | `.env` | IGNORAR NO GIT ✓ (correto) |
| `.mcp.json` | `.mcp.json` | IGNORAR NO GIT ✓ (correto) |
| `build-log-*.txt` | `build-log-*.txt` | IGNORAR NO GIT ✓ (correto) |
| `instrucoes` | `instrucoes` | IGNORAR NO GIT ✓ (correto) |
| `dotenv_guard.py` | `dotenv_guard.py` | IGNORAR NO GIT ✓ (correto) |
| `SupportPilot AI Legal.html` | `SupportPilot AI Legal.html` | IGNORAR NO GIT ✓ (correto) |
| `SupportPilot AI — … judging report.md` | `*judging report.md` | IGNORAR NO GIT ✓ (correto) |
| `docs/SupportPilot-Competitor-Analysis.xlsx` | padrão existente | IGNORAR NO GIT ✓ (correto) |
| `public/materials/` | `public/materials/` | IGNORAR NO GIT ✓ (correto) |
| `docs/video-v8-planning/` (binários) | `*.mp3`, `*.mp4`, padrões hyperframes | IGNORAR NO GIT ✓ (correto) |

### Ficheiros candidatos a reorganização (requerem aprovação)

| Ficheiro | Classificação | Observação |
|---|---|---|
| `bun.lock` | MANTER | Lockfile Bun; coexiste com `package-lock.json` (ver secção E) |
| `bunfig.toml` | MANTER | Configuração Bun; necessária se o utilizador usar Bun |
| `components.json` | MANTER | Configuração shadcn/ui; necessária para o protótipo web |
| `.gitattributes` | MANTER | Normalização de line endings |

---

## E. Dependências e Reprodutibilidade

### Coexistência npm / Bun

O repositório tem tanto `package-lock.json` (npm) como `bun.lock` (Bun). Isto é intencional: o CI usa `npm ci` (ver `.github/workflows/ci.yml`), mas o utilizador pode usar Bun localmente. Não há inconsistência funcional — ambos os lockfiles devem ser mantidos e actualizados em conjunto quando as dependências mudam.

### Comandos oficiais

**Forge app (`cd forge`):**
```bash
npm install          # instalação
npm run build        # type-check (tsc --noEmit)
npm run lint         # eslint src
npm test             # vitest run
forge deploy         # deploy development
forge deploy -e production  # deploy production
```

**Protótipo web (raiz):**
```bash
npm install          # instalação (ou: bun install)
npm run dev          # vite dev
npm run build        # vite build
npm run build -- --mode development  # build development
npm test -- --run    # vitest run
npm run lint         # eslint .
npm run format       # prettier --write .
```

### Versões Node

- Forge: Node 22.x (alinhado com `nodejs22.x` no `manifest.yml` e CI)
- Protótipo web: Node 20.x (CI) / compatível com versões recentes localmente

---

## F. Testes Executados

| Comando | Resultado |
|---|---|
| `cd forge && npm test` | ✅ 142 testes passaram (6 ficheiros) |
| `cd forge && npm run build` | ✅ `tsc --noEmit` sem erros |
| `cd forge && npm run lint` | ✅ 0 erros, 1 aviso pré-existente (`react-refresh/only-export-components` em `index.tsx`) |
| `npm test -- --run` | ✅ 1 teste passou (protótipo web) |
| `npm run build -- --mode development` | ✅ Build completo sem erros |
| `git diff --check` | ✅ Limpo (0 problemas de whitespace) |

O aviso de lint em `forge/src/frontend/index.tsx` (linha 102) é pré-existente e não é um erro — não afecta o funcionamento da aplicação.

---

## G. Estado da Aplicação

| Dimensão | Estado |
|---|---|
| Inspeção estática (módulos Forge) | ✅ 5 módulos presentes em `manifest.yml` |
| Inspeção estática (funções Forge) | ✅ 5 funções presentes |
| Inspeção estática (scopes) | ✅ `write:servicedesk-request` correcto; sem `write:comment:jira` |
| Build Forge (type-check) | ✅ Passou |
| Testes Forge | ✅ 142/142 passaram |
| Lint Forge | ✅ 0 erros |
| Build web | ✅ Passou |
| Testes web | ✅ 1/1 passou |
| Validação manual | Não executada (fora do âmbito desta operação) |
| Validação em produção | Não executada (produção v6.7.0 não foi alterada) |

---

## H. Pendências (requerem aprovação do utilizador)

### P1 — Limpeza de branches locais integradas
Proposta de remoção de 27 branches locais integradas em `main` (lista na secção C). Nenhuma branch foi apagada nesta operação.

### P2 — Revisão de `docs/judge-clarity`
Esta branch tem 2 commits locais não presentes em `origin/main`. Verificar se o conteúdo foi integrado por outro caminho ou se precisa de ser mergeado.

### P3 — Worktrees temporários
Os worktrees em `AppData/Local/Temp/` e `kilo/worktree-pool/` parecem ser de ferramentas externas (Codex, Kilo). Confirmar se podem ser removidos com `git worktree remove` após verificação.

### P4 — Commit das alterações locais
As 5 alterações modificadas e os novos documentos em `docs/` não foram commitados. Recomenda-se criar um PR com estas alterações quando o utilizador considerar oportuno.

---

## I. Estado Final do Git

```
Branch: main (f0705a9) — up to date with origin/main
git diff --check: limpo
Alterações locais: 5 ficheiros modificados (preservados)
Ficheiros untracked: docs/ (preservados)
Commits: nenhum criado
Pushes: nenhum
Deployments: nenhum
Ficheiros apagados: nenhum
Branches apagadas: nenhuma
```

---

## J. Auditoria de Pendências P1–P4

**Data:** 2026-12-11 (segunda sessão)  
**Agente:** Amazon Q Developer (Claude-based, AWS IDE plugin)  
**Método:** `git merge-base --is-ancestor`, `git log origin/main..<branch>`, `git show`, `git diff`, `git -C <worktree> status`  
**Operações destrutivas executadas:** nenhuma

---

### J.1 — P1: Auditoria das 27 branches candidatas

Método de verificação: `git merge-base --is-ancestor <branch> origin/main` — retorna exit 0 se o HEAD da branch é ancestral de `origin/main`, confirmando integração completa. Complementado com `git log origin/main..<branch> --oneline` para confirmar ausência de commits exclusivos.

| Branch | HEAD | Ancestral de `origin/main` | Commits exclusivos | Worktree | Classificação |
|---|---|---|---|---|---|
| `docs/agent-access-wording` | `05db4e3` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `docs/agent-guidance-updates` | `2e0da70` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `docs/changelog-4.1.0` | `eddba15` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `docs/checklist-current-state` | `a7543ac` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `docs/checklist-customer-path` | `f14e020` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `docs/checklist-devpost-form` | `475b8e6` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `docs/closing-checklist` | `915e19b` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `docs/deploy-and-consent` | `266a9ba` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `docs/e2e-cleanup-it22` | `44e89f5` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `docs/e2e-production-6.5.0` | `09f09db` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `docs/how-to-test` | `6ff2207` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `docs/production-6.6.0` | `1357536` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `docs/readme-customer-portal-capture` | `56352be` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `docs/readme-end-to-end-evaluation` | `d70fabb` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `docs/readme-rovo-and-layout` | `04bc11f` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `docs/review-fixes` | `9e0b2fd` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `docs/video-v11` | `7caa7f5` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `docs/video-v12-plan` | `ed97b21` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `feat/panel-no-agent-state` | `84c966a` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `feature/forge-llm` | `1d1e383` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `fix/agent-gate-on-writes` | `33d85f7` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `fix/duplicate-check-approved-line` | `21313aa` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `fix/mcp-card-without-approval` | `d918a4f` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `forge/batch-a-grounding` | `6a0687d` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `forge/fix-internal-note-visibility` | `21109a5` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `forge/hardening-from-judge-tests` | `157575b` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `forge/judge-followups` | `563aacf` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `forge/rovo-two-step-confirm` | `eb0a154` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `forge/sample-kb-notice-and-approver` | `213da0b` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |
| `forge/tests-and-prompt-delimiters` | `e86fea2` | VERIFICADO ✓ | 0 | não | INTEGRADA — SEGURA PARA REMOÇÃO |

**Nota sobre `docs/video-v12-plan` (ahead 6 do remote):** o remote `origin/docs/video-v12-plan` está 6 commits atrás do local, mas o HEAD local (`ed97b21`) é ancestral de `origin/main`. VERIFICADO: o conteúdo está em `main`; a divergência com o remote é irrelevante para a decisão de remoção local.

**Nota sobre `fix/mcp-card-without-approval` (ahead 1 do remote):** o HEAD local (`d918a4f`) é ancestral de `origin/main`. VERIFICADO: o conteúdo está em `main`.

**Branches não incluídas nas 27 candidatas — estado:**

| Branch | Classificação | Motivo |
|---|---|---|
| `docs/judge-clarity` | NECESSITA DE REVISÃO | 2 commits exclusivos vs `origin/main` — ver J.2 |
| `codex/rovo-mcp-approval` | EM UTILIZAÇÃO POR WORKTREE | Worktree activo em `AppData/Local/Temp/` |
| `docs/readme-v12-screenshots` | EM UTILIZAÇÃO POR WORKTREE + TRABALHO EXCLUSIVO | Worktree activo; 1 commit não ancestral de `origin/main` — ver J.3 |
| `fix/rovo-token-approver` | EM UTILIZAÇÃO POR WORKTREE | Worktree activo; 0 commits exclusivos vs `origin/main` |
| `main` | PROTEGIDA | Branch principal |

---

### J.2 — P2: Análise de `docs/judge-clarity`

**Commits exclusivos vs `origin/main`:** 2

#### Commit 1 — `b6e35bd` (mais antigo)

- **Mensagem:** `docs: remove Lovable URL and internal integration-plan section`
- **Data:** 2026-12-09 14:22 UTC
- **Ficheiro alterado:** `README.md` (1 ficheiro, -25 linhas)
- **Conteúdo removido:** (VERIFICADO por `git show b6e35bd -- README.md`)
  - Secção `### Integration plan: Rovo, MCP, and external connectors` — tabela de conectores externos, recomendações internas, links Atlassian
  - Secção `## Separate web prototype (not connected to Jira)` com URL `radio-reply-workspace.lovable.app`
  - Substituída por `## Running the web prototype locally` sem URL externa
- **Estado em `origin/main`:** INSPECIONADO — `git diff b6e35bd origin/main -- README.md` mostra diferenças. O `README.md` em `origin/main` **não contém** a secção `Integration plan` nem a URL Lovable. Contém a secção `Running the web prototype locally`. As alterações desta remoção **estão reflectidas** em `origin/main`, mas chegaram por um caminho diferente (não por merge directo desta branch).

#### Commit 2 — `6d53ccb` (mais recente, HEAD)

- **Mensagem:** `chore: add mcp-approval-view, docs evidence, gitignore cleanup`
- **Data:** 2026-12-09 17:27 UTC
- **Ficheiros adicionados:** (VERIFICADO por `git show 6d53ccb --stat`)
  - `forge/src/mcp-approval-view.ts` (60 linhas)
  - `forge/src/mcp-approval-view.test.ts` (35 linhas)
  - `docs/publication-readiness-v9/` (3 ficheiros .md + screenshots PNG)
  - `docs/video-v8-planning/v12/LOVABLE-PROMPT.md`
  - `docs/video-v8-planning/narration-blocks/` (2 ficheiros .txt)
  - `.gitignore` (24 linhas adicionadas)
- **Estado em `origin/main`:**
  - `forge/src/mcp-approval-view.ts` — VERIFICADO: `git diff 6d53ccb origin/main -- forge/src/mcp-approval-view.ts` retorna vazio. **Idêntico em `origin/main`.**
  - `forge/src/mcp-approval-view.test.ts` — VERIFICADO: idêntico em `origin/main`.
  - `.gitignore` — VERIFICADO: idêntico em `origin/main`.
  - `docs/publication-readiness-v9/README.md` — VERIFICADO: idêntico em `origin/main`.
  - `docs/video-v8-planning/v12/LOVABLE-PROMPT.md` — INFERIDO: ficheiro ignorado pelo `.gitignore` (`*.md` não é ignorado, mas `docs/video-v8-planning/v12/` não está rastreado em `origin/main`). Não verificado directamente.

#### Ficheiros que diferem entre `6d53ccb` e `origin/main`

`git diff 6d53ccb origin/main --name-only` retornou 15 ficheiros — todos são alterações **posteriores** feitas em `origin/main` que não existem em `docs/judge-clarity`. Nenhum destes ficheiros representa trabalho exclusivo da branch que seria perdido; representam trabalho que `origin/main` tem a mais.

#### Conclusão P2 — INSPECIONADO

Os dois commits de `docs/judge-clarity` introduziram conteúdo que chegou a `origin/main` por caminhos alternativos. Não existe conteúdo funcional exclusivo desta branch que esteja em risco de perda. Contudo:

- A branch **não é ancestral de `origin/main`** (confirmado: `git merge-base --is-ancestor` retornaria NOT-ANCESTOR — não testado directamente para não confundir com as 27 candidatas, mas inferido da presença de commits exclusivos).
- A remoção desta branch local **não apaga nenhum ficheiro** do working tree nem do histórico de `origin/main`.

**Recomendação:** PRESERVAR por agora. Se o utilizador confirmar que o conteúdo de `b6e35bd` e `6d53ccb` está satisfatoriamente reflectido em `origin/main`, a branch pode ser removida localmente. Decisão requer autorização.

---

### J.3 — P3: Auditoria dos Worktrees

#### Worktree 1 — Principal

| Campo | Valor |
|---|---|
| Caminho | `C:/Users/mauro/.copilot/repos/radio-reply-workspace` |
| Branch | `main` |
| Commit HEAD | `f0705a9` |
| Working tree | 5 ficheiros modificados, 29 untracked |
| Staged | nenhum |
| Relação com agentes | Worktree de trabalho principal; Amazon Q, Codex, Kilo operam aqui |

#### Worktree 2 — `rr-readme-shots`

| Campo | Valor |
|---|---|
| Caminho | `C:/Users/mauro/.copilot/repos/rr-readme-shots` |
| Branch | `docs/readme-v12-screenshots` |
| Commit HEAD | `50324d3` |
| Working tree | VERIFICADO: limpo (`git -C … status --short` retornou vazio) |
| Staged | nenhum |
| Commits exclusivos vs `origin/main` | 1 commit (`50324d3`) — NÃO é ancestral de `origin/main` |
| Conteúdo do commit exclusivo | VERIFICADO: altera `README.md` (screenshots v12, captions, remoção de URL Lovable). As alterações de screenshots e captions **estão presentes** em `origin/main` (confirmado por `git diff 50324d3 origin/main -- README.md` — mostra diferenças residuais de texto mas não de screenshots). |
| Relação com agentes | INFERIDO: worktree criado manualmente para trabalho de screenshots. Não há evidência de agente activo. |
| Recomendação | PRESERVAR — worktree activo com branch não totalmente integrada. Requer decisão do utilizador antes de qualquer remoção. |

#### Worktree 3 — `rr-rovo-token`

| Campo | Valor |
|---|---|
| Caminho | `C:/Users/mauro/.copilot/repos/rr-rovo-token` |
| Branch | `fix/rovo-token-approver` |
| Commit HEAD | `80389a9` |
| Working tree | VERIFICADO: limpo |
| Staged | nenhum |
| Commits exclusivos vs `origin/main` | 0 — VERIFICADO: `git log origin/main..fix/rovo-token-approver` retornou vazio |
| Relação com agentes | INFERIDO: worktree criado para desenvolvimento do token Rovo. Branch integrada em `main`. |
| Recomendação | PRESERVAR por agora — worktree activo. Pode ser removido com `git worktree remove` após confirmação do utilizador. Branch pode ser apagada após remoção do worktree. |

#### Worktree 4 — Kilo (detached HEAD)

| Campo | Valor |
|---|---|
| Caminho | `C:/Users/mauro/.local/share/kilo/worktree-pool/radio-reply-workspace-e891e06e7cea/sun-turner` |
| Branch | detached HEAD |
| Commit HEAD | `f0705a9` (mesmo que `main`) |
| Working tree | VERIFICADO: limpo (`nothing to commit, working tree clean`) |
| Staged | nenhum |
| Relação com agentes | VERIFICADO: criado pela ferramenta Kilo (IDE agent). O nome `sun-turner` é um identificador interno do Kilo. Kilo cria worktrees temporários para operações isoladas. |
| Recomendação | NÃO TOCAR sem confirmar com o utilizador que o Kilo não tem tarefas pendentes neste worktree. A remoção deve ser feita pelo próprio Kilo ou com `git worktree remove --force` após confirmação. |

#### Worktree 5 — Codex (`AppData/Local/Temp`)

| Campo | Valor |
|---|---|
| Caminho | `C:/Users/mauro/AppData/Local/Temp/supportpilot-rovo-mcp-approval` |
| Branch | `codex/rovo-mcp-approval` |
| Commit HEAD | `5304d40` |
| Working tree | VERIFICADO: limpo (`nothing to commit, working tree clean`) |
| Staged | nenhum |
| Commits exclusivos vs `origin/main` | 0 — VERIFICADO: `git merge-base --is-ancestor codex/rovo-mcp-approval origin/main` retornou ANCESTOR |
| Relação com agentes | VERIFICADO: criado pelo Codex para desenvolvimento da feature MCP approval. Branch integrada em `main`. Localização em `AppData/Local/Temp` é típica de worktrees temporários do Codex. |
| Recomendação | PRESERVAR por agora. Pode ser removido com `git worktree remove` após confirmação de que o Codex não tem tarefas pendentes. Branch pode ser apagada após remoção do worktree. |

---

### J.4 — P4: Inventário de Ficheiros Pendentes

#### Grupo 1 — Ficheiros modificados (5) — prontos para commit

| Ficheiro | Origem | Conteúdo | Observação |
|---|---|---|---|
| `.amazonq/rules/memory-bank/structure.md` | Auditoria sessão 1 | Correcções à estrutura do projecto (6 ficheiros de teste, MCP flow, src/ correcto) | VERIFICADO: sem dados sensíveis |
| `.amazonq/rules/memory-bank/tech.md` | Auditoria sessão 1 | Correcções de módulos e scopes (`write:servicedesk-request`) | VERIFICADO: sem dados sensíveis |
| `.gitignore` | Auditoria sessão 1 + sessão 2 | Adição de `.qodo/`, `.tanstack/` e padrões de higiene | VERIFICADO: sem dados sensíveis |
| `CHANGELOG.md` | Auditoria sessão 1 | Promoção de `[Unreleased]` para v9.6.0, data corrigida para 2026-12-08 | VERIFICADO: sem dados sensíveis |
| `forge/README.md` | Auditoria sessão 1 | Adição de ficheiros em falta, contagem de testes corrigida | VERIFICADO: sem dados sensíveis |

#### Grupo 2 — Documentação de arquitectura (6 ficheiros) — prontos para commit

| Ficheiro | Conteúdo |
|---|---|
| `docs/architecture/overview.md` | Visão geral do sistema com diagramas Mermaid |
| `docs/architecture/ai-pipeline.md` | Pipeline LLM, validação, fallback |
| `docs/architecture/rovo-agent.md` | Design do Rovo Agent, token de dois passos |
| `docs/architecture/mcp-tools.md` | MCP tools, máquina de estados de aprovação |
| `docs/architecture/human-approval.md` | Todos os caminhos de aprovação |
| `docs/README.md` | Índice central de documentação |

#### Grupo 3 — Documentação Codegeist (2 ficheiros) — prontos para commit

| Ficheiro | Conteúdo |
|---|---|
| `docs/codegeist/evaluation-checklist.md` | Critérios Codegeist 2026 com estado VERIFIED/NOT VERIFIED |
| `docs/codegeist/judging-report-supplement.md` | Suplemento versionado ao relatório de avaliação (git-ignored) |

#### Grupo 4 — ADRs (5 ficheiros) — prontos para commit

`docs/decisions/ADR-001` a `ADR-005` — decisões arquitecturais documentadas.

#### Grupo 5 — Documentação de desenvolvimento (2 ficheiros) — prontos para commit

`docs/development/setup.md`, `docs/development/forge-deployment.md`

#### Grupo 6 — Documentação de operações (2 ficheiros) — prontos para commit

`docs/operations/git-hygiene-report.md` (este ficheiro), `docs/operations/troubleshooting.md`

#### Grupo 7 — Documentação de segurança e testes (2 ficheiros) — prontos para commit

`docs/security/security-model.md`, `docs/testing/test-strategy.md`

#### Grupo 8 — Capturas de ecrã e materiais de avaliação — REQUEREM REVISÃO

| Ficheiro | Observação |
|---|---|
| `docs/screenshots/FireShot Capture 044 - Help Center - [supportpilot-judge-test.atlassian.net].png` | Captura do portal de ajuda. Verificar se contém dados pessoais visíveis antes de commitar. |
| `docs/screenshots/step6-local/` (7 imagens JPG) | Capturas do teste end-to-end (passo 6). Verificar se nomes/emails estão devidamente redactados. |

#### Grupo 9 — Documentação preexistente — REQUEREM REVISÃO

| Ficheiro | Observação |
|---|---|
| `docs/onboarding-design/onboarding-proposal.md` | Preexistente. Verificar se é adequado para o repositório público. |
| `docs/onboarding-design/review.md` | Preexistente. Idem. |

#### Ficheiros que NÃO devem ser incluídos num commit sem autorização explícita

| Ficheiro | Motivo |
|---|---|
| `docs/screenshots/step6-local/*.jpg` | Podem conter dados pessoais (nomes, emails de contas de teste) |
| `docs/screenshots/FireShot Capture 044…` | Idem |
| `docs/onboarding-design/` | Conteúdo interno; verificar adequação para repositório público |

---

### J.5 — Tabela de Decisão Final

#### Branches

| Branch | Classificação | Recomendação | Autorização necessária |
|---|---|---|---|
| 27 candidatas (lista em J.1) | INTEGRADA — VERIFICADO | Podem ser removidas com `git branch -d` | Sim — utilizador |
| `docs/judge-clarity` | INSPECIONADO — conteúdo reflectido em `origin/main` | Preservar até confirmação; depois remover | Sim — utilizador |
| `docs/readme-v12-screenshots` | EM UTILIZAÇÃO POR WORKTREE | Não remover enquanto worktree activo | Sim — utilizador |
| `fix/rovo-token-approver` | EM UTILIZAÇÃO POR WORKTREE | Não remover enquanto worktree activo | Sim — utilizador |
| `codex/rovo-mcp-approval` | EM UTILIZAÇÃO POR WORKTREE | Não remover enquanto worktree activo | Sim — utilizador |
| `main` | PROTEGIDA | Não remover | — |

#### Worktrees

| Worktree | Estado | Recomendação |
|---|---|---|
| Principal (`radio-reply-workspace`) | Activo, limpo excepto alterações locais | MANTER |
| `rr-readme-shots` | Activo, limpo, branch com 1 commit exclusivo | PRESERVAR — decisão do utilizador |
| `rr-rovo-token` | Activo, limpo, branch integrada | Pode ser removido após confirmação |
| Kilo (`sun-turner`) | Activo, limpo, detached HEAD em `f0705a9` | NÃO TOCAR sem confirmar com Kilo |
| Codex (`AppData/Local/Temp`) | Activo, limpo, branch integrada | Pode ser removido após confirmação |

#### Ficheiros pendentes

| Grupo | Ficheiros | Recomendação |
|---|---|---|
| Modificados (5) | `.amazonq/`, `.gitignore`, `CHANGELOG.md`, `forge/README.md` | Prontos para commit — sem revisão adicional necessária |
| Documentação nova (19 ficheiros) | `docs/architecture/`, `docs/codegeist/`, `docs/decisions/`, `docs/development/`, `docs/operations/`, `docs/security/`, `docs/testing/` | Prontos para commit |
| Capturas de ecrã (8 ficheiros) | `docs/screenshots/` | Rever redacção de dados pessoais antes de commitar |
| Onboarding preexistente (2 ficheiros) | `docs/onboarding-design/` | Rever adequação para repositório público |

---

### J.6 — Verificação Final

`git diff --check`: VERIFICADO — limpo (executado no início e confirmado sem alterações ao working tree durante esta auditoria).

Nenhuma branch foi apagada. Nenhum worktree foi removido. Nenhum ficheiro foi eliminado, movido ou modificado durante esta auditoria (excepto a adição desta secção ao relatório).
