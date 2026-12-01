export type ConversationStatus = "open" | "waiting" | "resolved";
export type Priority = "low" | "medium" | "high" | "urgent";
export type Channel = "email" | "chat" | "phone" | "web";
export type Plan = "Starter" | "Growth" | "Business" | "Enterprise";

export interface Agent {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Agent" | "Lead";
  initials: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  plan: Plan;
  location: string;
  since: string;
  health: number; // 0-100
  lifetimeValue: number;
}

export interface Message {
  id: string;
  author: "customer" | "agent";
  authorName: string;
  body: string;
  at: string;
}

export interface Note {
  id: string;
  authorName: string;
  body: string;
  at: string;
}

export interface Conversation {
  id: string;
  subject: string;
  customerId: string;
  status: ConversationStatus;
  priority: Priority;
  channel: Channel;
  assigneeId: string | null;
  labels: string[];
  unread: boolean;
  updatedAt: string;
  messages: Message[];
  notes: Note[];
}

export interface Article {
  id: string;
  title: string;
  category: string;
  body: string;
  updatedAt: string;
  views: number;
}

export interface WorkspaceSettings {
  workspaceName: string;
  supportEmail: string;
  timezone: string;
  notifyNewConversation: boolean;
  notifyAssigned: boolean;
  notifyDailyDigest: boolean;
  aiRequireApproval: boolean;
  aiCiteSources: boolean;
  aiTone: "friendly" | "neutral" | "formal";
  aiBlockPII: boolean;
}

export interface CopilotCitation {
  articleId: string;
  title: string;
  relevance: number;
}

export interface CopilotResult {
  mode: "demo" | "live";
  summary: string;
  intent: string;
  urgency: Priority;
  sentiment: "positive" | "neutral" | "negative";
  reasoning: string;
  draft: string;
  citations: CopilotCitation[];
  variant: number;
}
