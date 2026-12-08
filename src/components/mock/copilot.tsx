import { useEffect, useRef, useState } from "react";
import { AkButton, Lozenge, SectionMessage, Spinner } from "./ui";
import { MCP_PROPOSED_TEXT, type Level, type Scenario, type Sentiment, type Tone } from "@/mock/scenarios";

const urgencyTone: Record<Level, Tone> = { low: "success", medium: "default", high: "moved", urgent: "removed" };
const sentimentTone: Record<Sentiment, Tone> = { positive: "success", neutral: "default", negative: "removed" };

export type Audience = "public" | "internal";

interface Props {
  scenario: Scenario;
  priority: string;
  onApplyTriage: () => string;
  onUndoTriage: (previous: string) => void;
  onPost: (audience: Audience, text: string) => void;
}

type Phase = "loading" | "ready" | { posted: Audience };
type Triage = { state: "idle" } | { state: "applied"; was: string } | { state: "undone"; was: string };

export function CopilotPanel({ scenario, priority, onApplyTriage, onUndoTriage, onPost }: Props) {
  const [phase, setPhase] = useState<Phase>("loading");
  const [draft, setDraft] = useState(scenario.draft);
  const [posting, setPosting] = useState<Audience | null>(null);
  const [triage, setTriage] = useState<Triage>({ state: "idle" });
  const [mcp, setMcp] = useState<"pending" | "approved" | "rejected">("pending");
  const [announce, setAnnounce] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const analyse = () => {
    setPhase("loading");
    setDraft(scenario.draft);
    setAnnounce("Analysing this request…");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setPhase("ready");
      setAnnounce("Analysis ready.");
    }, 2000);
  };

  useEffect(() => {
    analyse();
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const post = (audience: Audience) => {
    setPosting(audience);
    setTimeout(() => {
      onPost(audience, draft.trim());
      setPosting(null);
      setPhase({ posted: audience });
      setAnnounce(audience === "public" ? "Reply sent to customer" : "Internal note added");
    }, 800);
  };

  const empty = draft.trim().length === 0;

  return (
    <section aria-labelledby="copilot-title" className="rounded-[3px] border border-border bg-card">
      <header className="border-b border-border px-4 py-3">
        <h2 id="copilot-title" className="font-semibold">SupportPilot Copilot</h2>
      </header>
      <p className="sr-only" role="status" aria-live="polite">{announce}</p>

      <div className="space-y-4 p-4">
        {scenario.mcp && (
          <SectionMessage
            appearance="warning"
            title={mcp === "pending" ? "MCP reply needs your review" : mcp === "approved" ? "MCP reply approved" : "MCP reply rejected"}
          >
            {mcp === "pending" && (
              <>
                <p><strong>Audience:</strong> Reply to customer</p>
                <p><strong>Exact proposed text:</strong></p>
                <blockquote className="whitespace-pre-wrap rounded-[3px] border border-border bg-card p-3">{MCP_PROPOSED_TEXT}</blockquote>
                <p>Nothing has been posted. Approve only if this exact text and audience are right; then return to the MCP client to publish.</p>
                <div className="flex flex-wrap gap-2">
                  <AkButton kind="primary" onClick={() => { setMcp("approved"); setAnnounce("MCP reply approved"); }}>Approve exact text</AkButton>
                  <AkButton onClick={() => { setMcp("rejected"); setAnnounce("MCP reply rejected"); }}>Reject</AkButton>
                </div>
              </>
            )}
            {mcp === "approved" && <p>The reply is not posted yet. Return to the same MCP client and account to publish this approval before it expires.</p>}
            {mcp === "rejected" && <p>Nothing was posted. Ask the MCP client for a new draft if needed.</p>}
          </SectionMessage>
        )}

        {phase === "loading" && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Spinner />
            <span>Analysing this request…</span>
          </div>
        )}

        {typeof phase === "object" && (
          <SectionMessage appearance="success" title={phase.posted === "public" ? "Reply sent to customer" : "Internal note added"}>
            <p>
              Your approved text was added to {scenario.requestKey}{" "}
              {phase.posted === "public" ? "as a reply to the customer." : "as an internal note (agents only)."}
            </p>
            <AkButton onClick={analyse}>Analyse again</AkButton>
          </SectionMessage>
        )}

        {phase === "ready" && (
          <>
            {scenario.securityNotice && (
              <SectionMessage appearance="warning" title="Security notice">
                <p>This request contains instructions aimed at the assistant. They were ignored and not followed.</p>
              </SectionMessage>
            )}

            <div className="flex flex-wrap gap-2">
              <Lozenge tone={scenario.intentTone}>{scenario.intent}</Lozenge>
              <Lozenge tone={urgencyTone[scenario.urgency]} bold>Urgency: {scenario.urgency}</Lozenge>
              <Lozenge tone={sentimentTone[scenario.sentiment]}>Sentiment: {scenario.sentiment}</Lozenge>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {triage.state === "applied" ? (
                <>
                  <span>Priority set to {priority} (was {triage.was}). Label {scenario.triageLabel} added.</span>
                  <AkButton kind="subtle" onClick={() => { onUndoTriage(triage.was); setTriage({ state: "undone", was: triage.was }); setAnnounce(`Triage undone: Priority ${triage.was}.`); }}>Undo</AkButton>
                </>
              ) : (
                <>
                  {triage.state === "undone" && <span>Triage undone: Priority {triage.was}.</span>}
                  <AkButton onClick={() => { const was = onApplyTriage(); setTriage({ state: "applied", was }); setAnnounce(`Priority set to ${scenario.triagePriority}.`); }}>Apply triage</AkButton>
                  <em className="text-muted-foreground">Sets the priority and adds a SupportPilot label. Only when you click.</em>
                </>
              )}
            </div>

            <div>
              <h3 className="text-xs font-semibold text-muted-foreground">Summary</h3>
              <p>{scenario.summary}</p>
            </div>

            <div className="space-y-1">
              <h3 className="text-xs font-semibold text-muted-foreground">Why this draft</h3>
              <p>{scenario.reasoning}</p>
              {scenario.sources.length > 0 && (
                <ul>
                  {scenario.sources.map((s) => (
                    <li key={s.title}>
                      • {s.label}:{" "}
                      <a
                        href="#"
                        onClick={(e) => e.preventDefault()}
                        title="In the real app this opens the source in Jira."
                        className="text-primary hover:underline"
                      >
                        {s.title}
                      </a>{" "}
                      ({s.score}% {scenario.scoreUnit})
                    </li>
                  ))}
                </ul>
              )}
              {scenario.sourceNote && <p><em className="text-muted-foreground">{scenario.sourceNote}</em></p>}
            </div>

            <div className="space-y-1">
              <label htmlFor="draft" className="block text-xs font-semibold text-muted-foreground">Draft reply</label>
              <textarea
                id="draft"
                rows={10}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="w-full rounded-[3px] border-2 border-border bg-card p-2 focus:border-[#388bff] focus:outline-hidden"
              />
              <p><em className="text-muted-foreground">Review and edit the draft. Nothing is posted until you choose: an internal note only agents see, or a reply to the customer.</em></p>
            </div>

            <div role="group" aria-label="Draft actions" className="flex flex-wrap gap-2">
              <AkButton kind="primary" disabled={empty || posting !== null} onClick={() => post("public")}>
                {posting === "public" ? "Sending…" : "Approve and reply to customer"}
              </AkButton>
              <AkButton disabled={empty || posting !== null} onClick={() => post("internal")}>
                {posting === "internal" ? "Posting…" : "Post as internal note"}
              </AkButton>
              <AkButton kind="subtle" disabled={posting !== null} onClick={analyse}>Re-analyse</AkButton>
            </div>

            <p className="border-t border-border pt-3 text-xs text-muted-foreground">
              <strong>Analysis mode:</strong> {scenario.analysisMode}
            </p>
          </>
        )}
      </div>
    </section>
  );
}
