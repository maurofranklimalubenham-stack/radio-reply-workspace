/**
 * Classifies a postReply error as "failed" (nothing was written) or "unknown"
 * (the write may or may not have reached Jira).
 *
 * Policy: default to "unknown". Only classify as "failed" when there is
 * explicit evidence that the write was rejected before Jira could create the
 * comment — specifically, a 4xx response or a pre-write validation error.
 * Any other error, including 5xx, network failure, timeout, or an unrecognised
 * message, is "unknown": the agent must check the request before retrying.
 */

export interface PublicationError {
  outcome: "failed" | "unknown";
  message: string;
}

const errorMessage = (error: unknown): string => {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof (error as Record<string, unknown>).message === "string"
  ) {
    return (error as Record<string, unknown>).message as string;
  }
  return String(error);
};

/**
 * Errors that occur before any write attempt, or are a confirmed 4xx rejection
 * from Jira. Safe to retry: nothing was posted.
 *
 * Matches:
 * - Pre-write validation: empty reply, reply too long, unknown visibility
 * - Permission check failures (before write)
 * - Duplicate-check read failures (before write)
 * - Jira 4xx on the write itself ("Could not post the reply (Jira API 4xx)")
 */
const CONFIRMED_NOT_POSTED = [
  // Pre-write: resolver context validation
  /no request in context/i,
  // Pre-write: identity / permission checks
  /could not identify the current user/i,
  /jira service management agent with comment permission/i,
  /could not verify jira agent permissions/i,
  // Pre-write: duplicate-check read failure
  /took too long to list the comments/i,
  /could not read the comments on/i,
  // Pre-write: input validation
  /the reply is empty/i,
  /the reply is too long/i,
  /unknown visibility/i,
  // Confirmed 4xx rejection from Jira on the write
  /could not post the reply \(jira api 4[0-9]{2}\)/i,
];

export function publicationError(error: unknown): PublicationError {
  const message = errorMessage(error);
  const isConfirmedNotPosted = CONFIRMED_NOT_POSTED.some((p) => p.test(message));
  return {
    outcome: isConfirmedNotPosted ? "failed" : "unknown",
    message,
  };
}
