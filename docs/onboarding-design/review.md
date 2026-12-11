# Revisão da proposta de onboarding — 2026-12-10

Revisão de [`onboarding-proposal.md`](onboarding-proposal.md) como decisão de
produto, conferida contra o código no `main` (`0787296`, produção 6.6.0) e
contra o site de teste. Nenhum código foi alterado.

## Veredito

A regra central está certa e deve ficar: **o SupportPilot só lê o que o
Atlassian decidiu e aponta para as telas nativas; nunca cria contas, guarda
papéis ou concede acesso.** Mas o plano de 7 PRs é maior do que o problema
que ele resolve para os jurados. Recomendo fazer **os PRs 2, 3 e 4**, adiar
**5 e 6** e reescrever o **7**.

## O que já mudou desde a proposta

| Item | Estado |
|---|---|
| Cabeçalho ("auditado em `d70fabb`, versão 6.5.0") | Desatualizado: o `main` está em `0787296` e a produção na 6.6.0. |
| §1.2 lacuna de segurança e PR 1 | **Resolvido**: PR #26, verificado em development 10.2.0 e em produção 6.6.0. A tabela da §1.2 descreve um estado que não existe mais. |
| §1.3 "admin já é agente" | O README foi corrigido no PR #28 para não assumir isso. |

## Itens marcados "(verify)" que conferi

| Item | Resultado |
|---|---|
| `_links.web` em `GET /rest/servicedeskapi/request/{key}` | **Confirmado**: existe e aponta para `/servicedesk/customer/portal/1/IT-22`. Os links `agent`, `jiraRest` e `self` também vêm. |
| `GET /rest/servicedeskapi/servicedesk` | Responde (desk `1`, projeto `IT`), mas a proposta já avisa com razão que clientes também listam os seus desks: **não serve como sinal de agente**. O sinal certo continua sendo `mypermissions` com `SERVICEDESK_AGENT`. |
| §1.6 "adicionar alguém ao time do projeto é tecnicamente possível pelo app" | Com o manifesto atual, **não**: só há `read:project-role:jira`, nenhum escopo de escrita de papéis. Isso reforça a regra, e a frase deve dizer que o app nem tem o escopo. |

Ficam por conferir: quais usuários não agentes conseguem abrir o
`jira:issuePanel`; se um `jira:globalPage` novo muda a versão principal (e
pede novo consentimento); o padrão de URL da tela nativa de clientes.

## Decisões de produto

1. **Contradição com a decisão já tomada (§7, "Shortcut for judges").** A
   proposta sugere jurados usando o site de teste com uma conta de agente
   pré-criada. Você escolheu **"só o site do jurado"**, e o README promete que
   o jurado não precisa acessar o seu site. Essa linha deve sair ou ser
   marcada como rejeitada.
2. **O que o guia não consegue simplificar.** As duas partes difíceis para o
   jurado (convidar um segundo e-mail como cliente e usar um segundo perfil de
   navegador) continuam manuais em qualquer versão do plano: são ações
   nativas do JSM e do navegador. O guia ajuda a **mostrar onde clicar e o
   que já aconteceu**, não a eliminar esses passos. Isso deve estar escrito no
   objetivo, para não prometer "onboarding sem configuração".
3. **Página global (PR 5) não compensa agora.** Ela repete, num módulo novo,
   o que o painel do pedido já pode mostrar; adiciona risco de consentimento
   e de versão principal perto da avaliação; e o jurado já está no pedido
   quando testa. Adiar.
4. **"Dispensar o guia" em `kvs` (PR 6)** só faz sentido com a página global.
   Adiar junto. Um guia recolhido por padrão no painel resolve sem estado.

## Lacunas e riscos

1. **Não agentes ainda disparam a análise.** Desde a 6.6.0 eles não
   conseguem escrever, mas o resolver `analyse` continua chamando a LLM e
   mostrando o rascunho a quem abre o painel. As fontes são lidas como o
   usuário, então não há vazamento de dados, mas há custo de LLM e uma tela
   que oferece botões que vão falhar. **O PR 2 é o mais valioso**: decidir o
   acesso no servidor **antes** de analisar e mostrar a tela "não é agente"
   sem chamar a LLM.
2. **Checklist "Customer followed up".** "Comentário público do reporter
   depois da sua resposta" não pega um cliente que seja participante e não
   reporter. Aceitável para a avaliação; a regra deve estar escrita assim.
3. **Marcador de aprovação.** A detecção de "resposta aprovada por você"
   depende do formato `Approved by [~accountid:…]` (6.5.0+). Respostas antigas
   (`Approved by [ID]`) não contam. Aceitável, mas o teste deve cobrir os dois
   formatos para não marcar errado.
4. **Retorno ao frontend.** A §6.7 pede para não devolver IDs de conta; o PR 3
   deve testar isso explicitamente (o objeto devolvido não contém nenhum
   `accountId`).

## Plano revisado

| PR | O quê | Recomendação |
|---|---|---|
| 1 | Verificação de agente nas escritas | **Feito** (PR #26, 6.6.0) |
| 2 | Estado "não é agente" no painel, decidido no servidor antes da análise | **Fazer primeiro** |
| 3 | `getOnboardingStatus` por pedido (checklist derivado dos comentários, link do portal via `_links.web`) | Fazer |
| 4 | Seção "Evaluation guide" no painel, recolhida, com botão Copiar do link do portal | Fazer |
| 5 | Página global "Get started" | Adiar |
| 6 | Flag de dispensar em `kvs` | Adiar |
| 7 | README | Reescrever: em vez de trocar a seção manual pela página global, acrescentar "o painel mostra o progresso" à seção atual |

Antes de começar o PR 2: atualizar o cabeçalho e as §1.2, §1.6 e §7 da
proposta com o que está acima, para ela não descrever um estado antigo.
