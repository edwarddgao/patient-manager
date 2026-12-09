/**
 * All database access for patients. Route handlers call these functions and
 * never build queries themselves.
 */
import { and, asc, count, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";

import type {
  PatientInput,
  PatientListQuery,
  PatientSortField,
  PatientUpdate,
} from "../lib/patients/validation";
import { db } from "./index";
import { patients } from "./schema";

const SORT_COLUMNS = {
  name: [patients.lastName, patients.firstName],
  dateOfBirth: [patients.dateOfBirth],
  // Sorts in lifecycle order (inquiry -> churned), the order the enum declares.
  status: [patients.status],
  createdAt: [patients.createdAt],
} satisfies Record<PatientSortField, unknown[]>;

/** Stops `%` and `_` in a search term from acting as wildcards. */
function escapeLikePattern(value: string) {
  return value.replace(/[\\%_]/g, "\\$&");
}

function buildFilters({ q, status }: PatientListQuery): SQL | undefined {
  const filters: (SQL | undefined)[] = [];

  if (status) {
    filters.push(eq(patients.status, status));
  }

  if (q) {
    const pattern = `%${escapeLikePattern(q)}%`;
    // Match "First Middle Last" as well as "First Last", so a search works
    // whether or not the provider types the middle name.
    filters.push(
      or(
        ilike(
          sql`concat_ws(' ', ${patients.firstName}, ${patients.middleName}, ${patients.lastName})`,
          pattern,
        ),
        ilike(
          sql`concat_ws(' ', ${patients.firstName}, ${patients.lastName})`,
          pattern,
        ),
      ),
    );
  }

  return and(...filters);
}

export async function listPatients(query: PatientListQuery) {
  const where = buildFilters(query);
  const direction = query.order === "desc" ? desc : asc;
  const orderBy = [
    ...SORT_COLUMNS[query.sort].map((column) => direction(column)),
    // Tie-breaker so pages stay stable when the sort column has duplicates.
    asc(patients.id),
  ];

  const [rows, [{ total }]] = await Promise.all([
    db
      .select()
      .from(patients)
      .where(where)
      .orderBy(...orderBy)
      .limit(query.pageSize)
      .offset((query.page - 1) * query.pageSize),
    db.select({ total: count() }).from(patients).where(where),
  ]);

  return { rows, total };
}

export async function getPatient(id: string) {
  const [row] = await db.select().from(patients).where(eq(patients.id, id));
  return row;
}

export async function createPatient(input: PatientInput) {
  const [row] = await db.insert(patients).values(input).returning();
  return row;
}

/** Returns the updated patient, or `undefined` if the id does not exist. */
export async function updatePatient(id: string, input: PatientUpdate) {
  const [row] = await db
    .update(patients)
    .set(input)
    .where(eq(patients.id, id))
    .returning();
  return row;
}

/** Returns `false` if the id does not exist. */
export async function deletePatient(id: string) {
  const deleted = await db
    .delete(patients)
    .where(eq(patients.id, id))
    .returning({ id: patients.id });
  return deleted.length > 0;
}
