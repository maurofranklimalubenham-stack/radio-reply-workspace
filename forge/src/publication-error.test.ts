import { describe, expect, it } from "vitest";
import { publicationError } from "./publication-error";

describe("publicationError — confirmed not-posted (failed)", () => {
  it.each([
    // Pre-write: resolver context validation
    "No request in context.",
    // Pre-write: identity / permission
    "Jira could not identify the current user. Nothing was posted.",
    "Only a Jira Service Management agent with comment permission can do this. Nothing was posted.",
    "Could not verify Jira agent permissions (API 403).",
    // Pre-write: duplicate-check read
    "Jira took too long to list the comments on IT-1. Nothing was posted.",
    "Could not read the comments on IT-1 (Jira API 404).",
    // Pre-write: input validation
    "The reply is empty.",
    "The reply is too long (33000 characters; the limit is 32000).",
    "Unknown visibility.",
    // Confirmed 4xx rejection on the write
    "Could not post the reply (Jira API 400).",
    "Could not post the reply (Jira API 403).",
    "Could not post the reply (Jira API 404).",
  ])("classifies as failed: %s", (message) => {
    expect(publicationError(new Error(message)).outcome).toBe("failed");
  });
});

describe("publicationError — uncertain outcome (unknown)", () => {
  it.each([
    // OutcomeUnknownError messages from jira.ts
    "Jira did not confirm the reply on IT-1 in time. It may or may not have been posted: check the request's comments before trying again.",
    "Jira created the comment on IT-1, but did not return a readable result. Its visibility cannot be confirmed; check the request before retrying.",
    "Jira returned an incomplete result after posting on IT-1. Its visibility cannot be confirmed; check the request before retrying.",
    "Jira reported the comment on IT-1 as internal, but a public reply was requested. Do not retry; inspect the request immediately.",
    // 5xx: Jira received the request; outcome unknown
    "Could not post the reply (Jira API 500).",
    "Could not post the reply (Jira API 503).",
    // Unrecognised / unexpected errors default to unknown
    "An unexpected error occurred.",
    "Network request failed.",
  ])("classifies as unknown: %s", (message) => {
    expect(publicationError(new Error(message)).outcome).toBe("unknown");
  });

  it("classifies an unrecognised error object as unknown (safe default)", () => {
    expect(publicationError(new Error("Something went wrong")).outcome).toBe("unknown");
  });

  it("classifies a plain string error as unknown when unrecognised", () => {
    expect(publicationError("Something went wrong").outcome).toBe("unknown");
  });

  it("classifies a Forge Bridge serialised object with message property as unknown when unrecognised", () => {
    // Forge Bridge may deliver { message: "..." } without a name field
    expect(publicationError({ message: "Something went wrong" }).outcome).toBe("unknown");
  });

  it("classifies a Forge Bridge serialised object with a pre-write message as failed", () => {
    expect(publicationError({ message: "Could not post the reply (Jira API 400)." }).outcome).toBe(
      "failed",
    );
  });

  it("classifies a Forge Bridge serialised object with name and message as unknown when unrecognised", () => {
    // name field is present but does not affect classification; message drives the outcome
    expect(publicationError({ name: "Error", message: "Something went wrong" }).outcome).toBe(
      "unknown",
    );
  });

  it("classifies [object Object] (unreadable serialisation) as unknown", () => {
    // If errorMessage falls back to String(error) and produces [object Object],
    // no pattern matches and the safe default applies.
    expect(publicationError({}).outcome).toBe("unknown");
  });
});

describe("publicationError — message is always preserved", () => {
  it("preserves the error message for Error instances", () => {
    const err = new Error("Could not post the reply (Jira API 400).");
    expect(publicationError(err).message).toBe("Could not post the reply (Jira API 400).");
  });

  it("preserves the message for Forge Bridge objects", () => {
    expect(publicationError({ message: "Could not post the reply (Jira API 400)." }).message).toBe(
      "Could not post the reply (Jira API 400).",
    );
  });

  it("preserves a plain string", () => {
    expect(publicationError("Something went wrong").message).toBe("Something went wrong");
  });
});
