/**
 * AI analysis functions — ported from src/services/ai.ts (Lovable app).
 * Pure functions, no external dependencies, run on Atlassian's servers.
 */

export type Priority = "low" | "medium" | "high" | "urgent";
export type Sentiment = "positive" | "neutral" | "negative";
export type Tone = "friendly" | "neutral" | "formal";

export interface Citation {
  articleId: string;
  title: string;
  relevance: number;
}

export interface AnalysisResult {
  mode: "demo";
  intent: string;
  urgency: Priority;
  sentiment: Sentiment;
  summary: string;
  reasoning: string;
  draft: string;
  citations: Citation[];
}

export interface KBArticle {
  id: string;
  title: string;
  category: string;
  body: string;
}

const STOP = new Set([
  "the", "and", "for", "you", "our", "this", "that", "with", "have", "has",
  "can", "how", "what", "are", "was", "but", "not", "any", "your", "from",
  "since", "into", "need", "just",
]);
const tokens = (s: string) =>
  s.toLowerCase().match(/[a-z0-9]+/g)?.filter((w) => w.length > 2 && !STOP.has(w)) ?? [];

export function rankArticles(text: string, articles: KBArticle[], limit = 3): Citation[] {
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

export function detectSentiment(text: string): Sentiment {
  const t = text.toLowerCase();
  if (/(frustrat|angry|unacceptable|locked out|lost|today|asap|terrible)/.test(t)) return "negative";
  if (/(thank|great|perfect|love|appreciate)/.test(t)) return "positive";
  return "neutral";
}

export function detectUrgency(text: string, sentiment: Sentiment): Priority {
  const t = text.toLowerCase();
  if (/(today|noon|asap|immediately|payroll|charged twice|two charges)/.test(t)) return "urgent";
  if (sentiment === "negative" || /(failing|locked|can't|cannot)/.test(t)) return "high";
  if (/(\?|how do)/.test(t)) return "low";
  return "medium";
}

const GREETING: Record<Tone, (n: string) => string> = {
  friendly: (n) => `Hi ${n},\n\nThanks for reaching out, and I'm sorry for the trouble.`,
  neutral: (n) => `Hello ${n},\n\nThank you for contacting us.`,
  formal: (n) => `Dear ${n},\n\nThank you for your message. We apologise for any inconvenience.`,
};

/** Embedded knowledge base — mirrors src/data/seed.ts articles. */
export const KB_ARTICLES: KBArticle[] = [
  { id: "k1", title: "Resetting your password and 2FA", category: "Account & Security",
    body: "If a user cannot sign in, ask them to use 'Forgot password' on the sign-in page. Reset links expire after 30 minutes.\n\nIf two-factor authentication is enabled and the device is lost, an admin can issue backup codes from Settings → Security. Agents must verify the account owner's email before disabling 2FA." },
  { id: "k2", title: "Refund policy and how to issue a refund", category: "Billing",
    body: "Annual plans are refundable within 30 days of purchase. Monthly plans are not refunded for partial months, but can be cancelled any time.\n\nTo issue a refund, open Billing → Invoices, select the invoice and choose 'Refund'. Refunds reach the customer in 5–10 business days." },
  { id: "k3", title: "Understanding duplicate charges", category: "Billing",
    body: "A duplicate charge usually appears as a pending authorization that disappears within 3 business days. If both charges settle, confirm the invoice IDs and refund the duplicate in full. Apologise and confirm the timeline in writing." },
  { id: "k4", title: "Exporting data to CSV", category: "Product How-to",
    body: "Go to Reports → Export, choose a date range and the fields to include, then select 'Export CSV'. Exports above 50,000 rows are emailed as a download link within 15 minutes." },
  { id: "k5", title: "Troubleshooting failed webhooks", category: "Integrations",
    body: "Webhooks retry 5 times with exponential backoff. Check the delivery log under Developers → Webhooks for the response code. 401 means the signing secret changed; 404 means the endpoint URL is wrong; timeouts mean the endpoint took longer than 10 seconds." },
  { id: "k6", title: "Changing or downgrading your plan", category: "Billing",
    body: "Upgrades apply immediately and are prorated. Downgrades take effect at the end of the current billing period. Features above the new plan's limits become read-only, no data is deleted." },
  { id: "k7", title: "Shipping delays and order tracking", category: "Orders",
    body: "Orders ship within 2 business days. Tracking numbers are emailed once the carrier scans the parcel. If tracking has not updated in 5 business days, open a carrier trace and offer a replacement or refund at the customer's choice." },
];

export function analyse(
  subject: string,
  customerText: string,
  reporterName: string,
  tone: Tone = "friendly",
): AnalysisResult {
  const all = `${subject} ${customerText}`;
  const intent = classifyIntent(all);
  const sentiment = detectSentiment(all);
  const urgency = detectUrgency(all, sentiment);
  const citations = rankArticles(all, KB_ARTICLES);
  const firstName = reporterName.split(" ")[0] ?? "there";
  const top = citations[0] ? KB_ARTICLES.find((a) => a.id === citations[0]!.articleId) : undefined;
  const guidance = top
    ? (top.body.split("\n\n")[0] ?? top.body)
    : "I'm looking into this and will follow up shortly with next steps.";
  const draft = `${GREETING[tone](firstName)}\n\n${guidance}\n\nI'll keep this open until you confirm everything looks right.`;
  const count = customerText.split(" ").length;
  return {
    mode: "demo",
    intent,
    urgency,
    sentiment,
    summary: `${firstName} wrote about "${subject}". Detected intent: ${intent.toLowerCase()}.`,
    reasoning: top
      ? `The customer's wording matches "${top.title}" (${Math.round((citations[0]?.relevance ?? 0) * 100)}% keyword overlap). Draft restates that article's guidance with a ${tone} tone.`
      : `No knowledge-base article matched closely (${count} words analysed). Draft only acknowledges the request — review before sending.`,
    draft,
    citations,
  };
}
