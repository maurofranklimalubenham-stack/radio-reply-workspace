import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, MapPin, Phone, Search } from "lucide-react";
import { useWorkspace } from "@/store/workspace";
import { HealthBar, PageHeader, StatusBadge, ChannelIcon } from "@/components/app/badges";
import { Panel, Stat } from "@/components/app/stat";
import { timeAgo } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/customers")({
  validateSearch: (s: Record<string, unknown>): { id?: string; article?: string; tab?: string } => {
    const o: { id?: string; article?: string; tab?: string } = {};
    if (typeof s["id"] === "string") o.id = s["id"];
    if (typeof s["article"] === "string") o.article = s["article"];
    if (typeof s["tab"] === "string") o.tab = s["tab"];
    return o;
  },
  head: () => ({ meta: [{ title: "Customers — SupportPilot AI" }, { name: "description", content: "Customer profiles, plans, health and conversation history." }, { property: "og:title", content: "Customers — SupportPilot AI" }, { property: "og:description", content: "Customer profiles, plans, health and conversation history." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: CustomersPage,
});

function CustomersPage() {
  const { customers, conversations } = useWorkspace();
  const { id } = Route.useSearch();
  const [q, setQ] = useState("");
  const list = customers.filter((c) => (c.name + c.company + c.email).toLowerCase().includes(q.toLowerCase()));
  const sel = customers.find((c) => c.id === id) ?? list[0];
  const convs = sel ? conversations.filter((c) => c.customerId === sel.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)) : [];

  return (
    <div>
      <PageHeader title="Customers" description={`${customers.length} customers in this workspace`} />
      <div className="grid gap-4 p-4 md:p-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search customers…" className="pl-8" aria-label="Search customers" />
          </div>
          <ul className="divide-y rounded-lg border bg-card">
            {list.length === 0 && <li className="p-4 text-center text-sm text-muted-foreground">No customers match.</li>}
            {list.map((c) => (
              <li key={c.id}>
                <Link to="/customers" search={{ id: c.id }} className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3 py-2.5 hover:bg-muted/50", sel?.id === c.id && "bg-accent")}>
                  <div className="min-w-0"><div className="truncate text-sm font-medium">{c.name}</div><div className="truncate text-xs text-muted-foreground">{c.company} · {c.plan}</div></div>
                  <HealthBar value={c.health} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {sel && (
          <div className="space-y-4">
            <section className="rounded-lg border bg-card p-5">
              <div className="flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary font-semibold">{sel.name.split(" ").map((p) => p[0]).join("").slice(0, 2)}</span>
                <div className="min-w-0"><h2 className="truncate text-lg font-semibold">{sel.name}</h2><p className="text-sm text-muted-foreground">{sel.company}</p></div>
              </div>
              <div className="mt-4 grid gap-2 text-sm text-muted-foreground sm:grid-cols-3">
                <span className="inline-flex min-w-0 items-center gap-1.5"><Mail className="size-3.5 shrink-0" /><span className="truncate">{sel.email}</span></span>
                <span className="inline-flex items-center gap-1.5"><Phone className="size-3.5" />{sel.phone}</span>
                <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" />{sel.location}</span>
              </div>
            </section>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat label="Plan" value={sel.plan} />
              <Stat label="Health" value={sel.health} hint={sel.health >= 70 ? "Healthy" : sel.health >= 45 ? "Needs attention" : "At risk"} />
              <Stat label="Lifetime value" value={`$${sel.lifetimeValue.toLocaleString()}`} />
              <Stat label="Customer since" value={new Date(sel.since).getFullYear()} />
            </div>
            <Panel title="Recent conversations">
              {convs.length === 0 ? <p className="text-sm text-muted-foreground">No conversations yet.</p> : (
                <ul className="-my-2 divide-y">
                  {convs.map((c) => (
                    <li key={c.id}>
                      <Link to="/inbox" search={{ id: c.id }} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5 hover:text-primary">
                        <div className="min-w-0"><div className="flex items-center gap-2"><ChannelIcon channel={c.channel} /><span className="truncate text-sm font-medium">{c.subject}</span></div><div className="text-xs text-muted-foreground">{timeAgo(c.updatedAt)}</div></div>
                        <StatusBadge status={c.status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        )}
      </div>
    </div>
  );
}
