/**
 * Replaces the contents of the patients table with the fictional patients in
 * data/patients.seed.json. Run with `npm run db:seed`.
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { z } from "zod";

import { patientInputSchema } from "../lib/patients/validation";
import { patients } from "./schema";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set.");

  const file = resolve(process.cwd(), "data/patients.seed.json");
  // Seed rows go through the same validation as API input, so the seed file
  // can never put the database in a state the app itself would reject.
  const rows = z
    .array(patientInputSchema)
    .parse(JSON.parse(readFileSync(file, "utf8")));

  const client = postgres(url, { max: 1 });
  const db = drizzle(client);
  try {
    await db.transaction(async (tx) => {
      await tx.delete(patients);
      await tx.insert(patients).values(rows);
    });
    console.log(`Seeded ${rows.length} patients.`);
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
