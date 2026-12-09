import { Badge } from "@/components/ui/badge";
import {
  PATIENT_STATUS_LABELS,
  type PatientStatus,
} from "@/lib/patients/constants";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<PatientStatus, string> = {
  inquiry: "border-sky-200 bg-sky-50 text-sky-800",
  onboarding: "border-amber-200 bg-amber-50 text-amber-800",
  active: "border-emerald-200 bg-emerald-50 text-emerald-800",
  churned: "border-zinc-200 bg-zinc-100 text-zinc-600",
};

export function PatientStatusBadge({ status }: { status: PatientStatus }) {
  return (
    <Badge variant="outline" className={cn(STATUS_STYLES[status])}>
      {PATIENT_STATUS_LABELS[status]}
    </Badge>
  );
}
