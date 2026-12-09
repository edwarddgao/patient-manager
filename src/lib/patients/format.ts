import type { Patient } from "./types";

type NameParts = Pick<Patient, "firstName" | "middleName" | "lastName">;
type AddressParts = Pick<
  Patient,
  "addressLine1" | "addressLine2" | "city" | "state" | "postalCode"
>;

/** "Williamson, Sharyl Nell" - last name first, to match the default sort. */
export function formatPatientName({
  firstName,
  middleName,
  lastName,
}: NameParts) {
  const given = [firstName, middleName].filter(Boolean).join(" ");
  return `${lastName}, ${given}`;
}

function parseIsoDate(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return { year, month, day };
}

/**
 * Formats a YYYY-MM-DD string for display. Builds the date from its parts
 * rather than `new Date(isoDate)`, which parses as UTC and can show the
 * previous day in time zones behind UTC.
 */
export function formatDate(isoDate: string) {
  const { year, month, day } = parseIsoDate(isoDate);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Age in whole years on `today`. */
export function calculateAge(isoDate: string, today = new Date()) {
  const { year, month, day } = parseIsoDate(isoDate);
  const hadBirthdayThisYear =
    today.getMonth() + 1 > month ||
    (today.getMonth() + 1 === month && today.getDate() >= day);
  return today.getFullYear() - year - (hadBirthdayThisYear ? 0 : 1);
}

export function formatStreet({ addressLine1, addressLine2 }: AddressParts) {
  return [addressLine1, addressLine2].filter(Boolean).join(", ");
}

export function formatCityLine({ city, state, postalCode }: AddressParts) {
  return `${city}, ${state} ${postalCode}`;
}
