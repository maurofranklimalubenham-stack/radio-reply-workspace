/**
 * AI analysis functions — ported from src/services/ai.ts (Lovable app).
 * Pure functions, no external dependencies, run on Atlassian's servers.
 */
import { customerFirstName } from "./util";

export type Priority = "low" | "medium" | "high" | "urgent";
export type Sentiment = "positive" | "neutral" | "negative";
export type Tone = "friendly" | "neutral" | "formal";

export interface Citation {
  articleId: string;
  title: string;
  relevance: number;
}

export interface AnalysisResult {
  mode: "llm" | "fallback";
  intent: string;
  urgency: Priority;
  sentiment: Sentiment;
  summary: string;
  reasoning: string;
  draft: string;
  citations: Citation[];
  flags?: string[];
}

export interface KBArticle {
  id: string;
  title: string;
  category: string;
  body: string;
}

const STOP = new Set([
  "the",
  "and",
  "for",
  "you",
  "our",
  "this",
  "that",
  "with",
  "have",
  "has",
  "can",
  "how",
  "what",
  "are",
  "was",
  "but",
  "not",
  "any",
  "your",
  "from",
  "since",
  "into",
  "need",
  "just",
]);
const tokens = (s: string) =>
  s
    .toLowerCase()
    .match(/[a-z0-9]+/g)
    ?.filter((w) => w.length > 2 && !STOP.has(w)) ?? [];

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
  {
    intent: "Billing — duplicate charge / refund",
    keys: ["charged", "charge", "refund", "invoice", "twice"],
  },
  {
    intent: "Account access — sign-in / 2FA",
    keys: ["sign", "locked", "password", "authenticator", "2fa", "login"],
  },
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
  if (/(frustrat|angry|unacceptable|locked out|lost|today|asap|terrible)/.test(t))
    return "negative";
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

/**
 * Example knowledge base bundled with the app.
 * These are illustrative articles written for the demo — the app does not read
 * your Jira or Confluence knowledge base in this version.
 */
export const KB_ARTICLES: KBArticle[] = [
  {
    id: "k1",
    title: "Can't sign in or lost access to 2FA",
    category: "Account & Security",
    body: "If you can't sign in, use the 'Forgot password' link on the login page. Password reset emails expire after 30 minutes — check your spam folder if it doesn't arrive.\n\nIf you've lost your two-factor authentication device, contact your account admin. They can issue backup codes from Settings → Security after verifying your identity.",
  },
  {
    id: "k2",
    title: "Requesting a refund",
    category: "Billing",
    body: "Annual plans can be refunded within 30 days of purchase. Monthly plans are not refunded for partial months, but you can cancel at any time and keep access until the end of the period.\n\nTo request a refund, reply to this message with your invoice number. Refunds are processed within 5–10 business days and returned to the original payment method.",
  },
  {
    id: "k3",
    title: "Charged twice for the same order",
    category: "Billing",
    body: "A duplicate charge sometimes appears as a pending authorisation that clears automatically within 3 business days. If both charges have settled, please reply with the two invoice numbers and we will refund the duplicate in full. We'll confirm the timeline in writing once the refund is processed.",
  },
  {
    id: "k4",
    title: "How to export your data",
    category: "How-to",
    body: "Go to Reports → Export, choose a date range and the columns you need, then click 'Export CSV'. Files with more than 50,000 rows are sent by email as a download link, usually within 15 minutes.",
  },
  {
    id: "k5",
    title: "Webhook deliveries are failing",
    category: "Integrations",
    body: "Webhooks retry automatically up to 5 times. To find the error, go to Developers → Webhooks → Delivery log.\n\nCommon causes: 401 means your signing secret was rotated — regenerate it and update your endpoint. 404 means the endpoint URL has changed. A timeout means your server took longer than 10 seconds to respond.",
  },
  {
    id: "k6",
    title: "Changing or cancelling your plan",
    category: "Billing",
    body: "You can upgrade or downgrade at any time. Upgrades take effect immediately and are charged on a prorated basis. Downgrades take effect at the end of your current billing period — your data is never deleted, but features above the new plan's limits become read-only.",
  },
  {
    id: "k7",
    title: "My order hasn't arrived",
    category: "Orders",
    body: "Orders are dispatched within 2 business days. You'll receive a tracking number by email once the carrier scans the parcel.\n\nIf tracking hasn't updated in 5 business days, we'll open a trace with the carrier. If the parcel is confirmed lost, we'll send a replacement or issue a full refund — whichever you prefer.",
  },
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
  // Same sanitising as the LLM path: the display name is customer-controlled.
  const firstName = customerFirstName(reporterName, "there");
  const top = citations[0] ? KB_ARTICLES.find((a) => a.id === citations[0]!.articleId) : undefined;
  const guidance = top
    ? (top.body.split("\n\n")[0] ?? top.body)
    : "I'm looking into this and will follow up shortly with next steps.";
  const draft = `${GREETING[tone](firstName)}\n\n${guidance}\n\nI'll keep this open until you confirm everything looks right.`;
  const count = customerText.split(" ").length;
  return {
    mode: "fallback",
    intent,
    urgency,
    sentiment,
    summary: `${firstName} wrote about "${subject}". Detected intent: ${intent.toLowerCase()}.`,
    reasoning: top
      ? `The customer's wording matches "${top.title}" (${Math.round((citations[0]?.relevance ?? 0) * 100)}% keyword overlap with the example knowledge base). Draft restates that article's guidance with a ${tone} tone.`
      : `No example article matched closely (${count} words analysed). Draft only acknowledges the request — review before sending.`,
    draft,
    citations,
  };
}
