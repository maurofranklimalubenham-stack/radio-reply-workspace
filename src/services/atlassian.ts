/**
 * Atlassian integration seam for a later Forge app (Jira Service Management,
 * Confluence). Nothing here talks to Atlassian yet: the default implementation
 * reports "not connected" and refuses escalation so the UI never fakes success.
 */
export type IntegrationId = "jsm" | "confluence";
export interface IntegrationStatus {
  id: IntegrationId;
  name: string;
  description: string;
  connected: false | true;
  setupSteps: string[];
}

export interface EscalationRequest {
  conversationId: string;
  summary: string;
  priority: string;
}

export interface AtlassianService {
  getStatus(): Promise<IntegrationStatus[]>;
  /** Creates a Jira Service Management request. Must be agent-approved before calling. */
  escalateToJira(req: EscalationRequest): Promise<{ ok: true; issueKey: string } | { ok: false; reason: string }>;
}

export const notConnectedAtlassianService: AtlassianService = {
  async getStatus() {
    return [
      { id: "jsm", name: "Jira Service Management", description: "The SupportPilot Forge app runs inside JSM. No project mapping or priority sync needed — the app reads your knowledge base and suggests a priority you apply with one click.", connected: false,
        setupSteps: ["Install the SupportPilot Forge app with the installation link (one click, no API keys)", "Open any JSM request and click the Atlassian \"A\" icon under the title", "Allow access once in the pop-up — that's it"] },
      { id: "confluence", name: "Confluence (Planned)", description: "Full Confluence space search as an additional knowledge source. The Forge app already reads JSM knowledge-base articles via the read:knowledgebase:jira-service-management permission.", connected: false,
        setupSteps: ["Planned: choose additional Confluence spaces to include in Copilot citations"] },
    ];
  },
  async escalateToJira() {
    return { ok: false, reason: "Jira Service Management is not connected. Complete setup in Settings → Integrations." };
  },
};
