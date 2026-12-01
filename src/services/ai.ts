import type { Article, Conversation, CopilotCitation, CopilotResult, Priority, WorkspaceSettings } from "@/domain/types";

/**
 * AI service seam. A live implementation (e.g. a server function calling the
 * Lovable AI Gateway, or a Forge/Rovo-backed resolver) must implement this interface.
 */
export interface AIService {
  readonly mode: "demo" | "live";
  analyze(input: { conversation: Conversation; articles: Article[]; settings: WorkspaceSettings; variant: number }): Promise<CopilotResult>;
}

const STOP = new Set(["the", "and", "for", "you", "our", "this", "that", "with", "have", "has", "can", "how", "what", "are", "was", "but", "not", "any", "your", "from", "since", "into", "need", "just", "it's", "i'm", "please"]);
const tokens = (s: string) => s.toLowerCase().match(/[a-z0-9]+/g)?.filter((w) => w.length > 2 && !STOP.has(w)) ?? [];

/** Simple deterministic keyword overlap ranking. Exported for tests. */
export function rankArticles(text: string, articles: Article[], limit = 3): CopilotCitation[] {
  const q = new Set(tokens(text));
  return articles
    .map((a) => {
      const words = tokens(`${a.title} ${a.title} ${a.category} ${a.body}`);
      const hits = words.filter((w) => q.has(w)).length;
      return { articleId: a.id, title: a.title, relevance: Math.min(0.98, hits / 12) };
    })
    .filter((c) => c.relevance > 0.08)
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, limit)
    .map((c) => ({ ...c, relevance: Math.round(c.relevance * 100) / 100 }));
}

const INTENTS: { intent: string; keys: string[] }[] = [
  { intent: "Billing — duplicate charge / refund", keys: ["charged", "charge", "refund", "invoice", "twice"] },
  { intent: "Account access — sign-in / 2FA", keys: ["sign", "locked", "password", "authenticator", "2fa", "login"] },
  { intent: "Integrations — webhook failure", keys: ["webhook", "401", "api", "endpoint"] },
  { intent: "Orders — shipping delay", keys: ["order", "tracking", "shipping", "lost", "parcel"] },
  { intent: "How-to — data export", keys: ["export", "csv", "report"] },
  { intent: "Plan change", keys: ["downgrade", "upgrade", "plan", "renew"] },
];

export function classifyIntent(text: string): string {
  const t = text.toLowerCase();
  let best = { intent: "General question", score: 0 };
  for (const i of INTENTS) {
    const score = i.keys.filter((k) => t.includes(k)).length;
    if (score > best.score) best = { intent: i.intent, score };
  }
  return best.intent;
}

export function detectSentiment(text: string): CopilotResult["sentiment"] {
  const t = text.toLowerCase();
  if (/(frustrat|angry|unacceptable|locked out|lost|today|asap|terrible)/.test(t)) return "negative";
  if (/(thank|great|perfect|love|appreciate)/.test(t)) return "positive";
  return "neutral";
}

export function detectUrgency(text: string, sentiment: CopilotResult["sentiment"]): Priority {
  const t = text.toLowerCase();
  if (/(today|noon|asap|immediately|payroll|charged twice|two charges)/.test(t)) return "urgent";
  if (sentiment === "negative" || /(failing|locked|can't|cannot)/.test(t)) return "high";
  if (/(\?|how do)/.test(t)) return "low";
  return "medium";
}

const GREETING: Record<WorkspaceSettings["aiTone"], (n: string) => string> = {
  friendly: (n) => `Hi ${n},\n\nThanks for reaching out, and I'm sorry for the trouble.`,
  neutral: (n) => `Hello ${n},\n\nThank you for contacting us.`,
  formal: (n) => `Dear ${n},\n\nThank you for your message. We apologise for any inconvenience.`,
};

export const demoAIService: AIService = {
  mode: "demo",
  async analyze({ conversation, articles, settings, variant }) {
    await new Promise((r) => setTimeout(r, 650)); // simulated latency, no network call
    const customerText = conversation.messages.filter((m) => m.author === "customer").map((m) => m.body).join(" ");
    const all = `${conversation.subject} ${customerText}`;
    const intent = classifyIntent(all);
    const sentiment = detectSentiment(all);
    const urgency = detectUrgency(all, sentiment);
    const citations = settings.aiCiteSources ? rankArticles(all, articles) : [];
    const first = conversation.messages.find((m) => m.author === "customer")?.authorName.split(" ")[0] ?? "there";
    const top = citations[0] ? articles.find((a) => a.id === citations[0]!.articleId) : undefined;
    const guidance = top ? top.body.split("\n\n")[variant % top.body.split("\n\n").length] ?? top.body : "I'm looking into this and will follow up shortly with next steps.";
    const closings = ["I'll keep this conversation open until you confirm everything looks right.", "Let me know if anything else comes up — happy to help.", "I'll follow up as soon as I have an update."];
    const draft = `${GREETING[settings.aiTone](first)}\n\n${guidance}\n\n${closings[variant % closings.length]}`;
    const count = conversation.messages.length;
    return {
      mode: "demo",
      summary: `${first} (${conversation.channel}) wrote about "${conversation.subject}". ${count} message${count === 1 ? "" : "s"} so far; latest from ${conversation.messages.at(-1)?.author === "agent" ? "an agent" : "the customer"}. Detected intent: ${intent.toLowerCase()}.`,
      intent,
      urgency,
      sentiment,
      reasoning: top
        ? `The customer's wording matches "${top.title}" (${Math.round((citations[0]?.relevance ?? 0) * 100)}% keyword overlap). The draft restates that article's guidance and a ${settings.aiTone} tone per workspace settings.`
        : "No knowledge-base article matched closely, so the draft only acknowledges the request. Review before sending.",
      draft,
      citations,
      variant,
    };
  },
};
