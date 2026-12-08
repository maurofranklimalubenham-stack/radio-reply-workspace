import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Tone } from "@/mock/scenarios";

export function Lozenge({ tone = "default", bold, children }: { tone?: Tone; bold?: boolean; children: ReactNode }) {
  return <span className={cn("ak-lozenge", `ak-lozenge-${tone}`, !bold && "font-semibold")}>{children}</span>;
}

type BtnKind = "primary" | "default" | "subtle";
export function AkButton({
  kind = "default",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { kind?: BtnKind }) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "inline-flex h-8 items-center justify-center rounded-[3px] px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
        kind === "primary" && "bg-primary text-primary-foreground hover:bg-[#0055cc]",
        kind === "default" && "bg-secondary text-foreground hover:bg-[#dcdfe4]",
        kind === "subtle" && "bg-transparent text-foreground hover:bg-secondary",
        className,
      )}
    />
  );
}

export function SectionMessage({
  appearance,
  title,
  children,
}: {
  appearance: "warning" | "success" | "info";
  title: string;
  children: ReactNode;
}) {
  const Icon = appearance === "warning" ? AlertTriangle : appearance === "success" ? CheckCircle2 : Info;
  return (
    <section
      className={cn("flex gap-3 rounded-[3px] p-4", `ak-msg-${appearance}`)}
      aria-label={title}
    >
      <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", appearance === "info" ? "text-primary" : `ak-icon-${appearance}`)} aria-hidden />
      <div className="min-w-0 flex-1 space-y-2">
        <h3 className="font-semibold">{title}</h3>
        {children}
      </div>
    </section>
  );
}

export function Spinner() {
  return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" aria-hidden />;
}

export function Avatar({ initials }: { initials: string }) {
  return (
    <span
      aria-hidden
      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#dcdfe4] text-[11px] font-semibold text-foreground"
    >
      {initials}
    </span>
  );
}

export function initialsFor(name: string) {
  return name === "Sam Agent" ? "SA" : "DC";
}
