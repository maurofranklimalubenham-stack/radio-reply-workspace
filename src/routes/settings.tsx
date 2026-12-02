import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, CircleDashed, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import type { WorkspaceSettings } from "@/domain/types";
import { useWorkspace } from "@/store/workspace";
import { agents } from "@/data/seed";
import { notConnectedAtlassianService, type IntegrationStatus } from "@/services/atlassian";
import { PageHeader } from "@/components/app/badges";
import { Panel } from "@/components/app/stat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/settings")({
  validateSearch: (s: Record<string, unknown>): { id?: string; article?: string; tab?: string } => {
    const o: { id?: string; article?: string; tab?: string } = {};
    if (typeof s["id"] === "string") o.id = s["id"];
    if (typeof s["article"] === "string") o.article = s["article"];
    if (typeof s["tab"] === "string") o.tab = s["tab"];
    return o;
  },
  head: () => ({ meta: [{ title: "Settings — SupportPilot AI" }, { name: "description", content: "Workspace, team, notifications, AI behaviour and integrations." }, { property: "og:title", content: "Settings — SupportPilot AI" }, { property: "og:description", content: "Workspace, team, notifications, AI behaviour and integrations." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: SettingsPage,
});

type BoolKey = { [K in keyof WorkspaceSettings]: WorkspaceSettings[K] extends boolean ? K : never }[keyof WorkspaceSettings];

function SettingsPage() {
  const { settings, updateSettings, resetDemo } = useWorkspace();
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [integrations, setIntegrations] = useState<IntegrationStatus[]>([]);
  useEffect(() => { void notConnectedAtlassianService.getStatus().then(setIntegrations); }, []);

  const Toggle = ({ k, label, hint }: { k: BoolKey; label: string; hint: string }) => (
    <div className="flex items-start justify-between gap-4 py-3">
      <div className="min-w-0"><Label htmlFor={k} className="text-sm font-medium">{label}</Label><p className="text-xs text-muted-foreground">{hint}</p></div>
      <Switch id={k} checked={settings[k]} onCheckedChange={(v) => { updateSettings({ [k]: v }); toast.success("Saved"); }} />
    </div>
  );

  return (
    <div>
      <PageHeader title="Settings" description="Changes save automatically in this demo workspace." />
      <div className="p-4 md:p-6">
        <Tabs value={tab ?? "workspace"} onValueChange={(v) => navigate({ to: ".", search: { tab: v } })}>
          <TabsList className="flex-wrap">
            <TabsTrigger value="workspace">Workspace</TabsTrigger>
            <TabsTrigger value="team">Team</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="ai">AI behaviour</TabsTrigger>
            <TabsTrigger value="integrations">Integrations</TabsTrigger>
          </TabsList>
          <div className="mt-4 max-w-3xl">
            <TabsContent value="workspace" className="space-y-4">
              <Panel title="Workspace profile">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5"><Label htmlFor="wn">Workspace name</Label><Input id="wn" value={settings.workspaceName} onChange={(e) => updateSettings({ workspaceName: e.target.value })} /></div>
                  <div className="space-y-1.5"><Label htmlFor="se">Support email</Label><Input id="se" type="email" value={settings.supportEmail} onChange={(e) => updateSettings({ supportEmail: e.target.value })} /></div>
                  <div className="space-y-1.5"><Label htmlFor="tz">Timezone</Label><Input id="tz" value={settings.timezone} onChange={(e) => updateSettings({ timezone: e.target.value })} /></div>
                </div>
              </Panel>
              <Panel title="Demo data">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-muted-foreground">Restore the original sample conversations, articles and settings.</p>
                  <Button variant="outline" size="sm" onClick={() => { resetDemo(); toast.success("Demo data restored"); }}><RotateCcw /> Reset demo</Button>
                </div>
              </Panel>
            </TabsContent>
            <TabsContent value="team">
              <Panel title={`Team · ${agents.length} members`}>
                <ul className="-my-2 divide-y">
                  {agents.map((a) => (
                    <li key={a.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-2.5">
                      <span className="grid size-8 place-items-center rounded-full bg-secondary text-xs font-semibold">{a.initials}</span>
                      <div className="min-w-0"><div className="truncate text-sm font-medium">{a.name}</div><div className="truncate text-xs text-muted-foreground">{a.email}</div></div>
                      <span className="rounded border px-1.5 py-0.5 text-[11px] text-muted-foreground">{a.role}</span>
                    </li>
                  ))}
                </ul>
              </Panel>
            </TabsContent>
            <TabsContent value="notifications">
              <Panel title="Email notifications">
                <div className="-my-3 divide-y">
                  <Toggle k="notifyNewConversation" label="New conversation" hint="When a customer starts a new conversation." />
                  <Toggle k="notifyAssigned" label="Assigned to me" hint="When a conversation is assigned to you." />
                  <Toggle k="notifyDailyDigest" label="Daily digest" hint="A summary of open and waiting conversations each morning." />
                </div>
              </Panel>
            </TabsContent>
            <TabsContent value="ai">
              <Panel title="Copilot behaviour">
                <div className="-my-3 divide-y">
                  <div className="flex items-start justify-between gap-4 py-3">
                    <div className="min-w-0"><Label className="text-sm font-medium">Require approval before sending</Label><p className="text-xs text-muted-foreground">Always on in the Jira app — the AI never posts without explicit agent approval.</p></div>
                    <Switch checked disabled aria-label="Require approval before sending" />
                  </div>
                  <div className="flex items-start justify-between gap-4 py-3">
                    <div className="min-w-0"><Label className="text-sm font-medium">Cite knowledge sources</Label><p className="text-xs text-muted-foreground">Always on in the Jira app — drafts show the sources they are based on.</p></div>
                    <Switch checked disabled aria-label="Cite knowledge sources" />
                  </div>
                  <div className="flex items-start justify-between gap-4 py-3">
                    <div className="min-w-0"><Label className="text-sm font-medium">Hide personal data from AI <span className="ml-1 rounded border px-1 py-0.5 text-[10px] text-muted-foreground">Planned</span></Label><p className="text-xs text-muted-foreground">Mask emails, phone numbers and card numbers before analysis. Not yet in the Jira app.</p></div>
                    <Switch checked={false} disabled aria-label="Hide personal data from AI" />
                  </div>
                  <div className="flex items-center justify-between gap-4 py-3">
                    <div><div className="text-sm font-medium">Reply tone</div><p className="text-xs text-muted-foreground">Default voice for drafts.</p></div>
                    <div className="flex flex-col items-end gap-1">
                      <Select value={settings.aiTone} onValueChange={(v) => { updateSettings({ aiTone: v as WorkspaceSettings["aiTone"] }); toast.success("Saved"); }}>
                        <SelectTrigger className="w-32" aria-label="Reply tone"><SelectValue /></SelectTrigger>
                        <SelectContent>{(["friendly", "neutral", "formal"] as const).map((t) => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}</SelectContent>
                      </Select>
                      <span className="text-[10px] text-muted-foreground">Planned in Jira app</span>
                    </div>
                  </div>
                </div>
              </Panel>
            </TabsContent>
            <TabsContent value="integrations" className="space-y-4">
              {integrations.map((i) => (
                <section key={i.id} className="rounded-lg border bg-card p-4">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0"><h3 className="font-semibold">{i.name}</h3><p className="text-sm text-muted-foreground">{i.description}</p></div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-xs text-muted-foreground">
                      {i.connected ? <CheckCircle2 className="size-3 text-success" /> : <CircleDashed className="size-3" />}{i.connected ? "Connected" : "Not connected — setup required"}
                    </span>
                  </div>
                  <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">{i.setupSteps.map((s) => <li key={s}>{s}</li>)}</ol>
                  <Button size="sm" variant="outline" className="mt-3" onClick={() => toast("Setup runs through the SupportPilot Forge app on your Atlassian site. Nothing is connected from this demo.")}>How to set up</Button>
                </section>
              ))}
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
