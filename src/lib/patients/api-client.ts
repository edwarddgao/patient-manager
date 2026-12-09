/**
 * Browser-side functions for calling the patients API. Components use these
 * instead of calling `fetch` directly.
 */
import type {
  ApiErrorBody,
  Patient,
  PatientListResponse,
  PatientResponse,
} from "./types";
import type {
  PatientInput,
  PatientListQuery,
  PatientUpdate,
} from "./validation";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fieldErrors: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: init?.body ? { "Content-Type": "application/json" } : undefined,
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(
      response.status,
      body?.error.code ?? "unknown_error",
      body?.error.message ?? "Something went wrong. Please try again.",
      body?.error.fieldErrors,
    );
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export type PatientListParams = Partial<PatientListQuery>;

export function fetchPatients(params: PatientListParams = {}) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const query = search.toString();
  return request<PatientListResponse>(
    `/api/patients${query ? `?${query}` : ""}`,
  );
}

export async function createPatient(input: PatientInput): Promise<Patient> {
  const { data } = await request<PatientResponse>("/api/patients", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data;
}

export async function updatePatient(
  id: string,
  input: PatientUpdate,
): Promise<Patient> {
  const { data } = await request<PatientResponse>(`/api/patients/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
  return data;
}

export function deletePatient(id: string) {
  return request<void>(`/api/patients/${id}`, { method: "DELETE" });
}
