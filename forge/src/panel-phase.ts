/**
 * Panel state after a post. Pure, so it can be tested without rendering the panel.
 *
 * After an internal note, the agent can send the same reviewed text to the
 * customer: the panel returns to that draft instead of running a new analysis,
 * whose draft would be new text the agent has not reviewed.
 */
export type PostVisibility = "internal" | "public";

export interface PostedPhase<R> {
  name: "posted";
  result: R;
  issueKey: string;
  alreadyPosted: boolean;
  visibility: PostVisibility;
}

/** Only an internal note leaves a reviewed draft that has not reached the customer yet. */
export const canReuseReviewedDraft = (phase: PostedPhase<unknown>): boolean =>
  phase.visibility === "internal";

/** Back to the draft the agent reviewed, with the same analysis; nothing is re-analysed. */
export const backToReviewedDraft = <R>(phase: PostedPhase<R>): { name: "ready"; result: R } => ({
  name: "ready",
  result: phase.result,
});
