import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { BookOpen, Copy, RefreshCw, Sparkles, ThumbsUp, ThumbsDown, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import type { Conversation, CopilotResult } from "@/domain/types";
import { demoAIService } from "@/services/ai";
import { useWorkspace } from "@/store/workspace";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PriorityBadge } from "@/components/app/badges";
import { cn } from "@/lib/utils";

const ai = demoAIService;

export function CopilotPanel({ conversation, onInsert }: { conversation: Conversation; onInsert: (draft: string) => void }) {
  const { articles, settings } = useWorkspace();
  const [result, setResult] = useState<CopilotResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);

  const run = async (variant: number) => {
    setLoading(true);
    setError(null);
    setFeedback(null);
    try {
      setResult(await ai.analyze({ conversation, articles, settings, variant }));
    } catch {
      setError("Copilot couldn't analyse this conversation.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setResult(null);
    void run(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversation.id]);

  return (
    <aside aria-label="AI Copilot" className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-primary" />
          <h2 className="text-sm font-semibold">Copilot</h2>
        </div>
        <span className="rounded border border-warning/50 bg-warning/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-warning-foreground" title="Outputs are sample logic, no AI model was called">
          Demo output
        </span>
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto p-4 text-sm">
        {loading && (
          <div className="space-y-3" aria-busy="true" aria-label="Analysing conversation">
            <Skeleton className="h-4 w-1/3" /><Skeleton className="h-16 w-full" /><Skeleton className="h-4 w-1/2" /><Skeleton className="h-28 w-full" />
          </div>
        )}
        {error && !loading && (
          <div className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-destructive">
            <div className="flex items-center gap-2 font-medium"><AlertTriangle className="size-4" />{error}</div>
            <Button size="sm" variant="outline" className="mt-2" onClick={() => run(0)}>Try again</Button>
          </div>
        )}
        {result && !loading && (
          <>
            <section>
              <h3 className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Summary</h3>
              <p className="leading-relaxed">{result.summary}</p>
            </section>
            <section className="grid grid-cols-3 gap-2">
              <Signal label="Intent" value={result.intent.split(" — ")[0] ?? result.intent} />
              <Signal label="Urgency" value={<PriorityBadge priority={result.urgency} />} />
              <Signal label="Sentiment" value={<span className={cn("capitalize", result.sentiment === "negative" && "text-destructive", result.sentiment === "positive" && "text-success")}>{result.sentiment}</span>} />
            </section>
            <section>
              <h3 className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Why this reply</h3>
              <p className="leading-relaxed text-muted-foreground">{result.reasoning}</p>
            </section>
            <section>
              <h3 className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Suggested reply</h3>
              <div className="whitespace-pre-wrap rounded-md border bg-muted/40 p-3 leading-relaxed">{result.draft}</div>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button size="sm" onClick={() => { onInsert(result.draft); toast.success("Draft inserted — review before sending."); }}>
                  <Copy /> Insert draft
                </Button>
                <Button size="sm" variant="outline" onClick={() => run(result.variant + 1)}><RefreshCw /> Regenerate</Button>
                <div className="ml-auto flex gap-1">
                  <Button size="icon" variant={feedback === "up" ? "secondary" : "ghost"} className="size-8" aria-label="Mark as helpful" aria-pressed={feedback === "up"} onClick={() => { setFeedback("up"); toast("Thanks — marked as helpful."); }}><ThumbsUp /></Button>
                  <Button size="icon" variant={feedback === "down" ? "secondary" : "ghost"} className="size-8" aria-label="Mark as not helpful" aria-pressed={feedback === "down"} onClick={() => { setFeedback("down"); toast("Feedback noted."); }}><ThumbsDown /></Button>
                </div>
              </div>
            </section>
            <section>
              <h3 className="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">Sources</h3>
              {result.citations.length === 0 ? (
                <p className="text-muted-foreground">{settings.aiCiteSources ? "No matching knowledge-base articles." : "Source citations are turned off in Settings."}</p>
              ) : (
                <ul className="space-y-1.5">
                  {result.citations.map((c) => (
                    <li key={c.articleId}>
                      <Link to="/knowledge" search={{ article: c.articleId }} className="flex items-center gap-2 rounded-md border px-2.5 py-2 hover:border-ring/60">
                        <BookOpen className="size-3.5 shrink-0 text-primary" />
                        <span className="min-w-0 flex-1 truncate">{c.title}</span>
                        <span className="text-xs tabular-nums text-muted-foreground">{Math.round(c.relevance * 100)}%</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </aside>
  );
}

function Signal({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-md border p-2">
      <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-0.5 truncate text-xs font-medium">{value}</div>
    </div>
  );
}
