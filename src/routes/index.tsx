import { createFileRoute, Link } from "@tanstack/react-router";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Clock, Inbox, Smile, CheckCircle2, Hourglass, Sparkles } from "lucide-react";
import { useWorkspace } from "@/store/workspace";
import { PageHeader, PriorityBadge, StatusBadge, ChannelIcon } from "@/components/app/badges";
import { Panel, Stat } from "@/components/app/stat";
import { volumeSeries, agents, DEMO_NOW } from "@/data/seed";
import { timeAgo } from "@/lib/format";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — SupportPilot AI" },
      { name: "description", content: "Overview of open conversations, response times and customer satisfaction." },
      { property: "og:title", content: "Dashboard — SupportPilot AI" },
      { property: "og:description", content: "Overview of open conversations, response times and customer satisfaction." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { conversations, customers } = useWorkspace();
  const open = conversations.filter((c) => c.status === "open");
  const waiting = conversations.filter((c) => c.status === "waiting");
  const today = DEMO_NOW.slice(0, 10);
  const resolvedToday = conversations.filter((c) => c.status === "resolved" && c.updatedAt.slice(0, 10) >= today).length + 18;
  const queue = [...open].sort((a, b) => ["urgent", "high", "medium", "low"].indexOf(a.priority) - ["urgent", "high", "medium", "low"].indexOf(b.priority));

  return (
    <div>
      <PageHeader
        title="Good morning, Mauro"
        description="Resolve faster. Respond smarter. Here's your support desk today."
        actions={<Button asChild size="sm"><Link to="/inbox">Open inbox</Link></Button>}
      />
      <div className="space-y-4 p-4 md:p-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          <Stat label="Open" value={open.length} icon={<Inbox className="size-4" />} hint={`${open.filter((c) => c.unread).length} unread`} />
          <Stat label="Waiting on customer" value={waiting.length} icon={<Hourglass className="size-4" />} hint="Auto-follow-up in 48h" />
          <Stat label="Resolved today" value={resolvedToday} icon={<CheckCircle2 className="size-4" />} hint="+12% vs. last Tue" />
          <Stat label="Avg. first response" value="14m" icon={<Clock className="size-4" />} hint="Target 30m" />
          <Stat label="CSAT" value="94%" icon={<Smile className="size-4" />} hint="Last 7 days · 212 ratings" />
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <Panel title="Conversation volume · 14 days" className="lg:col-span-2" action={<Link to="/analytics" className="text-xs text-primary hover:underline">Analytics</Link>}>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={volumeSeries} margin={{ left: -20, right: 8, top: 4 }}>
                  <CartesianGrid stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 6, border: "1px solid var(--border)" }} />
                  <Area dataKey="created" name="Created" stroke="var(--chart-1)" fill="var(--chart-1)" fillOpacity={0.12} strokeWidth={2} />
                  <Area dataKey="resolved" name="Resolved" stroke="var(--chart-2)" fill="var(--chart-2)" fillOpacity={0.08} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Panel>
          <Panel title="Team activity">
            <ul className="space-y-3 text-sm">
              {agents.map((a, i) => {
                const n = conversations.filter((c) => c.assigneeId === a.id && c.status !== "resolved").length;
                return (
                  <li key={a.id} className="flex items-center gap-3">
                    <span className="grid size-7 place-items-center rounded-full bg-secondary text-[11px] font-semibold">{a.initials}</span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{a.name}</div>
                      <div className="text-xs text-muted-foreground">{n} active · {[11, 9, 7, 6][i]} resolved today</div>
                    </div>
                    <span className="size-2 rounded-full bg-success" aria-label="Online" />
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>
        <Panel title="Priority queue" action={<Link to="/inbox" className="text-xs text-primary hover:underline">View all</Link>}>
          {queue.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Inbox zero. Nice work.</p>
          ) : (
            <ul className="-my-2 divide-y">
              {queue.slice(0, 5).map((c) => {
                const cust = customers.find((x) => x.id === c.customerId);
                return (
                  <li key={c.id}>
                    <Link to="/inbox" search={{ id: c.id }} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5 hover:text-primary">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <ChannelIcon channel={c.channel} />
                          {c.unread && <span className="size-1.5 rounded-full bg-primary" aria-label="Unread" />}
                          <span className="truncate text-sm font-medium">{c.subject}</span>
                        </div>
                        <div className="truncate text-xs text-muted-foreground">{cust?.name} · {cust?.company} · {timeAgo(c.updatedAt)}</div>
                      </div>
                      <div className="flex items-center gap-3"><PriorityBadge priority={c.priority} /><StatusBadge status={c.status} /></div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
        <div className="flex items-start gap-3 rounded-lg border border-dashed bg-card p-4 text-sm">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
          <p className="text-muted-foreground">
            <span className="font-medium text-foreground">Copilot runs in demo mode.</span> Summaries, classifications and drafts are generated locally by deterministic sample logic, not a live AI model. Every draft requires your approval before it is sent.
          </p>
        </div>
      </div>
    </div>
  );
}
