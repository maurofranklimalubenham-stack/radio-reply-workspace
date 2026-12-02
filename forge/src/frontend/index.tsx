import React, { useEffect, useState } from "react";
import ForgeReconciler, {
  Box,
  Button,
  ButtonGroup,
  Em,
  Heading,
  Inline,
  Lozenge,
  SectionMessage,
  Spinner,
  Stack,
  Strong,
  Text,
  TextArea,
} from "@forge/react";
import { invoke } from "@forge/bridge";

type Priority = "low" | "medium" | "high" | "urgent";
type Sentiment = "positive" | "neutral" | "negative";

interface Analysis {
  issueKey: string;
  mode: "llm" | "fallback";
  intent: string;
  urgency: Priority;
  sentiment: Sentiment;
  summary: string;
  reasoning: string;
  draft: string;
  citations: { articleId: string; title: string; relevance: number }[];
  flags?: string[];
}

type Phase =
  | { name: "loading" }
  | { name: "ready"; result: Analysis; postError?: string }
  | { name: "posting"; result: Analysis }
  | { name: "posted"; issueKey: string; alreadyPosted: boolean }
  | { name: "error"; message: string };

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

const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

const App = () => {
  const [phase, setPhase] = useState<Phase>({ name: "loading" });
  const [draft, setDraft] = useState("");

  const load = async () => {
    setPhase({ name: "loading" });
    try {
      const result = (await invoke("analyse")) as Analysis;
      setDraft(result.draft);
      setPhase({ name: "ready", result });
    } catch (e) {
      setPhase({ name: "error", message: message(e) });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const approve = async () => {
    if (phase.name !== "ready") return;
    const { result } = phase;
    setPhase({ name: "posting", result });
    try {
      const res = (await invoke("postReply", { body: draft })) as { alreadyPosted?: boolean };
      setPhase({ name: "posted", issueKey: result.issueKey, alreadyPosted: !!res?.alreadyPosted });
    } catch (e) {
      // Keep the analysis and the agent's edited draft; posting again is safe
      // because the resolver skips a reply that is already on the request.
      setPhase({ name: "ready", result, postError: message(e) });
    }
  };

  if (phase.name === "loading") {
    return (
      <Inline space="space.100" alignBlock="center">
        <Spinner size="small" label="Analysing" />
        <Text>Analysing this request…</Text>
      </Inline>
    );
  }

  if (phase.name === "error") {
    return (
      <SectionMessage title="SupportPilot could not finish" appearance="error">
        <Text>{phase.message}</Text>
        <Button onClick={load}>Try again</Button>
      </SectionMessage>
    );
  }

  if (phase.name === "posted") {
    return (
      <SectionMessage title="Reply posted" appearance="success">
        <Text>
          {phase.alreadyPosted
            ? `This reply was already on ${phase.issueKey}, so it was not posted again.`
            : `Your approved reply was added to ${phase.issueKey} as a comment.`}
        </Text>
        <Button onClick={load}>Analyse again</Button>
      </SectionMessage>
    );
  }

  const { result } = phase;
  const posting = phase.name === "posting";

  return (
    <Stack space="space.200">
      <Inline space="space.100" shouldWrap>
        <Lozenge appearance="inprogress">{result.intent}</Lozenge>
        <Lozenge appearance={URGENCY[result.urgency]} isBold>
          {`Urgency: ${result.urgency}`}
        </Lozenge>
        <Lozenge
          appearance={SENTIMENT[result.sentiment]}
        >{`Sentiment: ${result.sentiment}`}</Lozenge>
      </Inline>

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
        {result.citations.map((c) => (
          <Text key={c.articleId}>
            {result.mode === "llm"
              ? `• ${c.title} (${Math.round(c.relevance * 100)}% relevance)`
              : `• ${c.title} (${Math.round(c.relevance * 100)}% keyword overlap)`}
          </Text>
        ))}
        <Text>
          <Em>
            Sources come from a built-in sample knowledge base. Check details such as refund windows
            against your own policies before approving.
          </Em>
        </Text>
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
          <Em>Review and edit the draft. Nothing is posted until you approve it.</Em>
        </Text>
      </Stack>

      {phase.name === "ready" && phase.postError && (
        <SectionMessage title="The reply was not confirmed" appearance="error">
          <Text>{phase.postError}</Text>
          <Text>
            Your draft is kept. Approving again will not post a duplicate if the reply is already on
            the request.
          </Text>
        </SectionMessage>
      )}

      <ButtonGroup label="Reply actions">
        <Button appearance="primary" onClick={approve} isDisabled={posting || !draft.trim()}>
          {posting ? "Posting…" : "Approve and post reply"}
        </Button>
        <Button onClick={load} isDisabled={posting}>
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
