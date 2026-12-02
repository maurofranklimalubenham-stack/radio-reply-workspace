/** Small helpers shared by the analysis, Jira and rules code. */

/**
 * Rejects with `error` (a message, or a function making the error) if `promise`
 * has not settled within `ms`; always clears its timer.
 */
export function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  error: string | (() => Error),
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(typeof error === "string" ? new Error(error) : error()), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/**
 * A safe first name from a customer-chosen display name, for greetings and the
 * prompt. Portal customers set their own display name, so it is untrusted:
 * keep only the first word, only letters (any script) and name punctuation,
 * and at most 40 characters. Line breaks, control characters and anything
 * else are dropped, so the name cannot add lines or instructions to a draft.
 */
export function customerFirstName(
  displayName: string | null | undefined,
  fallback: string,
): string {
  const first = (displayName ?? "").split(/[\s\p{Cc}\p{Cf}]+/u).find(Boolean) ?? "";
  const clean = first.replace(/[^\p{L}\p{M}'’.-]/gu, "").slice(0, 40);
  return /\p{L}/u.test(clean) ? clean : fallback;
}
