import {
  date,
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

// Relative import (not "@/...") so drizzle-kit can load this file too.
import { PATIENT_STATUSES } from "../lib/patients/constants";

export const patientStatus = pgEnum("patient_status", PATIENT_STATUSES);

export const patients = pgTable(
  "patients",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    firstName: text("first_name").notNull(),
    middleName: text("middle_name"),
    lastName: text("last_name").notNull(),
    // A calendar date, not a timestamp: a birthday has no time zone, and
    // storing one as a timestamp is how off-by-one-day bugs happen.
    dateOfBirth: date("date_of_birth", { mode: "string" }).notNull(),
    status: patientStatus("status").notNull().default("inquiry"),
    addressLine1: text("address_line1").notNull(),
    addressLine2: text("address_line2"),
    city: text("city").notNull(),
    state: text("state").notNull(),
    postalCode: text("postal_code").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("patients_name_idx").on(table.lastName, table.firstName),
    index("patients_status_idx").on(table.status),
  ],
);

export type PatientRow = typeof patients.$inferSelect;
export type NewPatientRow = typeof patients.$inferInsert;
