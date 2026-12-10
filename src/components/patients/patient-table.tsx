"use client";

import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { PatientStatusBadge } from "@/components/patients/patient-status-badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { fetchPatients } from "@/lib/patients/api-client";
import {
  calculateAge,
  formatCityLine,
  formatDate,
  formatPatientName,
  formatStreet,
} from "@/lib/patients/format";
import type { Patient } from "@/lib/patients/types";

const COLUMNS = ["Name", "Date of birth", "Status", "Address"];
const PAGE_SIZE = 25;

export function PatientTable() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  useEffect(() => {
    const id = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(id);
  }, [search]);
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["patients", { q: debouncedSearch, pageSize: PAGE_SIZE }],
    queryFn: () => fetchPatients({ q: debouncedSearch, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });

  if (isError) {
    return (
      <div
        role="alert"
        className="flex flex-col items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-6"
      >
        <div>
          <p className="font-medium">Couldn&apos;t load patients</p>
          <p className="text-sm text-muted-foreground">{error.message}</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <Input
          aria-label="Search patients by name"
          placeholder="Search by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Button
          onClick={() => setSearch("")}
          variant="outline"
          disabled={!search}
        >
          Clear
        </Button>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              {COLUMNS.map((column) => (
                <TableHead key={column}>{column}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isPending ? (
              <LoadingRows />
            ) : data.data.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={COLUMNS.length}
                  className="h-32 text-center text-muted-foreground"
                >
                  {debouncedSearch
                    ? `No patients match "${debouncedSearch}"`
                    : "No patients yet."}
                </TableCell>
              </TableRow>
            ) : (
              data.data.map((patient) => (
                <PatientRow key={patient.id} patient={patient} />
              ))
            )}
          </TableBody>
        </Table>
      </div>
      {data && data.pagination.total > 0 && (
        <p className="text-sm text-muted-foreground">
          Showing {data.data.length} of {data.pagination.total} patients
        </p>
      )}
    </div>
  );
}

function PatientRow({ patient }: { patient: Patient }) {
  return (
    <TableRow>
      <TableCell className="font-medium">
        {formatPatientName(patient)}
      </TableCell>
      <TableCell>
        {formatDate(patient.dateOfBirth)}
        <span className="ml-2 text-muted-foreground">
          {calculateAge(patient.dateOfBirth)} yrs
        </span>
      </TableCell>
      <TableCell>
        <PatientStatusBadge status={patient.status} />
      </TableCell>
      <TableCell>
        <div>{formatStreet(patient)}</div>
        <div className="text-muted-foreground">{formatCityLine(patient)}</div>
      </TableCell>
    </TableRow>
  );
}

function LoadingRows() {
  return Array.from({ length: 8 }, (_, row) => (
    <TableRow key={row}>
      {COLUMNS.map((column) => (
        <TableCell key={column}>
          <Skeleton className="h-5 w-full max-w-48" />
        </TableCell>
      ))}
    </TableRow>
  ));
}
