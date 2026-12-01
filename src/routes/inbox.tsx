import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useWorkspace } from "@/store/workspace";
import { ChannelIcon, PriorityBadge, StatusBadge } from "@/components/app/badges";
import { ConversationDetail } from "@/components/inbox/conversation-detail";
import { Input } from "@/components/ui/input";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/inbox")({
  validateSearch: (s: Record<string, unknown>): { id?: string } => (typeof s["id"] === "string" ? { id: s["id"] } : {}),
  head: () => ({ meta: [{ title: "Inbox — SupportPilot AI" }, { name: "description", content: "Customer conversations." }, { property: "og:title", content: "Inbox — SupportPilot AI" }, { property: "og:description", content: "Customer conversations." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: InboxPage,
});

function InboxPage() {
  const { id } = Route.useSearch();
  const { conversations, customers, updateConversation } = useWorkspace();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | "open" | "waiting" | "resolved">("all");
  const list = conversations.filter((c) => {
    const cust = customers.find((x) => x.id === c.customerId);
    return (status === "all" || c.status === status) && `${c.subject} ${cust?.name} ${c.labels.join(" ")}`.toLowerCase().includes(q.toLowerCase());
  });
  const selected = conversations.find((c) => c.id === id);
  return (
    <div className="flex h-[calc(100vh-3rem)]">
      <div className={cn("w-full shrink-0 flex-col border-r md:flex md:w-80", selected ? "hidden" : "flex")}>
        <div className="space-y-2 border-b p-3">
          <Input aria-label="Search conversations" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="flex gap-1">
            {(["all", "open", "waiting", "resolved"] as const).map((s) => (
              <button key={s} onClick={() => setStatus(s)} aria-pressed={status === s} className={cn("rounded px-2 py-1 text-xs capitalize", status === s ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted")}>{s}</button>
            ))}
          </div>
        </div>
        <ul className="flex-1 divide-y overflow-y-auto">
          {list.length === 0 && <li className="p-6 text-center text-sm text-muted-foreground">No conversations match.</li>}
          {list.map((c) => {
            const cust = customers.find((x) => x.id === c.customerId);
            return (
              <li key={c.id}>
                <Link to="/inbox" search={{ id: c.id }} onClick={() => updateConversation(c.id, { unread: false })} className={cn("block px-3 py-2.5 hover:bg-muted/50", c.id === id && "bg-accent")}>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <ChannelIcon channel={c.channel} />
                    {c.unread && <span className="size-1.5 rounded-full bg-primary" aria-label="Unread" />}
                    <span className={cn("truncate", c.unread && "font-semibold text-foreground")}>{cust?.name}</span>
                    <span className="ml-auto">{timeAgo(c.updatedAt)}</span>
                  </div>
                  <div className="mt-0.5 truncate text-sm font-medium">{c.subject}</div>
                  <div className="mt-1 flex items-center gap-2"><StatusBadge status={c.status} /><PriorityBadge priority={c.priority} /></div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <div className={cn("min-w-0 flex-1", !selected && "hidden md:block")}>
        {selected ? <ConversationDetail conversation={selected} /> : <div className="grid h-full place-items-center text-sm text-muted-foreground">Select a conversation</div>}
      </div>
    </div>
  );
}
