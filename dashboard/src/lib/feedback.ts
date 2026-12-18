"use client";

import { useToast } from "@astryxdesign/core/Toast";
import { useMemo } from "react";
import { ApiError } from "./api/api-error";

/** The text of an error toast: what went wrong, plus a reference for support when the server is at fault. */
function describe(error: unknown, unplacedFields: string[]): string {
  if (!(error instanceof ApiError)) return "Something went wrong. Please try again.";
  const fields = error.fieldErrors;
  let text =
    error.code === "VALIDATION_ERROR" && unplacedFields.length > 0
      ? unplacedFields.map((field) => fields[field]).join(". ")
      : error.message;
  if (error.details?.hint) text += ` (${error.details.hint})`; // the server only sends this in development
  if (error.isServerProblem && error.requestId) text += ` Reference: ${error.requestId}`;
  return text;
}

/**
 * One place to turn API results into feedback.
 * - `success(message)` shows the server's message in a toast.
 * - `fail(error, fields)` shows the problem. Validation problems that belong to one of the
 *   form's `fields` are returned (to show under that input) and not toasted; everything else
 *   becomes an error toast.
 */
export function useFeedback() {
  const showToast = useToast();
  return useMemo(
    () => ({
      success(message: string) {
        showToast({ body: message, type: "info", autoHideDuration: 4000 });
      },
      fail(error: unknown, fields: readonly string[] = []): Record<string, string> {
        const all = error instanceof ApiError ? error.fieldErrors : {};
        const placed = Object.fromEntries(Object.entries(all).filter(([field]) => fields.includes(field)));
        const unplaced = Object.keys(all).filter((field) => !fields.includes(field));
        const onlyInlineProblems =
          error instanceof ApiError && error.code === "VALIDATION_ERROR" && Object.keys(placed).length > 0 && unplaced.length === 0;
        if (!onlyInlineProblems) {
          // A fixed id makes a new error replace the previous one instead of stacking.
          showToast({ body: describe(error, unplaced), type: "error", isAutoHide: true, autoHideDuration: 8000, uniqueID: "api-error" });
        }
        return placed;
      },
    }),
    [showToast],
  );
}
