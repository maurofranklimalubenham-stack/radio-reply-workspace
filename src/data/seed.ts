import type { Agent, Article, Conversation, Customer, WorkspaceSettings } from "@/domain/types";

/** Fixed reference "now" so demo data renders identically on server and client. */
export const DEMO_NOW = "2026-12-01T09:30:00Z";
const t = (minsAgo: number) => new Date(Date.parse(DEMO_NOW) - minsAgo * 60000).toISOString();

export const agents: Agent[] = [
  { id: "a1", name: "Mauro Frank", email: "mauro@northwind.demo", role: "Admin", initials: "MF" },
  { id: "a2", name: "Priya Shah", email: "priya@northwind.demo", role: "Lead", initials: "PS" },
  { id: "a3", name: "Jonas Weber", email: "jonas@northwind.demo", role: "Agent", initials: "JW" },
  { id: "a4", name: "Lena Ortiz", email: "lena@northwind.demo", role: "Agent", initials: "LO" },
];
export const CURRENT_AGENT_ID = "a1";

export const customers: Customer[] = [
  { id: "c1", name: "Sarah Mitchell", email: "sarah@brightleaf.co", phone: "+1 415 555 0132", company: "Brightleaf Co.", plan: "Business", location: "San Francisco, US", since: "2024-03-12", health: 82, lifetimeValue: 14200 },
  { id: "c2", name: "Daniel Okafor", email: "daniel@kestrel.io", phone: "+44 20 7946 0811", company: "Kestrel Labs", plan: "Growth", location: "London, UK", since: "2025-01-04", health: 46, lifetimeValue: 5400 },
  { id: "c3", name: "Mei Tanaka", email: "mei@harborlane.jp", phone: "+81 3 5555 0199", company: "Harbor Lane", plan: "Enterprise", location: "Tokyo, JP", since: "2023-09-21", health: 91, lifetimeValue: 48800 },
  { id: "c4", name: "Lucas Moreau", email: "lucas@atelier-m.fr", phone: "+33 1 55 55 01 44", company: "Atelier M", plan: "Starter", location: "Lyon, FR", since: "2026-06-30", health: 63, lifetimeValue: 690 },
  { id: "c5", name: "Aisha Rahman", email: "aisha@northpeak.ca", phone: "+1 604 555 0177", company: "Northpeak Outdoors", plan: "Business", location: "Vancouver, CA", since: "2024-11-02", health: 28, lifetimeValue: 11300 },
  { id: "c6", name: "Tom Becker", email: "tom@fernhill.de", phone: "+49 30 5555 0123", company: "Fernhill GmbH", plan: "Growth", location: "Berlin, DE", since: "2025-05-18", health: 74, lifetimeValue: 3900 },
];

export const articles: Article[] = [
  { id: "k1", title: "Resetting your password and 2FA", category: "Account & Security", updatedAt: t(60 * 24 * 3), views: 1840,
    body: "If a user cannot sign in, ask them to use 'Forgot password' on the sign-in page. Reset links expire after 30 minutes.\n\nIf two-factor authentication is enabled and the device is lost, an admin can issue backup codes from Settings → Security. Agents must verify the account owner's email before disabling 2FA." },
  { id: "k2", title: "Refund policy and how to issue a refund", category: "Billing", updatedAt: t(60 * 24 * 10), views: 2310,
    body: "Annual plans are refundable within 30 days of purchase. Monthly plans are not refunded for partial months, but can be cancelled any time.\n\nTo issue a refund, open Billing → Invoices, select the invoice and choose 'Refund'. Refunds reach the customer in 5–10 business days." },
  { id: "k3", title: "Understanding duplicate charges", category: "Billing", updatedAt: t(60 * 24 * 6), views: 970,
    body: "A duplicate charge usually appears as a pending authorization that disappears within 3 business days. If both charges settle, confirm the invoice IDs and refund the duplicate in full. Apologise and confirm the timeline in writing." },
  { id: "k4", title: "Exporting data to CSV", category: "Product How-to", updatedAt: t(60 * 24 * 20), views: 640,
    body: "Go to Reports → Export, choose a date range and the fields to include, then select 'Export CSV'. Exports above 50,000 rows are emailed as a download link within 15 minutes." },
  { id: "k5", title: "Troubleshooting failed webhooks", category: "Integrations", updatedAt: t(60 * 24 * 2), views: 1120,
    body: "Webhooks retry 5 times with exponential backoff. Check the delivery log under Developers → Webhooks for the response code. 401 means the signing secret changed; 404 means the endpoint URL is wrong; timeouts mean the endpoint took longer than 10 seconds." },
  { id: "k6", title: "Changing or downgrading your plan", category: "Billing", updatedAt: t(60 * 24 * 14), views: 880,
    body: "Upgrades apply immediately and are prorated. Downgrades take effect at the end of the current billing period. Features above the new plan's limits become read-only, no data is deleted." },
  { id: "k7", title: "Shipping delays and order tracking", category: "Orders", updatedAt: t(60 * 24 * 1), views: 1530,
    body: "Orders ship within 2 business days. Tracking numbers are emailed once the carrier scans the parcel. If tracking has not updated in 5 business days, open a carrier trace and offer a replacement or refund at the customer's choice." },
];

export const conversations: Conversation[] = [
  { id: "t1042", subject: "Charged twice for annual renewal", customerId: "c5", status: "open", priority: "urgent", channel: "email", assigneeId: "a1", labels: ["billing", "refund"], unread: true, updatedAt: t(6),
    messages: [
      { id: "m1", author: "customer", authorName: "Aisha Rahman", body: "Hi, I just noticed two charges of $1,188 on our company card for the annual renewal. This is really frustrating — our finance team flagged it this morning. Please fix this today.", at: t(42) },
      { id: "m2", author: "customer", authorName: "Aisha Rahman", body: "Following up — invoice numbers are INV-20931 and INV-20932.", at: t(6) },
    ], notes: [{ id: "n1", authorName: "Priya Shah", body: "High-value account, health already low. Handle with care.", at: t(20) }] },
  { id: "t1041", subject: "Can't sign in after changing phone", customerId: "c2", status: "open", priority: "high", channel: "chat", assigneeId: null, labels: ["account", "2fa"], unread: true, updatedAt: t(18),
    messages: [
      { id: "m1", author: "customer", authorName: "Daniel Okafor", body: "I got a new phone and now my authenticator codes don't work. I'm locked out and need to approve payroll by noon.", at: t(18) },
    ], notes: [] },
  { id: "t1040", subject: "Webhook deliveries failing since yesterday", customerId: "c3", status: "waiting", priority: "high", channel: "email", assigneeId: "a2", labels: ["integrations"], unread: false, updatedAt: t(95),
    messages: [
      { id: "m1", author: "customer", authorName: "Mei Tanaka", body: "Our order webhooks have been failing since yesterday 16:00 JST. The log shows 401 responses.", at: t(240) },
      { id: "m2", author: "agent", authorName: "Priya Shah", body: "Thanks Mei — a 401 usually means the signing secret was rotated. Could you confirm whether anyone regenerated it yesterday?", at: t(95) },
    ], notes: [] },
  { id: "t1039", subject: "How do I export last quarter's reports?", customerId: "c6", status: "open", priority: "low", channel: "web", assigneeId: "a3", labels: ["how-to"], unread: false, updatedAt: t(130),
    messages: [
      { id: "m1", author: "customer", authorName: "Tom Becker", body: "Hello, I need a CSV of all Q3 reports for our auditor. Where can I find that?", at: t(130) },
    ], notes: [] },
  { id: "t1038", subject: "Order #88213 hasn't moved in a week", customerId: "c4", status: "open", priority: "medium", channel: "chat", assigneeId: "a4", labels: ["orders", "shipping"], unread: true, updatedAt: t(55),
    messages: [
      { id: "m1", author: "customer", authorName: "Lucas Moreau", body: "My tracking hasn't updated in 7 days. Is my order lost?", at: t(55) },
    ], notes: [] },
  { id: "t1037", subject: "Downgrade to Growth at renewal", customerId: "c1", status: "resolved", priority: "low", channel: "email", assigneeId: "a1", labels: ["billing"], unread: false, updatedAt: t(200),
    messages: [
      { id: "m1", author: "customer", authorName: "Sarah Mitchell", body: "We'd like to move to Growth when our plan renews. Will we lose any data?", at: t(320) },
      { id: "m2", author: "agent", authorName: "Mauro Frank", body: "No data is deleted on downgrade — anything above Growth limits becomes read-only. I've scheduled the change for your renewal date.", at: t(200) },
      { id: "m3", author: "customer", authorName: "Sarah Mitchell", body: "Perfect, thank you!", at: t(190) },
    ], notes: [] },
  { id: "t1036", subject: "Feature request: bulk tagging", customerId: "c3", status: "resolved", priority: "low", channel: "web", assigneeId: "a3", labels: ["feedback"], unread: false, updatedAt: t(400),
    messages: [
      { id: "m1", author: "customer", authorName: "Mei Tanaka", body: "Would love the ability to tag many records at once.", at: t(500) },
      { id: "m2", author: "agent", authorName: "Jonas Weber", body: "Great suggestion — I've logged it with our product team.", at: t(400) },
    ], notes: [] },
  { id: "t1035", subject: "Refund for unused seats", customerId: "c2", status: "waiting", priority: "medium", channel: "phone", assigneeId: "a2", labels: ["billing", "refund"], unread: false, updatedAt: t(300),
    messages: [
      { id: "m1", author: "customer", authorName: "Daniel Okafor", body: "We removed 4 seats mid-month. Can we get a refund for those?", at: t(360) },
      { id: "m2", author: "agent", authorName: "Priya Shah", body: "Monthly plans aren't refunded for partial months, but I can apply a credit to next invoice. Would that work?", at: t(300) },
    ], notes: [] },
];

export const defaultSettings: WorkspaceSettings = {
  workspaceName: "Northwind Support",
  supportEmail: "help@northwind.demo",
  timezone: "Europe/Berlin",
  notifyNewConversation: true,
  notifyAssigned: true,
  notifyDailyDigest: false,
  aiRequireApproval: true,
  aiCiteSources: true,
  aiTone: "friendly",
  aiBlockPII: true,
};

/** Demo metrics for charts (last 14 days). */
export const volumeSeries = [
  { day: "Nov 18", created: 42, resolved: 38 }, { day: "Nov 19", created: 51, resolved: 47 },
  { day: "Nov 20", created: 48, resolved: 50 }, { day: "Nov 21", created: 39, resolved: 41 },
  { day: "Nov 22", created: 22, resolved: 25 }, { day: "Nov 23", created: 18, resolved: 20 },
  { day: "Nov 24", created: 55, resolved: 46 }, { day: "Nov 25", created: 61, resolved: 58 },
  { day: "Nov 26", created: 57, resolved: 60 }, { day: "Nov 27", created: 44, resolved: 47 },
  { day: "Nov 28", created: 40, resolved: 39 }, { day: "Nov 29", created: 21, resolved: 24 },
  { day: "Nov 30", created: 19, resolved: 18 }, { day: "Dec 1", created: 34, resolved: 22 },
];
export const resolutionSeries = [
  { week: "W44", hours: 9.4 }, { week: "W45", hours: 8.1 }, { week: "W46", hours: 7.6 },
  { week: "W47", hours: 6.9 }, { week: "W48", hours: 6.2 }, { week: "W49", hours: 5.8 },
];
export const channelSeries = [
  { channel: "Email", value: 46 }, { channel: "Chat", value: 31 }, { channel: "Web form", value: 15 }, { channel: "Phone", value: 8 },
];
export const csatSeries = [
  { week: "W44", score: 88 }, { week: "W45", score: 90 }, { week: "W46", score: 89 },
  { week: "W47", score: 92 }, { week: "W48", score: 93 }, { week: "W49", score: 94 },
];
