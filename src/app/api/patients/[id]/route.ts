import type { NextRequest } from "next/server";

import { deletePatient, getPatient, updatePatient } from "@/db/patients";
import {
  invalidJsonResponse,
  notFoundResponse,
  readJsonBody,
  validationErrorResponse,
  withErrorHandling,
} from "@/lib/api/responses";
import {
  patientIdSchema,
  patientUpdateSchema,
} from "@/lib/patients/validation";

type Context = RouteContext<"/api/patients/[id]">;

/**
 * A malformed id can't match any patient, so it gets the same 404 as an
 * unknown one (and never reaches Postgres, which would reject it as a uuid).
 */
async function readPatientId(context: Context) {
  const { id } = await context.params;
  const parsed = patientIdSchema.safeParse(id);
  return parsed.success ? parsed.data : undefined;
}

/** GET /api/patients/:id */
export const GET = withErrorHandling(
  async (_request: NextRequest, context: Context) => {
    const id = await readPatientId(context);
    const patient = id && (await getPatient(id));
    if (!patient) return notFoundResponse("Patient");

    return Response.json({ data: patient });
  },
);

/** PATCH /api/patients/:id - updates only the fields provided. */
export const PATCH = withErrorHandling(
  async (request: NextRequest, context: Context) => {
    const id = await readPatientId(context);
    if (!id) return notFoundResponse("Patient");

    const body = await readJsonBody(request);
    if (body === undefined) return invalidJsonResponse();

    const input = patientUpdateSchema.safeParse(body);
    if (!input.success) return validationErrorResponse(input.error);

    const patient = await updatePatient(id, input.data);
    if (!patient) return notFoundResponse("Patient");

    return Response.json({ data: patient });
  },
);

/** DELETE /api/patients/:id */
export const DELETE = withErrorHandling(
  async (_request: NextRequest, context: Context) => {
    const id = await readPatientId(context);
    const deleted = id && (await deletePatient(id));
    if (!deleted) return notFoundResponse("Patient");

    return new Response(null, { status: 204 });
  },
);
