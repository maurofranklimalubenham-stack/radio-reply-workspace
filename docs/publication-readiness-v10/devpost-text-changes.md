# Devpost: mudanças de texto propostas (2026-12-10)

Duas mudanças pequenas, só de inserção. Nada mais no Devpost muda.

## 1. Formulário → Additional info → "Testing instructions"

**Trocar** a linha que começa com `**Requirements:**` por:

```
**Requirements:** a Jira Service Management Cloud site where you are a site admin, and Jira Service Management agent access in the service space you test in (being site admin is not enough on its own; on a new site the person who created it is usually an agent already). A free site works. No API keys or external accounts are needed: the AI runs through the Forge LLMs API, hosted by Atlassian. SupportPilot checks agent access on every action that writes to Jira; without it, the panel explains that it is for agents and shows no analysis.
```

**Inserir**, logo antes da linha `**Optional: Rovo agent** (needs Rovo on the site)`:

```
**Optional: customer and agent on the same request**
1. Add a second email address you can read as a customer of the service space (Customers → Add customers). It needs no agent licence. Use a private window or another browser profile for it: one browser keeps only one Atlassian sign-in per site.
2. As the customer, raise a request in the help centre (https://<your-site>.atlassian.net/servicedesk/customer/portals).
3. As the agent, open it, review the SupportPilot draft and click **Approve and reply to customer**.
4. As the customer, refresh the request: the reply ends with "Approved by @agent". Internal notes are never shown.
5. Reply as the customer, then open the copilot again as the agent: the analysis now includes the customer's follow-up.

```

## 2. Página do projeto → "About the project"

**Trocar** o parágrafo de abertura

```
**Try it on your own site:** [Install SupportPilot AI on Jira Service Management](<link>). You need a Jira Service Management Cloud site where you are a site admin. The Forge app's source code is in the forge/ folder of the GitHub repository linked below.
```

por (o link de instalação fica igual):

```
**Try it on your own site:** [Install SupportPilot AI on Jira Service Management](<link>). You need a Jira Service Management Cloud site where you are a site admin, and Jira Service Management agent access in the service space you test in. To see the whole support loop, use a second email address as a portal customer: the customer raises a request, you answer it as the agent with SupportPilot, and the customer sees only the reply you approved. Step-by-step instructions are in the GitHub README ("How to test" and "End-to-end: customer and support agent"). The Forge app's source code is in the forge/ folder.
```

E, no fim da lista **"Stay safe."** em *What it does*, **acrescentar** a frase:

```
Every action that writes to Jira (a reply, an internal note, triage, Undo, a Rovo or MCP post) first checks, as the signed-in user, that they are a Jira Service Management agent with comment permission on the request.
```
