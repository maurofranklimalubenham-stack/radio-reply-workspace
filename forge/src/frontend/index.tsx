import React, { useEffect, useRef, useState } from "react";
import ForgeReconciler, {
  Box,
  Button,
  ButtonGroup,
  Em,
  Heading,
  Inline,
  Link,
  Lozenge,
  SectionMessage,
  Spinner,
  Stack,
  Strong,
  Text,
  TextArea,
} from "@forge/react";
import { invoke } from "@forge/bridge";
import { parseMcpApprovalResponse } from "../mcp-approval-view";
import type { McpApprovalView } from "../mcp-approval";
import { publicationError } from "../publication-error";
import { backToReviewedDraft, canReuseReviewedDraft, createLatestGate } from "../panel-phase";
import type { PostedPhase } from "../panel-phase";
import type { PublicationError } from "../publication-error";

type Priority = "low" | "medium" | "high" | "urgent";
type Sentiment = "positive" | "neutral" | "negative";
type SourceType = "kb" | "past" | "sample";
type Visibility = "internal" | "public";

interface Citation {
  articleId: string;
  title: string;
  relevance: number;
  type?: SourceType;
  url?: string;
}

interface Analysis {
  issueKey: string;
  mode: "llm" | "fallback";
  intent: string;
  urgency: Priority;
  sentiment: Sentiment;
  summary: string;
  reasoning: string;
  draft: string;
  citations: Citation[];
  flags?: string[];
  grounding?: "real" | "sample";
  noUserContext?: boolean;
  category?: string;
}

interface TriageChange {
  priority: string;
  priorityId: string;
  previousPriority: string | null;
  previousPriorityId: string | null;
  suggestedPriorityId: string | null;
  suggestedPriority?: string | null;
  label: string;
  labelAdded: boolean;
  priorityKept: boolean;
  actualPriority: string | null;
  priorityChangedByOther?: string;
}

type Phase =
  | { name: "loading" }
  | { name: "no-agent"; issueKey: string }
  | { name: "ready"; result: Analysis; postError?: PublicationError }
  | { name: "posting"; result: Analysis; visibility: Visibility }
  | PostedPhase<Analysis>
  | { name: "error"; message: string };

type Triage =
  | { status: "idle"; error?: string }
  | { status: "working" }
  | { status: "applied"; change: TriageChange; error?: string }
  | { status: "undone"; change: TriageChange };

const URGENCY: Record<Priority, "success" | "default" | "moved" | "removed"> = {
  low: "success",
  medium: "default",
  high: "moved",
  urgent: "removed",
};
const SENTIMENT: Record<Sentiment, "success" | "default" | "removed"> = {
  positive: "success",
  neutral: "default",
  negative: "removed",
};
const SOURCE_LABEL: Record<SourceType, string> = {
  kb: "Knowledge base",
  past: "Past request",
  sample: "Sample",
};
const WHERE: Record<Visibility, string> = {
  internal: "an internal note (agents only)",
  public: "a reply to the customer",
};

const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

const App = () => {
  const [phase, setPhase] = useState<Phase>({ name: "loading" });
  const [draft, setDraft] = useState("");
  const [triage, setTriage] = useState<Triage>({ status: "idle" });
  const [mcpApproval, setMcpApproval] = useState<McpApprovalView | null>(null);
  const [approvalBusy, setApprovalBusy] = useState(false);
  const [approvalError, setApprovalError] = useState("");

  const analyses = useRef(createLatestGate()).current;

  const load = async () => {
    const ticket = analyses.start();
    setPhase({ name: "loading" });
    setTriage({ status: "idle" });
    try {
      const result = (await invoke("analyse")) as
        Analysis | { access: "no-agent"; issueKey: string };
      // A newer analysis has started since: its result, not this one, is shown.
      if (!analyses.isLatest(ticket)) return;
      // Decided on the server from Jira permissions; the panel never decides access.
      if ("access" in result && result.access === "no-agent") {
        setPhase({ name: "no-agent", issueKey: result.issueKey });
        return;
      }
      const analysis = result as Analysis;
      setDraft(analysis.draft);
      setPhase({ name: "ready", result: analysis });
    } catch (e) {
      if (!analyses.isLatest(ticket)) return;
      setPhase({ name: "error", message: message(e) });
    }
  };

  const refreshMcpApproval = async () => {
    try {
      const result = parseMcpApprovalResponse(await invoke("getMcpApproval"));
      // No approval, or this agent may not review it: show no card at all.
      setMcpApproval(result.status === "none" || result.status === "unavailable" ? null : result);
      setApprovalError("");
    } catch (e) {
      setApprovalError(message(e));
    }
  };

  const decideMcpApproval = async (decision: "approved" | "rejected") => {
    if (!mcpApproval?.id) return;
    setApprovalBusy(true);
    setApprovalError("");
    try {
      await invoke("decideMcpApproval", { approvalId: mcpApproval.id, decision });
      await refreshMcpApproval();
    } catch (e) {
      setApprovalError(message(e));
    } finally {
      setApprovalBusy(false);
    }
  };

  useEffect(() => {
    load();
    refreshMcpApproval();
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") refreshMcpApproval();
    };
    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, []);

  const post = async (visibility: Visibility) => {
    if (phase.name !== "ready") return;
    const { result } = phase;
    setPhase({ name: "posting", result, visibility });
    try {
      const res = (await invoke("postReply", { body: draft, visibility })) as {
        alreadyPosted?: boolean;
      };
      setPhase({
        name: "posted",
        result,
        issueKey: result.issueKey,
        alreadyPosted: !!res?.alreadyPosted,
        visibility,
      });
    } catch (e) {
      setPhase({ name: "ready", result, postError: publicationError(e) });
    }
  };

  const apply = async (result: Analysis) => {
    setTriage({ status: "working" });
    try {
      const change = (await invoke("applyTriage", {
        urgency: result.urgency,
        category: result.category ?? "other",
      })) as TriageChange;
      setTriage({ status: "applied", change });
    } catch (e) {
      setTriage({ status: "idle", error: message(e) });
    }
  };

  const undo = async (change: TriageChange) => {
    setTriage({ status: "working" });
    try {
      const res = (await invoke("undoTriage", change)) as { ok: boolean; change: TriageChange };
      setTriage({ status: "undone", change: res.change });
    } catch (e) {
      setTriage({ status: "applied", change, error: message(e) });
    }
  };

  const mcpApprovalCard = mcpApproval && (
    <SectionMessage
      title={
        mcpApproval.status === "pending"
          ? "MCP reply needs your review"
          : mcpApproval.status === "approved"
            ? "MCP reply approved"
            : mcpApproval.status === "rejected"
              ? "MCP reply rejected"
              : mcpApproval.status === "published"
                ? "MCP reply published"
                : mcpApproval.status === "expired"
                  ? "MCP approval expired"
                  : mcpApproval.status === "uncertain"
                    ? "Check the request before retrying"
                    : "MCP reply is being processed"
      }
      appearance={mcpApproval.status === "pending" ? "warning" : "information"}
    >
      {mcpApproval.body && (
        <Stack space="space.050">
          <Text>
            <Strong>Audience:</Strong>{" "}
            {mcpApproval.visibility === "internal"
              ? "agents only (internal note)"
              : "customer (public reply)"}
          </Text>
          <Text>
            <Strong>Exact proposed text:</Strong>
          </Text>
          <Text>{mcpApproval.body}</Text>
        </Stack>
      )}
      {mcpApproval.status === "pending" ? (
        <Stack space="space.100">
          <Text>
            Nothing has been posted. Approve only if this exact text and audience are right; then
            return to the MCP client to publish.
          </Text>
          <ButtonGroup label="MCP reply approval">
            <Button
              appearance="primary"
              onClick={() => decideMcpApproval("approved")}
              isDisabled={approvalBusy}
            >
              Approve exact text
            </Button>
            <Button onClick={() => decideMcpApproval("rejected")} isDisabled={approvalBusy}>
              Reject
            </Button>
          </ButtonGroup>
        </Stack>
      ) : mcpApproval.status === "approved" ? (
        <Text>
          The reply is not posted yet. Return to the same MCP client and account to publish this
          approval before it expires.
        </Text>
      ) : mcpApproval.status === "rejected" ? (
        <Text>Nothing was posted. Ask the MCP client for a new draft if needed.</Text>
      ) : mcpApproval.status === "published" ? (
        <Text>This approval has already been handled; it cannot post a second time.</Text>
      ) : mcpApproval.status === "expired" ? (
        <Text>
          Nothing was posted from this expired approval. Request a fresh approval in the MCP client.
        </Text>
      ) : mcpApproval.status === "uncertain" ? (
        <Text>
          The publish result is uncertain. Check the request comments before taking another action;
          this approval cannot be retried.
        </Text>
      ) : (
        <Text>Check the request comments before trying again.</Text>
      )}
      {approvalError && <Text>{approvalError}</Text>}
      <Button appearance="subtle" onClick={refreshMcpApproval} isDisabled={approvalBusy}>
        Refresh approval status
      </Button>
    </SectionMessage>
  );

  if (phase.name === "loading") {
    return (
      <Stack space="space.200">
        {mcpApprovalCard}
        <Inline space="space.100" alignBlock="center">
          <Spinner size="small" label="Analysing" />
          <Text>Analysing this request…</Text>
        </Inline>
      </Stack>
    );
  }

  if (phase.name === "no-agent") {
    return (
      <SectionMessage
        title="SupportPilot is for Jira Service Management agents"
        appearance="information"
      >
        <Text>
          You are signed in with your Atlassian account, but it does not have Jira Service
          Management agent access with comment permission on {phase.issueKey}. SupportPilot has no
          accounts of its own, so it shows no analysis or draft here.
        </Text>
        <Text>
          Agent access is given by your site admin (product access to Jira Service Management) and a
          project admin of this service space (its team of agents). If you are the customer, use the
          help centre to follow your request.
        </Text>
        <Button onClick={load}>Check again</Button>
      </SectionMessage>
    );
  }

  if (phase.name === "error") {
    return (
      <Stack space="space.200">
        {mcpApprovalCard}
        <SectionMessage title="SupportPilot could not finish" appearance="error">
          <Text>{phase.message}</Text>
          <Button onClick={load}>Try again</Button>
        </SectionMessage>
      </Stack>
    );
  }

  if (phase.name === "posted") {
    return (
      <Stack space="space.200">
        {mcpApprovalCard}
        <SectionMessage
          title={phase.visibility === "internal" ? "Internal note added" : "Reply sent to customer"}
          appearance="success"
        >
          <Text>
            {phase.alreadyPosted
              ? `This text was already on ${phase.issueKey} as ${WHERE[phase.visibility]}, so it was not posted again.`
              : `Your approved text was added to ${phase.issueKey} as ${WHERE[phase.visibility]}.`}
          </Text>
          <ButtonGroup>
            {canReuseReviewedDraft(phase) && (
              <Button appearance="primary" onClick={() => setPhase(backToReviewedDraft(phase))}>
                Send this text to the customer
              </Button>
            )}
            <Button onClick={load}>Analyse again</Button>
          </ButtonGroup>
          {canReuseReviewedDraft(phase) && (
            <Text>
              Opens the same draft you just reviewed, so you can approve it as the customer reply.
              Nothing is sent until you click Approve.
            </Text>
          )}
        </SectionMessage>
      </Stack>
    );
  }

  const { result } = phase;
  const posting = phase.name === "posting";
  const usesSamples =
    result.grounding === "sample" || result.citations.some((c) => c.type === "sample");
  const manualReview = result.intent === "Needs manual review";

  return (
    <Stack space="space.200">
      {mcpApprovalCard}

      <Inline space="space.100" shouldWrap>
        <Lozenge appearance="inprogress">{result.intent}</Lozenge>
        <Lozenge appearance={URGENCY[result.urgency]} isBold>
          {`Urgency: ${result.urgency}`}
        </Lozenge>
        <Lozenge
          appearance={SENTIMENT[result.sentiment]}
        >{`Sentiment: ${result.sentiment}`}</Lozenge>
      </Inline>

      {!manualReview && (
        <Stack space="space.050">
          {triage.status === "idle" && (
            <Inline space="space.100" alignBlock="center">
              <Button onClick={() => apply(result)}>Apply triage</Button>
              <Text>
                <Em>Sets the priority and adds a SupportPilot label. Only when you click.</Em>
              </Text>
            </Inline>
          )}
          {triage.status === "working" && <Spinner size="small" label="Updating the request" />}
          {triage.status === "applied" &&
            (() => {
              const c = triage.change;
              const priorityChanged = !c.priorityKept;
              // "already" only when the kept priority IS the suggestion (same ID).
              const alreadyAtSuggested = c.priorityKept && c.suggestedPriorityId === c.priorityId;
              const msg = priorityChanged
                ? `Priority set to ${c.actualPriority ?? c.priority}${
                    c.previousPriority ? ` (was ${c.previousPriority})` : ""
                  }. Label ${c.label} ${c.labelAdded ? "added" : "was already there"}.`
                : alreadyAtSuggested
                  ? `Priority already ${c.actualPriority ?? c.priority}. Label ${c.label} ${c.labelAdded ? "added" : "was already there"}.`
                  : `Priority kept at ${c.actualPriority ?? c.previousPriority} (suggested ${c.suggestedPriority ?? "lower"} — not lowered). Label ${c.label} ${c.labelAdded ? "added" : "was already there"}.`;
              const showUndo = priorityChanged || c.labelAdded;
              return (
                <Inline space="space.100" alignBlock="center" shouldWrap>
                  <Text>{msg}</Text>
                  {showUndo && (
                    <Button appearance="subtle" onClick={() => undo(c)}>
                      Undo
                    </Button>
                  )}
                </Inline>
              );
            })()}
          {triage.status === "undone" &&
            (() => {
              const c = triage.change;
              const priorityMsg = c.priorityChangedByOther
                ? `Priority was changed by someone else after triage. Left as ${c.priorityChangedByOther}.`
                : `Priority ${c.actualPriority ?? c.previousPriority ?? "restored"}.`;
              const labelMsg = c.labelAdded ? ` Label ${c.label} removed.` : "";
              return (
                <Inline space="space.100" alignBlock="center">
                  <Text>{`Triage undone: ${priorityMsg}${labelMsg}`}</Text>
                  <Button onClick={() => apply(result)}>Apply triage</Button>
                </Inline>
              );
            })()}
          {"error" in triage && triage.error && (
            <SectionMessage appearance="error">
              <Text>{triage.error}</Text>
            </SectionMessage>
          )}
        </Stack>
      )}

      {result.flags && result.flags.length > 0 && (
        <SectionMessage title="Security notice" appearance="warning">
          {result.flags.map((f, i) => (
            <Text key={i}>{f}</Text>
          ))}
        </SectionMessage>
      )}

      <Stack space="space.050">
        <Heading size="small">Summary</Heading>
        <Text>{result.summary}</Text>
      </Stack>

      <Stack space="space.050">
        <Heading size="small">Why this draft</Heading>
        <Text>{result.reasoning}</Text>
        {result.citations.map((c) => {
          const score =
            result.mode === "llm"
              ? `${Math.round(c.relevance * 100)}% relevance`
              : `${Math.round(c.relevance * 100)}% keyword overlap`;
          const kind = SOURCE_LABEL[c.type ?? "sample"];
          return (
            <Text key={c.articleId}>
              {`• ${kind}: `}
              {c.url ? (
                <Link href={c.url} openNewTab>
                  {c.title}
                </Link>
              ) : (
                c.title
              )}
              {` (${score})`}
            </Text>
          );
        })}
        {usesSamples && !result.noUserContext ? (
          <Text>
            <Em>
              No matching article or past request was found on this site, so these sources come from
              a built-in sample knowledge base. Check details such as refund windows against your
              own policies before approving.
            </Em>
          </Text>
        ) : result.noUserContext ? (
          <Text>
            <Em>
              Site sources unavailable in this context; sample articles used. Check details against
              your own policies before approving.
            </Em>
          </Text>
        ) : (
          <Text>
            <Em>Sources come from this site's knowledge base and resolved requests.</Em>
          </Text>
        )}
      </Stack>

      <Stack space="space.050">
        <Heading size="small">Draft reply</Heading>
        <TextArea
          id="supportpilot-draft"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          resize="vertical"
          minimumRows={8}
          isDisabled={posting}
        />
        <Text>
          <Em>
            Review and edit the draft. Nothing is posted until you choose: an internal note only
            agents see, or a reply to the customer.
          </Em>
        </Text>
      </Stack>

      {phase.name === "ready" && phase.postError && (
        <SectionMessage
          title={
            phase.postError.outcome === "unknown"
              ? "The publish result is uncertain"
              : "The reply was not posted"
          }
          appearance={phase.postError.outcome === "unknown" ? "warning" : "error"}
        >
          <Text>{phase.postError.message}</Text>
          <Text>
            {phase.postError.outcome === "unknown"
              ? "Check the request comments before trying again. Do not post again until you have confirmed whether the reply was saved."
              : "Nothing was posted. Your draft is kept; correct the problem and try again."}
          </Text>
        </SectionMessage>
      )}

      <ButtonGroup label="Reply actions">
        <Button
          appearance="primary"
          onClick={() => post("public")}
          isDisabled={posting || !draft.trim()}
        >
          {posting && phase.visibility === "public" ? "Sending…" : "Approve and reply to customer"}
        </Button>
        <Button onClick={() => post("internal")} isDisabled={posting || !draft.trim()}>
          {posting && phase.visibility === "internal" ? "Posting…" : "Post as internal note"}
        </Button>
        <Button appearance="subtle" onClick={load} isDisabled={posting}>
          Re-analyse
        </Button>
      </ButtonGroup>

      <Box>
        <Text>
          <Strong>Analysis mode:</Strong>{" "}
          {result.mode === "llm"
            ? "Analysed by Atlassian-hosted AI (Claude Haiku). No data leaves Atlassian cloud."
            : result.flags && result.flags.length > 0
              ? "Held for manual review: the AI service refused or could not process this request."
              : "AI unavailable: rules-based fallback. No external service called."}
        </Text>
      </Box>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
