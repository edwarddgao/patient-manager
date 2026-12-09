/**
 * Helpers that keep every API error in one shape:
 * `{ error: { code, message, fieldErrors? } }`.
 */
import { z } from "zod";

import type { ApiErrorBody } from "../patients/types";

export function errorResponse(
  status: number,
  code: string,
  message: string,
  fieldErrors?: Record<string, string[]>,
) {
  const body: ApiErrorBody = { error: { code, message, fieldErrors } };
  return Response.json(body, { status });
}

export function validationErrorResponse(error: z.ZodError) {
  const { formErrors, fieldErrors } = z.flattenError(error);
  return errorResponse(
    400,
    "validation_error",
    formErrors[0] ?? "Some fields are invalid.",
    fieldErrors as Record<string, string[]>,
  );
}

export function notFoundResponse(resource: string) {
  return errorResponse(404, "not_found", `${resource} not found.`);
}

/** Reads a JSON body, returning `undefined` if it is missing or malformed. */
export async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

export function invalidJsonResponse() {
  return errorResponse(
    400,
    "invalid_json",
    "Request body must be valid JSON.",
  );
}

/**
 * Wraps a route handler so an unexpected failure (for example, the database
 * being down) returns a JSON 500 instead of leaking a stack trace.
 */
export function withErrorHandling<Args extends unknown[]>(
  handler: (...args: Args) => Promise<Response>,
) {
  return async (...args: Args): Promise<Response> => {
    try {
      return await handler(...args);
    } catch (error) {
      console.error(error);
      return errorResponse(
        500,
        "internal_error",
        "Something went wrong. Please try again.",
      );
    }
  };
}
