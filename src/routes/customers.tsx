import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app/badges";

export const Route = createFileRoute("/customers")({
  validateSearch: (s: Record<string, unknown>): { id?: string; article?: string; tab?: string } => {
    const o: { id?: string; article?: string; tab?: string } = {};
    if (typeof s["id"] === "string") o.id = s["id"];
    if (typeof s["article"] === "string") o.article = s["article"];
    if (typeof s["tab"] === "string") o.tab = s["tab"];
    return o;
  },
  head: () => ({ meta: [{ title: "Customers — SupportPilot AI" }, { name: "description", content: "Customers in SupportPilot AI." }, { property: "og:title", content: "Customers — SupportPilot AI" }, { property: "og:description", content: "Customers in SupportPilot AI." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: () => (
    <div>
      <PageHeader title="Customers" description="This page is not finished yet." />
    </div>
  ),
});
