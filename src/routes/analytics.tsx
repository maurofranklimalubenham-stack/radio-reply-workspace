import { createFileRoute } from "@tanstack/react-router";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader } from "@/components/app/badges";
import { Panel, Stat } from "@/components/app/stat";
import { volumeSeries, resolutionSeries, channelSeries, csatSeries } from "@/data/seed";

export const Route = createFileRoute("/analytics")({
  validateSearch: (s: Record<string, unknown>): { id?: string; article?: string; tab?: string } => {
    const o: { id?: string; article?: string; tab?: string } = {};
    if (typeof s["id"] === "string") o.id = s["id"];
    if (typeof s["article"] === "string") o.article = s["article"];
    if (typeof s["tab"] === "string") o.tab = s["tab"];
    return o;
  },
  head: () => ({ meta: [{ title: "Analytics — SupportPilot AI" }, { name: "description", content: "Conversation volume, resolution time, channels and satisfaction." }, { property: "og:title", content: "Analytics — SupportPilot AI" }, { property: "og:description", content: "Conversation volume, resolution time, channels and satisfaction." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: AnalyticsPage,
});

const tick = { fontSize: 11, fill: "var(--muted-foreground)" };
const tip = { fontSize: 12, borderRadius: 6, border: "1px solid var(--border)" };

function AnalyticsPage() {
  const created = volumeSeries.reduce((s, d) => s + d.created, 0);
  const resolved = volumeSeries.reduce((s, d) => s + d.resolved, 0);
  return (
    <div>
      <PageHeader title="Analytics" description="Last 14 days · demo data" />
      <div className="space-y-4 p-4 md:p-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Conversations created" value={created} hint="14 days" />
          <Stat label="Resolved" value={resolved} hint={`${Math.round((resolved / created) * 100)}% of created`} />
          <Stat label="Avg. resolution time" value={`${resolutionSeries.at(-1)!.hours}h`} hint={`was ${resolutionSeries[0]!.hours}h 6 weeks ago`} />
          <Stat label="CSAT" value={`${csatSeries.at(-1)!.score}%`} hint="This week" />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel title="Volume: created vs. resolved">
            <div className="h-60"><ResponsiveContainer><AreaChart data={volumeSeries} margin={{ left: -20, right: 8, top: 4 }}>
              <CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="day" tick={tick} tickLine={false} axisLine={false} /><YAxis tick={tick} tickLine={false} axisLine={false} /><Tooltip contentStyle={tip} />
              <Area dataKey="created" name="Created" stroke="var(--chart-1)" fill="var(--chart-1)" fillOpacity={0.12} strokeWidth={2} />
              <Area dataKey="resolved" name="Resolved" stroke="var(--chart-2)" fill="var(--chart-2)" fillOpacity={0.08} strokeWidth={2} />
            </AreaChart></ResponsiveContainer></div>
          </Panel>
          <Panel title="Average resolution time (hours)">
            <div className="h-60"><ResponsiveContainer><LineChart data={resolutionSeries} margin={{ left: -20, right: 8, top: 4 }}>
              <CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="week" tick={tick} tickLine={false} axisLine={false} /><YAxis tick={tick} tickLine={false} axisLine={false} /><Tooltip contentStyle={tip} />
              <Line dataKey="hours" name="Hours" stroke="var(--chart-1)" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart></ResponsiveContainer></div>
          </Panel>
          <Panel title="Conversations by channel (%)">
            <div className="h-60"><ResponsiveContainer><BarChart data={channelSeries} margin={{ left: -20, right: 8, top: 4 }}>
              <CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="channel" tick={tick} tickLine={false} axisLine={false} /><YAxis tick={tick} tickLine={false} axisLine={false} /><Tooltip contentStyle={tip} cursor={{ fill: "var(--muted)" }} />
              <Bar dataKey="value" name="Share %" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
            </BarChart></ResponsiveContainer></div>
          </Panel>
          <Panel title="Customer satisfaction (CSAT %)">
            <div className="h-60"><ResponsiveContainer><LineChart data={csatSeries} margin={{ left: -20, right: 8, top: 4 }}>
              <CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="week" tick={tick} tickLine={false} axisLine={false} /><YAxis domain={[80, 100]} tick={tick} tickLine={false} axisLine={false} /><Tooltip contentStyle={tip} />
              <Line dataKey="score" name="CSAT" stroke="var(--chart-2)" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart></ResponsiveContainer></div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
