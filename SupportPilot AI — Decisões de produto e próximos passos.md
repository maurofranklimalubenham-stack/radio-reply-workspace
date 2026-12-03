# SupportPilot AI — Decisões de produto e próximos passos

Dec 1, 2026 · @Frank

## 1. A app da Lovable não está ligada à Atlassian

A app web (`radio-reply-workspace.lovable.app`) funciona sozinha, com dados de demonstração. O ficheiro `src/services/atlassian.ts` responde sempre "Not connected": não lê nem escreve nada no Jira.

O que as duas apps partilham:

- **O repositório**: a app da Lovable está em `src/` e a app Forge em `forge/`.
- **A lógica de análise**: `forge/src/ai.ts` é uma cópia adaptada de `src/services/ai.ts`.

**O que vai a concurso é a app Forge.** É ela que os jurados instalam e testam. A app da Lovable aparece na descrição e nas instruções apenas como visão do produto.

## 2. O push para o GitHub atualiza a Lovable sem gastar créditos

A sincronização entre o GitHub e a Lovable funciona nos dois sentidos. Os créditos só se gastam quando se pede à IA da Lovable para escrever código. Duas ressalvas:

- **O site publicado não muda sozinho.** O código entra no editor da Lovable, mas para atualizar `lovable.app` é preciso clicar em **Publish/Update** na Lovable.
- **Verificar o site depois do próximo push.** O commit "set nitro preset to node-server for StayCloud" alterou a configuração de build e pode partir o site da Lovable.

Código novo para a app web, como uma página `/privacy`, pode ser escrito diretamente no repositório e enviado por push, sem gastar créditos.

## 3. GitHub Actions sim; Docker e Postgres não

Só entra no projeto o que aumenta a pontuação dos jurados ou protege a versão em produção.

| Tecnologia | Decisão | Porquê |
| --- | --- | --- |
| GitHub Actions | Sim, versão simples | Verifica tipos e corre testes das duas apps a cada push. Evita partir a produção e mostra rigor técnico. O deploy automático da Forge fica de fora, para não guardar o token da Atlassian no GitHub. |
| Docker | Não | A Forge é serverless e a Atlassian aloja a app. Não acrescenta nada que os jurados avaliem. |
| Postgres | Não | A app não guarda conteúdo de pedidos nem dados pessoais. O único dado guardado é uma reserva de uma hora no armazenamento Forge para evitar que o mesmo token Rovo seja usado duas vezes. A Forge tem armazenamento próprio para qualquer necessidade futura. |
| Autenticação Supabase | Não | Só serve a app web, que não é avaliada. |
| Marketplace | Não | Publicar desativaria o link de instalação que os jurados usam. |

## 4. O que fazemos a partir de agora

A regra: só fazemos o que aumenta a pontuação nos critérios dos jurados (implementação técnica, design, impacto, ideia e apresentação). A versão 3.0.0 em produção só muda depois de testada em development.

| Data | Marco |
| --- | --- |
| 1 de dezembro | Baseline 3.0.0 em production, com testes, documentação de instalação e candidatura inicial |
| 4 de dezembro | Publicar as páginas de privacidade e termos e verificar os links na instalação |
| 7 de dezembro | Validar em dados reais a pesquisa na base de conhecimento e nos pedidos resolvidos, incluindo o fallback |
| 10 de dezembro | Testar o agente Rovo, confirmar custos e decidir se entra no bónus Best Agents |
| 13 de dezembro | Rever relevância das fontes, caminho de baixa confiança e controlos de tom, comprimento e idioma |
| 16 de dezembro | Fazer a revisão final de segurança, usabilidade e rastreabilidade; registar correções pendentes |
| 19 de dezembro | Congelar a versão e concluir o teste final em development antes do deploy de produção |
| 22 de dezembro | Rever o vídeo e a candidatura, validar a instalação e submeter às 20:00 de Londres |

O prazo é 22 de dezembro às 20:00 (hora de Londres). O congelamento a 19 deixa três dias de margem para o vídeo e a revisão.

| Prioridade | Item | Porquê |
| --- | --- | --- |
| P0 | Tornar públicas as páginas de privacidade e termos | Os jurados veem estes links na instalação |
| P1 | Testar o agente Rovo e escolher o bónus Best Agents | Mais um prémio possível, com o código já feito; antes, confirmar que não há custos |
| P1 | Validar e explicar a relevância dos artigos e pedidos reais encontrados | A app já procura fontes reais; o próximo ganho é tornar as citações mais úteis e fiáveis |
| P2 | GitHub Action simples | Protege a produção e mostra rigor técnico |
| P2 | Decidir sobre um LLM, mantendo a aprovação humana | Só avança se a ligação ficar declarada no manifest e a política de privacidade for atualizada |
| P2 | Atualizar o vídeo | Só se as mudanças alterarem o que se vê no ecrã |
