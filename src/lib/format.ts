import { DEMO_NOW } from "@/data/seed";

export function timeAgo(iso: string, now = DEMO_NOW): string {
  const mins = Math.max(0, Math.round((Date.parse(now) - Date.parse(iso)) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

export function shortId(prefix: string): string {
  return `${prefix}${Math.random().toString(36).slice(2, 9)}`;
}
