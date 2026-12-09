"""Turn Synthea's patients.csv into a small, clean seed file for the app.

Usage: python3 scripts/build_seed.py data/raw/patients.csv data/patients.seed.json

Synthea (https://github.com/synthetichealth/synthea) generates fictional
patients. This script keeps only the fields the app tracks, tidies them, and
assigns a status, which Synthea has no concept of.
"""

import csv
import json
import random
import re
import sys

# Synthea has no patient status, so assign one. Weighted so the list looks
# like a real practice: mostly active patients, some at each other stage.
STATUS_WEIGHTS = {"inquiry": 15, "onboarding": 15, "active": 55, "churned": 15}

# Fixed seed so every run (and every reviewer) gets the same statuses.
RANDOM_SEED = 42

STATE_CODES = {"Massachusetts": "MA"}

# Synthea writes this placeholder when it has no ZIP code for a town.
MISSING_ZIP = "00000"

# "998 Schmidt Skyway Unit 59" -> ("998 Schmidt Skyway", "Unit 59")
UNIT_PATTERN = re.compile(r"^(?P<line1>.+?)\s+(?P<line2>(?:Apt|Unit|Suite)\s+\S+)$")


def clean_name(value: str) -> str:
    """Synthea appends digits to names ("Sharyl439") to mark them synthetic."""
    return re.sub(r"\d+", "", value).strip()


def split_address(address: str) -> tuple[str, str | None]:
    match = UNIT_PATTERN.match(address.strip())
    if match:
        return match["line1"], match["line2"]
    return address.strip(), None


def build(rows: list[dict[str, str]]) -> list[dict[str, str | None]]:
    rng = random.Random(RANDOM_SEED)
    statuses = list(STATUS_WEIGHTS)
    weights = list(STATUS_WEIGHTS.values())

    patients = []
    for row in rows:
        if row["DEATHDATE"]:
            continue  # the app tracks current patients only
        if row["ZIP"] == MISSING_ZIP:
            continue  # keep only complete, realistic addresses

        line1, line2 = split_address(row["ADDRESS"])
        patients.append(
            {
                "firstName": clean_name(row["FIRST"]),
                "middleName": clean_name(row["MIDDLE"]) or None,
                "lastName": clean_name(row["LAST"]),
                "dateOfBirth": row["BIRTHDATE"],
                "status": rng.choices(statuses, weights)[0],
                "addressLine1": line1,
                "addressLine2": line2,
                "city": row["CITY"],
                "state": STATE_CODES[row["STATE"]],
                "postalCode": row["ZIP"],
            }
        )
    return patients


def main() -> None:
    source, destination = sys.argv[1], sys.argv[2]
    with open(source, newline="", encoding="utf-8") as f:
        patients = build(list(csv.DictReader(f)))
    with open(destination, "w", encoding="utf-8") as f:
        json.dump(patients, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print(f"Wrote {len(patients)} patients to {destination}")


if __name__ == "__main__":
    main()
