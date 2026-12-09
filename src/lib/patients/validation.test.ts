import { describe, expect, it } from "vitest";

import {
  patientInputSchema,
  patientListQuerySchema,
  patientUpdateSchema,
} from "./validation";

const validPatient = {
  firstName: "Sharyl",
  middleName: "Nell",
  lastName: "Williamson",
  dateOfBirth: "1983-10-23",
  status: "active",
  addressLine1: "998 Schmidt Skyway",
  addressLine2: "Unit 59",
  city: "Walpole",
  state: "MA",
  postalCode: "02081",
};

describe("patientInputSchema", () => {
  it("accepts a complete patient", () => {
    expect(patientInputSchema.parse(validPatient)).toEqual(validPatient);
  });

  it("trims text and turns blank optional fields into null", () => {
    const parsed = patientInputSchema.parse({
      ...validPatient,
      firstName: "  Sharyl ",
      middleName: "   ",
      addressLine2: "",
    });
    expect(parsed.firstName).toBe("Sharyl");
    expect(parsed.middleName).toBeNull();
    expect(parsed.addressLine2).toBeNull();
  });

  it("treats a missing middle name as null", () => {
    const withoutMiddleName: Record<string, unknown> = { ...validPatient };
    delete withoutMiddleName.middleName;
    expect(patientInputSchema.parse(withoutMiddleName).middleName).toBeNull();
  });

  it("requires first and last name", () => {
    const result = patientInputSchema.safeParse({
      ...validPatient,
      firstName: " ",
      lastName: undefined,
    });
    expect(result.success).toBe(false);
    const fields = result.error!.issues.map((issue) => issue.path[0]);
    expect(fields).toEqual(expect.arrayContaining(["firstName", "lastName"]));
  });

  it.each(["2999-01-01", "1899-12-31", "1990-02-30", "10/23/1983", ""])(
    "rejects date of birth %j",
    (dateOfBirth) => {
      const result = patientInputSchema.safeParse({
        ...validPatient,
        dateOfBirth,
      });
      expect(result.success).toBe(false);
    },
  );

  it("rejects an unknown status", () => {
    const result = patientInputSchema.safeParse({
      ...validPatient,
      status: "Active",
    });
    expect(result.success).toBe(false);
  });

  it.each(["2081", "0208A", "02081-12"])("rejects ZIP code %j", (postalCode) => {
    const result = patientInputSchema.safeParse({ ...validPatient, postalCode });
    expect(result.success).toBe(false);
  });

  it("accepts a ZIP+4 code", () => {
    const result = patientInputSchema.safeParse({
      ...validPatient,
      postalCode: "02081-1234",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a state that is not a US state code", () => {
    const result = patientInputSchema.safeParse({
      ...validPatient,
      state: "Massachusetts",
    });
    expect(result.success).toBe(false);
  });
});

describe("patientUpdateSchema", () => {
  it("accepts a single field and leaves the others out", () => {
    expect(patientUpdateSchema.parse({ status: "churned" })).toEqual({
      status: "churned",
    });
  });

  it("can clear the middle name", () => {
    expect(patientUpdateSchema.parse({ middleName: null })).toEqual({
      middleName: null,
    });
  });

  it("rejects an empty update", () => {
    expect(patientUpdateSchema.safeParse({}).success).toBe(false);
  });
});

describe("patientListQuerySchema", () => {
  it("applies defaults", () => {
    expect(patientListQuerySchema.parse({})).toEqual({
      sort: "name",
      order: "asc",
      page: 1,
      pageSize: 25,
    });
  });

  it("coerces numbers from query strings", () => {
    const parsed = patientListQuerySchema.parse({ page: "2", pageSize: "50" });
    expect(parsed.page).toBe(2);
    expect(parsed.pageSize).toBe(50);
  });

  it("caps the page size", () => {
    expect(patientListQuerySchema.safeParse({ pageSize: "500" }).success).toBe(
      false,
    );
  });
});
