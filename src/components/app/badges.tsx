import type { Channel, ConversationStatus, Priority } from "@/domain/types";
import { Globe, Mail, MessageSquare, Phone } from "lucide-react";
import { cn } from "@/lib/utils";

const statusStyle: Record<ConversationStatus, string> = {
  open: "bg-accent text-accent-foreground",
  waiting: "bg-warning/20 text-warning-foreground",
  resolved: "bg-success/15 text-success",
};
export function StatusBadge({ status }: { status: ConversationStatus }) {
  return <span className={cn("rounded px-1.5 py-0.5 text-[11px] font-medium capitalize", statusStyle[status])}>{status}</span>;
}

const prioStyle: Record<Priority, string> = {
  low: "text-muted-foreground",
  medium: "text-foreground",
  high: "text-warning-foreground",
  urgent: "text-destructive",
};
const prioDot: Record<Priority, string> = { low: "bg-muted-foreground/50", medium: "bg-chart-2", high: "bg-warning", urgent: "bg-destructive" };
export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-[11px] font-medium capitalize", prioStyle[priority])}>
      <span className={cn("size-1.5 rounded-full", prioDot[priority])} aria-hidden />
      {priority}
    </span>
  );
}

const chIcon = { email: Mail, chat: MessageSquare, phone: Phone, web: Globe } as const;
export function ChannelIcon({ channel, className }: { channel: Channel; className?: string }) {
  const I = chIcon[channel];
  return <I className={cn("size-3.5 text-muted-foreground", className)} aria-label={`${channel} channel`} />;
}

export function Label({ children }: { children: string }) {
  return <span className="rounded border bg-card px-1.5 py-0.5 text-[11px] text-muted-foreground">{children}</span>;
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-b px-4 py-4 sm:flex-row sm:items-end sm:justify-between md:px-6">
      <div className="min-w-0">
        <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}

export function HealthBar({ value }: { value: number }) {
  const tone = value >= 70 ? "bg-success" : value >= 45 ? "bg-warning" : "bg-destructive";
  return (
    <div className="flex items-center gap-2" aria-label={`Health ${value} of 100`}>
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-full", tone)} style={{ width: `${value}%` }} />
      </div>
      <span className="text-xs tabular-nums text-muted-foreground">{value}</span>
    </div>
  );
}
