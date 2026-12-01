export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="7" fill="var(--primary)" />
      <path d="M9 19.5 16 8l7 11.5-7-3.2-7 3.2Z" fill="var(--primary-foreground)" />
      <path d="M12 22.5h8" stroke="var(--primary-foreground)" strokeWidth="2" strokeLinecap="round" opacity=".7" />
    </svg>
  );
}
