import type { NextRequest } from "next/server";

import { createPatient, listPatients } from "@/db/patients";
import {
  invalidJsonResponse,
  readJsonBody,
  validationErrorResponse,
  withErrorHandling,
} from "@/lib/api/responses";
import {
  patientInputSchema,
  patientListQuerySchema,
} from "@/lib/patients/validation";

/** GET /api/patients?q=&status=&sort=&order=&page=&pageSize= */
export const GET = withErrorHandling(async (request: NextRequest) => {
  const query = patientListQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams),
  );
  if (!query.success) return validationErrorResponse(query.error);

  const { rows, total } = await listPatients(query.data);
  const { page, pageSize } = query.data;

  return Response.json({
    data: rows,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  });
});

/** POST /api/patients */
export const POST = withErrorHandling(async (request: NextRequest) => {
  const body = await readJsonBody(request);
  if (body === undefined) return invalidJsonResponse();

  const input = patientInputSchema.safeParse(body);
  if (!input.success) return validationErrorResponse(input.error);

  const patient = await createPatient(input.data);

  return Response.json(
    { data: patient },
    { status: 201, headers: { Location: `/api/patients/${patient.id}` } },
  );
});
