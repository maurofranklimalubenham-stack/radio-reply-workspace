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
} from "@forge/ui";
import api, { route } from "@forge/api";
import { analyse } from "./ai";
import type { AnalysisResult } from "./ai";

type Phase =
  | { name: "idle" }
  | { name: "ready"; result: AnalysisResult }
  | { name: "sent" }
  | { name: "error"; message: string };

const SENTIMENT_COLOUR = { positive: "green", neutral: "blue", negative: "red" } as const;
const URGENCY_COLOUR = { low: "green", medium: "blue", high: "yellow", urgent: "red" } as const;

async function loadAnalysis(issueKey: string): Promise<AnalysisResult> {
  const res = await api.asApp().requestJira(
    route`/rest/api/3/issue/${issueKey}?fields=summary,description,comment,reporter`,
  );
  if (!res.ok) throw new Error(`Jira API ${res.status}`);
  const issue = await res.json() as {
    fields: {
      summary: string;
      description: { content: { content: { text?: string }[] }[] } | null;
      reporter: { displayName: string };
      comment: { comments: { body: { content: { content: { text?: string }[] }[] }; author: { displayName: string } }[] };
    };
  };
  const extractText = (adf: { content: { content: { text?: string }[] }[] } | null) =>
    adf?.content.flatMap((b) => b.content).map((n) => n.text ?? "").join(" ").trim() ?? "";
  const subject = issue.fields.summary;
  const description = extractText(issue.fields.description);
  const reporterName = issue.fields.reporter.displayName;
  const customerComments = issue.fields.comment.comments
    .filter((c) => c.author.displayName === reporterName)
    .map((c) => extractText(c.body))
    .join(" ");
  return analyse(subject, `${description} ${customerComments}`.trim(), reporterName);
}

async function postComment(issueKey: string, body: string): Promise<void> {
  const res = await api.asApp().requestJira(
    route`/rest/api/3/issue/${issueKey}/comment`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        body: {
          type: "doc",
          version: 1,
          content: [{ type: "paragraph", content: [{ type: "text", text: body }] }],
        },
      }),
    },
  );
  if (!res.ok) throw new Error(`Failed to post comment: ${res.status}`);
}

const App = () => {
  const ctx = useProductContext();
  const issueKey = (ctx.platformContext as { issueKey?: string }).issueKey ?? "";
  const [phase, setPhase] = useState<Phase>({ name: "idle" });

  const handleAnalyse = async () => {
    try {
      const result = await loadAnalysis(issueKey);
      setPhase({ name: "ready", result });
    } catch (e) {
      setPhase({ name: "error", message: String(e) });
    }
  };

  const handleSend = async () => {
    if (phase.name !== "ready") return;
    try {
      await postComment(issueKey, phase.result.draft);
      setPhase({ name: "sent" });
    } catch (e) {
      setPhase({ name: "error", message: String(e) });
    }
  };

  if (phase.name === "idle") {
    return (
      <Fragment>
        <Text>**SupportPilot Copilot** — AI-assisted reply drafting with human approval.</Text>
        <Text>*Demo mode: analysis runs on Atlassian servers, no external AI call.*</Text>
        <Button text="Analyse this request" onClick={handleAnalyse} />
      </Fragment>
    );
  }

  if (phase.name === "sent") {
    return (
      <SectionMessage title="Reply posted" appearance="confirmation">
        <Text>The approved reply has been posted as a public comment.</Text>
        <Button text="Analyse again" onClick={handleAnalyse} />
      </SectionMessage>
    );
  }

  if (phase.name === "error") {
    return (
      <SectionMessage title="Error" appearance="error">
        <Text>{phase.message}</Text>
        <Button text="Retry" onClick={handleAnalyse} />
      </SectionMessage>
    );
  }

  const { result } = phase as { name: "ready"; result: AnalysisResult };
  return (
    <Fragment>
      <SectionMessage title="SupportPilot Copilot — Demo mode" appearance="info">
        <Text>Deterministic analysis. No external AI API was called.</Text>
      </SectionMessage>
      <Text>**Summary**</Text>
      <Text>{result.summary}</Text>
      <Text>**Intent · Urgency · Sentiment**</Text>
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
      <Text>{result.draft}</Text>
      <Button text="Approve and send reply" onClick={handleSend} appearance="primary" />
      <Button text="Re-analyse" onClick={handleAnalyse} />
    </Fragment>
  );
};

export const handler = render(<IssuePanel><App /></IssuePanel>);
