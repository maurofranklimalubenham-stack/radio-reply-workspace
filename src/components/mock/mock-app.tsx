import { useState } from "react";
import { Lock, MessageSquare, Plus, Search, Sparkles } from "lucide-react";
import { AkButton, Avatar, Lozenge, initialsFor } from "./ui";
import { CopilotPanel, type Audience } from "./copilot";
import { AGENT, CUSTOMER, ROVO_DRAFT, SCENARIOS, type Scenario } from "@/mock/scenarios";
import { cn } from "@/lib/utils";

interface Comment { id: number; kind: Audience; author: string; body: string; approved: boolean }
type Tab = "jira" | "portal" | "rovo";

export function MockApp() {
  const [scenarioId, setScenarioId] = useState("vpn");
  const [tab, setTab] = useState<Tab>("jira");
  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? (SCENARIOS[0] as Scenario);
  const tabs: [Tab, string][] = [["jira", "Jira request view"], ["portal", "Customer portal (Dana Customer)"], ["rovo", "Rovo: SupportPilot Agent"]];

  return (
    <div className="min-h-screen bg-muted text-[14px] text-foreground">
      <div role="note" className="sticky top-0 z-10 bg-[#172b4d] px-4 py-2 text-center text-white">
        Interactive mock with made-up data. The real app runs inside Jira Service Management. Nothing here connects to Jira or to an AI service.
      </div>
      <div className="flex flex-wrap items-center gap-4 border-b border-border bg-card px-4 py-2">
        <label className="flex items-center gap-2">
          <span className="font-semibold">Scenario</span>
          <select value={scenarioId} onChange={(e) => setScenarioId(e.target.value)} className="h-8 rounded-[3px] border border-input bg-card px-2">
            {SCENARIOS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <div role="tablist" aria-label="Views" className="flex flex-wrap gap-1">
          {tabs.map(([id, label]) => (
            <button key={id} role="tab" type="button" aria-selected={tab === id} onClick={() => setTab(id)}
              className={cn("h-8 rounded-[3px] px-3", tab === id ? "bg-accent font-semibold text-accent-foreground" : "hover:bg-secondary")}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <Workspace key={scenario.id} scenario={scenario} tab={tab} />
    </div>
  );
}

function Workspace({ scenario, tab }: { scenario: Scenario; tab: Tab }) {
  const [priority, setPriority] = useState("Medium");
  const [open, setOpen] = useState(true);
  const [comments, setComments] = useState<Comment[]>([
    { id: 1, kind: "internal", author: AGENT, body: "Looking into this now.", approved: false },
  ]);
  const add = (kind: Audience, body: string) => setComments((c) => [...c, { id: Date.now(), kind, author: AGENT, body, approved: true }]);

  return (
    <>
      <div hidden={tab !== "jira"}>
        <div className="flex items-center gap-3 border-b border-border bg-card px-4 py-2">
          <label className="relative flex-1 max-w-sm">
            <span className="sr-only">Search</span>
            <Search className="absolute left-2 top-2 h-4 w-4 text-muted-foreground" aria-hidden />
            <input placeholder="Search" className="h-8 w-full rounded-[3px] border border-input pl-8" />
          </label>
          <AkButton kind="primary"><Plus className="mr-1 h-4 w-4" aria-hidden />Create</AkButton>
        </div>
        <main className="mx-auto grid max-w-6xl gap-6 p-4 md:grid-cols-[minmax(0,1fr)_280px]">
          <div className="min-w-0 space-y-4">
            <nav aria-label="Breadcrumb" className="text-muted-foreground">Spaces / IT Service Project / {scenario.requestKey}</nav>
            <h1 className="text-2xl font-medium">{scenario.title}</h1>
            <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="inline-flex items-center gap-1 rounded-[3px] px-2 py-1 hover:bg-secondary">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-[3px] bg-primary text-white"><Sparkles className="h-3 w-3" aria-hidden /></span>
              SupportPilot Copilot
            </button>
            <section>
              <h2 className="mb-1 font-semibold">Description</h2>
              <p>{scenario.description}</p>
            </section>
            {open && (
              <CopilotPanel scenario={scenario} priority={priority}
                onApplyTriage={() => { const was = priority; setPriority(scenario.triagePriority); return was; }}
                onUndoTriage={(was) => setPriority(was)} onPost={add} />
            )}
            <section>
              <h2 className="mb-2 font-semibold">Activity</h2>
              <ul className="space-y-3">
                {comments.map((c) => (
                  <li key={c.id} className="flex gap-2">
                    <Avatar initials={initialsFor(c.author)} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong>{c.author}</strong>
                        {c.kind === "internal" ? (
                          <Lozenge tone="moved"><Lock className="mr-1 h-3 w-3" aria-hidden />Internal note</Lozenge>
                        ) : <Lozenge tone="inprogress">Reply to customer</Lozenge>}
                      </div>
                      <p className="whitespace-pre-wrap">{c.body}</p>
                      {c.approved && <p className="text-muted-foreground">Approved by Sam Agent</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
          <aside aria-label="Details" className="h-fit rounded-[3px] border border-border bg-card p-4">
            <h2 className="mb-3 font-semibold">Details</h2>
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-3">
              <dt className="text-muted-foreground">Request type</dt><dd>Get IT help</dd>
              <dt className="text-muted-foreground">Status</dt><dd><Lozenge>Waiting for support</Lozenge></dd>
              <dt className="text-muted-foreground">Priority</dt><dd data-testid="priority">{priority}</dd>
              <dt className="text-muted-foreground">Reporter</dt><dd className="flex items-center gap-2"><Avatar initials="DC" />{CUSTOMER}</dd>
              <dt className="text-muted-foreground">Assignee</dt><dd className="flex items-center gap-2"><Avatar initials="SA" />{AGENT}</dd>
            </dl>
          </aside>
        </main>
      </div>

      <main hidden={tab !== "portal"} className="mx-auto max-w-3xl space-y-4 p-4">
        <p className="text-muted-foreground">Help center / My requests / {scenario.requestKey}</p>
        <h1 className="text-2xl font-medium">{scenario.title}</h1>
        <div className="rounded-[3px] border border-border bg-card p-4">
          <p className="mb-1 font-semibold">{CUSTOMER} raised this request</p>
          <p>{scenario.description}</p>
        </div>
        <h2 className="font-semibold">Replies</h2>
        {comments.filter((c) => c.kind === "public").length === 0 && <p className="text-muted-foreground">No replies yet.</p>}
        {comments.filter((c) => c.kind === "public").map((c) => (
          <div key={c.id} className="rounded-[3px] border border-border bg-card p-4">
            <p className="mb-1 font-semibold">{c.author}</p>
            <p className="whitespace-pre-wrap">{c.body}</p>
          </div>
        ))}
      </main>

      <div hidden={tab !== "rovo"}><Rovo /></div>
    </>
  );
}

function Rovo() {
  const [done, setDone] = useState(false);
  const Bubble = ({ me, children }: { me?: boolean; children: React.ReactNode }) => (
    <div className={cn("max-w-[85%] rounded-[3px] p-3", me ? "ml-auto bg-accent" : "bg-card border border-border")}>
      <p className="mb-1 text-xs font-semibold text-muted-foreground">{me ? AGENT : "SupportPilot Agent"}</p>
      {children}
    </div>
  );
  return (
    <main className="mx-auto max-w-3xl space-y-3 p-4" aria-label="Rovo chat">
      <h1 className="flex items-center gap-2 text-lg font-semibold"><MessageSquare className="h-5 w-5" aria-hidden />Rovo: SupportPilot Agent</h1>
      <Bubble me>Analyse IT-21</Bubble>
      <Bubble>
        <p><strong>Intent:</strong> VPN connectivity – frequent disconnects</p>
        <p><strong>Urgency:</strong> high</p>
        <p><strong>Summary:</strong> Customer's VPN drops every few minutes on home Wi-Fi and they need it working for a 2pm presentation.</p>
        <p className="mt-2"><strong>Draft:</strong></p>
        <p className="whitespace-pre-wrap">{ROVO_DRAFT}</p>
      </Bubble>
      <Bubble me>Post it as an internal note</Bubble>
      <Bubble>
        <p><strong>Audience:</strong> Internal note (agents only)</p>
        <p><strong>Exact text:</strong></p>
        <p className="whitespace-pre-wrap">{ROVO_DRAFT}</p>
        <p className="mt-2">Do you want me to post this exact text to IT-21?</p>
        {!done && <AkButton kind="primary" className="mt-2" onClick={() => setDone(true)}>Confirm</AkButton>}
      </Bubble>
      <div role="status" aria-live="polite">{done && <Bubble>Posted to IT-21 as an internal note. Approved in Rovo by Sam Agent.</Bubble>}</div>
    </main>
  );
}
