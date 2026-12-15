import { AddPatientSheet } from "@/components/patients/add-patient-sheet";
import { PatientTable } from "@/components/patients/patient-table";

export default function PatientsPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
      <header className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Patients</h1>
          <p className="text-sm text-muted-foreground">
            Everyone in your practice, from first inquiry onward.
          </p>
        </div>
        <AddPatientSheet />
      </header>
      <PatientTable />
    </main>
  );
}
