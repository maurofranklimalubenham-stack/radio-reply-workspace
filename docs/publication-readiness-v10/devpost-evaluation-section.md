# Devpost: evaluation section (customer and support agent)

Goes right after the "Try it out" paragraph that links the README guide
(`docs/publication-readiness-v9/devpost-description.md`, line 15). Nothing else
on the page changes. It follows the same steps as the README section
"End-to-end: customer and support agent", so both say the same thing.

---

## How to evaluate: customer and support agent

SupportPilot AI works inside a real support conversation with two people: a customer who asks for help and the agent who answers. You can try both sides on **your own** Jira Service Management Cloud site; you do not need access to ours.

**Two accounts on the same site:**

- **Agent:** you, with Jira Service Management agent access in the service space. Being site admin is not enough on its own; on a new site the person who created it is usually an agent already. SupportPilot checks this on every action that writes to Jira.
- **Customer:** a second email address you can read, added to the service space as a customer (**Customers → Add customers**). It uses the portal only and needs no agent licence.

Both are ordinary Jira Service Management users: SupportPilot has no accounts of its own. Use a separate browser profile or a private window for the customer, because one browser keeps only one Atlassian sign-in per site.

**The conversation:**

1. **Customer:** open the help centre (`https://<your-site>.atlassian.net/servicedesk/customer/portals`) and raise a request, for example *"My VPN keeps disconnecting when I work from home."*
2. **Agent:** open the same request and click the SupportPilot Copilot icon under its title.
3. **Agent:** review the triage, the cited sources and the draft; edit it if you like.
4. **Agent:** click **Approve and reply to customer**. Nothing is posted before this click.
5. **Customer:** refresh the request. The reply is there, ending with *Approved by @agent*. Internal notes are never shown to the customer.
6. **Customer:** answer, for example *"I tried those steps and it still happens."*
7. **Agent:** open the copilot again. The analysis now includes the customer's follow-up.

**What to look for:** both people work on the same request; the agent sees the sources behind the draft; the agent chooses between a public reply and an internal note; every customer-facing reply needs the agent's click and records who approved it.

The [README](https://github.com/maurofranklimalubenham-stack/radio-reply-workspace#end-to-end-customer-and-support-agent) has the same steps with screenshots.
