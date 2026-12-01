import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Send, StickyNote, TicketPlus, Sparkles } from "lucide-react";
import { toast } from "sonner";
import type { Conversation, ConversationStatus, Priority } from "@/domain/types";
import { useWorkspace } from "@/store/workspace";
import { agents, CURRENT_AGENT_ID } from "@/data/seed";
import { notConnectedAtlassianService } from "@/services/atlassian";
import { timeAgo, shortId } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ChannelIcon, HealthBar, Label } from "@/components/app/badges";
import { CopilotPanel } from "./copilot-panel";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export function ConversationDetail({ conversation: c }: { conversation: Conversation }) {
  const { customers, updateConversation, settings } = useWorkspace();
  const customer = customers.find((x) => x.id === c.customerId);
  const [mode, setMode] = useState<"reply" | "note">("reply");
  const [text, setText] = useState("");
  const [aiDrafted, setAiDrafted] = useState(false);
  const [confirmSend, setConfirmSend] = useState(false);
  const [confirmEscalate, setConfirmEscalate] = useState(false);
  const me = agents.find((a) => a.id === CURRENT_AGENT_ID)!;

  const insertDraft = (d: string) => { setMode("reply"); setText(d); setAiDrafted(true); };

  const doSend = () => {
    const body = text.trim();
    if (!body) return;
    const at = new Date().toISOString();
    if (mode === "note") {
      updateConversation(c.id, (cur) => ({ notes: [...cur.notes, { id: shortId("n"), authorName: me.name, body, at }] }));
      toast.success("Internal note added");
    } else {
      updateConversation(c.id, (cur) => ({
        messages: [...cur.messages, { id: shortId("m"), author: "agent", authorName: me.name, body, at }],
        status: cur.status === "open" ? "waiting" : cur.status, updatedAt: at,
      }));
      toast.success("Reply sent (demo — no email delivered)");
    }
    setText(""); setAiDrafted(false);
  };

  const onSubmit = () => {
    if (!text.trim()) return;
    if (mode === "reply" && aiDrafted && settings.aiRequireApproval) setConfirmSend(true);
    else doSend();
  };

  const escalate = async () => {
    const res = await notConnectedAtlassianService.escalateToJira({ conversationId: c.id, summary: c.subject, priority: c.priority });
    if (res.ok) toast.success(`Created ${res.issueKey}`);
    else toast.error(res.reason, { action: { label: "Set up", onClick: () => { window.location.href = "/settings?tab=integrations"; } } });
  };

  const timeline = [
    ...c.messages.map((m) => ({ kind: "msg" as const, ...m })),
    ...c.notes.map((n) => ({ kind: "note" as const, ...n })),
  ].sort((a, b) => a.at.localeCompare(b.at));

  const copilot = <CopilotPanel conversation={c} onInsert={insertDraft} />;

  return (
    <div className="flex h-full min-w-0">
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="space-y-2 border-b px-4 py-3">
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="icon" className="size-8 md:hidden" aria-label="Back to list">
              <Link to="/inbox" search={{}}><ArrowLeft /></Link>
            </Button>
            <ChannelIcon channel={c.channel} />
            <h2 className="min-w-0 flex-1 truncate font-semibold">{c.subject}</h2>
            <span className="text-xs text-muted-foreground">#{c.id.slice(1)}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select value={c.status} onValueChange={(v) => { updateConversation(c.id, { status: v as ConversationStatus }); toast(`Status set to ${v}`); }}>
              <SelectTrigger className="h-8 w-[118px]" aria-label="Status"><SelectValue /></SelectTrigger>
              <SelectContent>{(["open", "waiting", "resolved"] as const).map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={c.priority} onValueChange={(v) => updateConversation(c.id, { priority: v as Priority })}>
              <SelectTrigger className="h-8 w-[110px]" aria-label="Priority"><SelectValue /></SelectTrigger>
              <SelectContent>{(["low", "medium", "high", "urgent"] as const).map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={c.assigneeId ?? "none"} onValueChange={(v) => { updateConversation(c.id, { assigneeId: v === "none" ? null : v }); toast(v === "none" ? "Unassigned" : `Assigned to ${agents.find((a) => a.id === v)?.name}`); }}>
              <SelectTrigger className="h-8 w-[150px]" aria-label="Assignee"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Unassigned</SelectItem>
                {agents.map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button size="sm" variant="outline" className="h-8" onClick={() => setConfirmEscalate(true)}><TicketPlus /> Escalate to Jira</Button>
            <Sheet>
              <SheetTrigger asChild>
                <Button size="sm" variant="outline" className="h-8 xl:hidden"><Sparkles /> Copilot</Button>
              </SheetTrigger>
              <SheetContent className="w-full p-0 sm:max-w-md">
                <SheetTitle className="sr-only">AI Copilot</SheetTitle>
                {copilot}
              </SheetContent>
            </Sheet>
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto bg-muted/30 p-4" aria-live="polite">
          {customer && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md border bg-card px-3 py-2 text-xs text-muted-foreground">
              <Link to="/customers" search={{ id: customer.id }} className="font-medium text-foreground hover:text-primary">{customer.name}</Link>
              <span>{customer.company}</span><span>{customer.plan} plan</span><span>{customer.email}</span>
              <HealthBar value={customer.health} />
              <div className="flex gap-1">{c.labels.map((l) => <Label key={l}>{l}</Label>)}</div>
            </div>
          )}
          {timeline.map((m) =>
            m.kind === "note" ? (
              <div key={m.id} className="mx-auto max-w-2xl rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-sm">
                <div className="mb-0.5 flex items-center gap-1.5 text-xs font-medium text-warning-foreground"><StickyNote className="size-3" /> Internal note · {m.authorName} · {timeAgo(m.at)}</div>
                <p className="whitespace-pre-wrap">{m.body}</p>
              </div>
            ) : (
              <div key={m.id} className={cn("flex", m.author === "agent" && "justify-end")}>
                <div className={cn("max-w-[85%] rounded-lg border px-3 py-2 text-sm md:max-w-[70%]", m.author === "agent" ? "border-primary/20 bg-accent" : "bg-card")}>
                  <div className="mb-0.5 text-xs text-muted-foreground"><span className="font-medium text-foreground">{m.authorName}</span> · {timeAgo(m.at)}</div>
                  <p className="whitespace-pre-wrap leading-relaxed">{m.body}</p>
                </div>
              </div>
            ),
          )}
        </div>

        <div className="border-t bg-card p-3">
          <Tabs value={mode} onValueChange={(v) => setMode(v as "reply" | "note")}>
            <TabsList className="h-8">
              <TabsTrigger value="reply" className="text-xs">Reply</TabsTrigger>
              <TabsTrigger value="note" className="text-xs">Internal note</TabsTrigger>
            </TabsList>
          </Tabs>
          <Textarea
            aria-label={mode === "reply" ? "Reply to customer" : "Internal note"}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); onSubmit(); } }}
            placeholder={mode === "reply" ? `Reply to ${customer?.name ?? "customer"}…` : "Visible to your team only…"}
            className={cn("mt-2 min-h-24 resize-y", mode === "note" && "bg-warning/5")}
          />
          <div className="mt-2 flex items-center gap-2">
            {aiDrafted && mode === "reply" && <span className="inline-flex items-center gap-1 text-xs text-primary"><Sparkles className="size-3" /> Copilot draft · review before sending</span>}
            <span className="ml-auto hidden text-xs text-muted-foreground sm:inline">Ctrl/⌘ + Enter</span>
            <Button size="sm" onClick={onSubmit} disabled={!text.trim()}>
              {mode === "reply" ? <><Send /> Send reply</> : <><StickyNote /> Add note</>}
            </Button>
          </div>
        </div>
      </div>
      <div className="hidden w-[340px] shrink-0 border-l bg-card xl:block">{copilot}</div>

      <AlertDialog open={confirmSend} onOpenChange={setConfirmSend}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Approve AI-assisted reply?</AlertDialogTitle>
            <AlertDialogDescription>This reply started as a Copilot draft. Confirm you've reviewed it for accuracy and tone before it goes to {customer?.name}.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <AlertDialogAction onClick={doSend}>Approve & send</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={confirmEscalate} onOpenChange={setConfirmEscalate}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Escalate to Jira Service Management?</AlertDialogTitle>
            <AlertDialogDescription>This would create a JSM request for “{c.subject}” with {c.priority} priority. Jira Service Management is not connected yet, so no request will be created until setup is complete.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={escalate}>Escalate</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
