/**
 * Validation for patient data. The API uses these schemas to check requests,
 * and the forms can reuse them so both sides agree on the rules.
 */
import { z } from "zod";

import { PATIENT_STATUSES, US_STATE_CODES } from "./constants";

const EARLIEST_BIRTH_DATE = "1900-01-01";

function requiredText(label: string, max = 100) {
  return z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be ${max} characters or fewer`);
}

/** Optional text: blank strings and missing values both become null. */
function optionalText(label: string, max = 100) {
  return z
    .string()
    .trim()
    .max(max, `${label} must be ${max} characters or fewer`)
    .nullish()
    .transform((value) => value || null);
}

function todayIsoDate() {
  // UTC "today". Close enough for a not-in-the-future check; a stricter rule
  // would need the provider's time zone.
  return new Date().toISOString().slice(0, 10);
}

export const patientInputSchema = z.object({
  firstName: requiredText("First name"),
  middleName: optionalText("Middle name"),
  lastName: requiredText("Last name"),
  dateOfBirth: z
    .iso.date("Date of birth must be a valid date (YYYY-MM-DD)")
    .refine((value) => value >= EARLIEST_BIRTH_DATE, {
      message: "Date of birth must be 1900 or later",
    })
    .refine((value) => value <= todayIsoDate(), {
      message: "Date of birth cannot be in the future",
    }),
  status: z.enum(PATIENT_STATUSES, {
    error: `Status must be one of: ${PATIENT_STATUSES.join(", ")}`,
  }),
  addressLine1: requiredText("Street address", 200),
  addressLine2: optionalText("Apartment or unit", 200),
  city: requiredText("City"),
  state: z.enum(US_STATE_CODES, {
    error: "State must be a two-letter US state code",
  }),
  postalCode: z
    .string({ error: "ZIP code is required" })
    .trim()
    .regex(/^\d{5}(-\d{4})?$/, "ZIP code must look like 12345 or 12345-6789"),
});

/** PATCH accepts any subset of the fields, but at least one. */
export const patientUpdateSchema = patientInputSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "Provide at least one field to update",
  });

export const PATIENT_SORT_FIELDS = [
  "name",
  "dateOfBirth",
  "status",
  "createdAt",
] as const;

export const patientListQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  status: z.enum(PATIENT_STATUSES).optional(),
  sort: z.enum(PATIENT_SORT_FIELDS).default("name"),
  order: z.enum(["asc", "desc"]).default("asc"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
});

export const patientIdSchema = z.uuid("Patient id must be a UUID");

export type PatientInput = z.infer<typeof patientInputSchema>;
export type PatientUpdate = z.infer<typeof patientUpdateSchema>;
export type PatientListQuery = z.infer<typeof patientListQuerySchema>;
export type PatientSortField = (typeof PATIENT_SORT_FIELDS)[number];
