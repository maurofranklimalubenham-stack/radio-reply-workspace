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
      { id: "jsm", name: "Jira Service Management", description: "Escalate conversations into JSM requests and sync status back.", connected: false,
        setupSteps: ["Install the SupportPilot Forge app on your Atlassian site", "Grant the Jira Service Management scopes (read/write requests)", "Pick the service project and request type for escalations", "Map SupportPilot priorities to Jira priorities"] },
      { id: "confluence", name: "Confluence", description: "Use Confluence spaces as an additional knowledge source for Copilot citations.", connected: false,
        setupSteps: ["Install the SupportPilot Forge app on your Atlassian site", "Grant Confluence read scopes", "Choose the spaces Copilot may cite", "Run the first sync"] },
    ];
  },
  async escalateToJira() {
    return { ok: false, reason: "Jira Service Management is not connected. Complete setup in Settings → Integrations." };
  },
};
