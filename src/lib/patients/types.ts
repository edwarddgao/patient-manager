/**
 * The shapes the API sends over the wire. The frontend depends on these
 * rather than on the database schema.
 */
import type { PatientStatus, UsStateCode } from "./constants";

export type Patient = {
  id: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  /** Calendar date, YYYY-MM-DD. */
  dateOfBirth: string;
  status: PatientStatus;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: UsStateCode;
  postalCode: string;
  /** ISO 8601 timestamps. */
  createdAt: string;
  updatedAt: string;
};

export type Pagination = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type PatientListResponse = {
  data: Patient[];
  pagination: Pagination;
};

export type PatientResponse = {
  data: Patient;
};

export type ApiErrorBody = {
  error: {
    code: string;
    message: string;
    /** Per-field messages for validation errors, keyed by field name. */
    fieldErrors?: Record<string, string[]>;
  };
};
