import { describe, expect, it } from "vitest";
import { backToReviewedDraft, canReuseReviewedDraft } from "./panel-phase";
import type { PostedPhase } from "./panel-phase";

const analysis = { issueKey: "IS-1", draft: "Reviewed text the agent approved." };

const posted = (visibility: "internal" | "public"): PostedPhase<typeof analysis> => ({
  name: "posted",
  result: analysis,
  issueKey: "IS-1",
  alreadyPosted: false,
  visibility,
});

describe("panel after a post", () => {
  it("offers the reviewed draft to the customer after an internal note", () => {
    expect(canReuseReviewedDraft(posted("internal"))).toBe(true);
  });

  it("does not offer it again after the customer reply", () => {
    expect(canReuseReviewedDraft(posted("public"))).toBe(false);
  });

  it("returns to the same analysis instead of a new one", () => {
    const next = backToReviewedDraft(posted("internal"));
    expect(next).toEqual({ name: "ready", result: analysis });
    expect(next.result).toBe(analysis);
  });
});
