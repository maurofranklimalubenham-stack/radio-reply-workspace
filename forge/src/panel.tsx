import ForgeUI, {
  render,
  IssuePanel,
  Fragment,
  Text,
  Button,
  Tag,
  SectionMessage,
  useProductContext,
  useState,
  useEffect,
} from "@forge/ui";
import { invoke } from "@forge/bridge";
import type { AnalysisResult } from "./ai.js";

type PanelState =
  | { phase: "idle" }
  | { phase: "loading" }
  | { phase: "ready"; result: AnalysisResult; draft: string }
  | { phase: "sending" }
  | { phase: "sent" }
  | { phase: "error"; message: string };

const SENTIMENT_COLOUR: Record<string, "blue" | "red" | "green" | "yellow"> = {
  positive: "green",
  neutral: "blue",
  negative: "red",
};

const URGENCY_COLOUR: Record<string, "blue" | "red" | "green" | "yellow"> = {
  low: "green",
  medium: "blue",
  high: "yellow",
  urgent: "red",
};

const App = () => {
  const ctx = useProductContext();
  const issueKey = ctx.platformContext.issueKey as string;
  const [state, setState] = useState<PanelState>({ phase: "idle" });

  const runAnalysis = async () => {
    setState({ phase: "loading" });
    try {
      const result = (await invoke("analyse", { issueKey })) as AnalysisResult;
      setState({ phase: "ready", result, draft: result.draft });
    } catch (e) {
      setState({ phase: "error", message: String(e) });
    }
  };

  const sendReply = async () => {
    if (state.phase !== "ready") return;
    setState({ phase: "sending" });
    try {
      await invoke("postReply", { issueKey, body: state.draft });
      setState({ phase: "sent" });
    } catch (e) {
      setState({ phase: "error", message: String(e) });
    }
  };

  if (state.phase === "idle") {
    return (
      <Fragment>
        <Text>**SupportPilot Copilot** — AI-assisted reply drafting with human approval.</Text>
        <Text>*Demo mode: analysis runs locally on Atlassian servers, no external AI call.*</Text>
        <Button text="Analyse this request" onClick={runAnalysis} />
      </Fragment>
    );
  }

  if (state.phase === "loading") {
    return <Text>Analysing request…</Text>;
  }

  if (state.phase === "error") {
    return (
      <SectionMessage title="Analysis failed" appearance="error">
        <Text>{state.message}</Text>
        <Button text="Retry" onClick={runAnalysis} />
      </SectionMessage>
    );
  }

  if (state.phase === "sent") {
    return (
      <SectionMessage title="Reply posted" appearance="confirmation">
        <Text>The approved reply has been posted as a public comment.</Text>
        <Button text="Analyse again" onClick={runAnalysis} />
      </SectionMessage>
    );
  }

  if (state.phase === "sending") {
    return <Text>Posting reply…</Text>;
  }

  // phase === "ready"
  const { result } = state;
  return (
    <Fragment>
      <SectionMessage title="SupportPilot Copilot — Demo mode" appearance="info">
        <Text>Analysis is deterministic and runs on Atlassian servers. No external AI API was called.</Text>
      </SectionMessage>

      <Text>**Summary**</Text>
      <Text>{result.summary}</Text>

      <Text>**Intent** · **Urgency** · **Sentiment**</Text>
      <Fragment>
        <Tag text={result.intent} color="blue" />
        <Tag text={result.urgency} color={URGENCY_COLOUR[result.urgency] ?? "blue"} />
        <Tag text={result.sentiment} color={SENTIMENT_COLOUR[result.sentiment] ?? "blue"} />
      </Fragment>

      <Text>**Why this draft?**</Text>
      <Text>{result.reasoning}</Text>

      {result.citations.length > 0 && (
        <Fragment>
          <Text>**Knowledge sources**</Text>
          {result.citations.map((c) => (
            <Text key={c.articleId}>• {c.title} ({Math.round(c.relevance * 100)}% match)</Text>
          ))}
        </Fragment>
      )}

      <Text>**Draft reply** *(review before sending)*</Text>
      <Text>{state.draft}</Text>

      <Button text="✓ Approve and send reply" onClick={sendReply} appearance="primary" />
      <Button text="Re-analyse" onClick={runAnalysis} />
    </Fragment>
  );
};

export const handler = render(<IssuePanel><App /></IssuePanel>);
