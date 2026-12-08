import { createFileRoute } from "@tanstack/react-router";
import { MockApp } from "@/components/mock/mock-app";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SupportPilot AI — Interactive mock for Jira Service Management" },
      { name: "description", content: "Clickable mock of the SupportPilot AI Forge app. Made-up data; nothing connects to Jira or an AI service." },
      { property: "og:title", content: "SupportPilot AI — Interactive mock" },
      { property: "og:description", content: "Clickable mock of the SupportPilot AI Forge app with made-up data." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MockApp,
});
