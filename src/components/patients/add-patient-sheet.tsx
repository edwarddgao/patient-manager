"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  PATIENT_STATUS_LABELS,
  PATIENT_STATUSES,
  US_STATES,
} from "@/lib/patients/constants";

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

export function AddPatientSheet() {
  const [open, setOpen] = useState(false);

  // TODO: useForm with zodResolver(patientInputSchema). Mind z.input vs z.output.
  // TODO: useMutation with createPatient. On success: invalidate ["patients"],
  //       close the sheet and reset the form. On a 400: map error.fieldErrors
  //       onto the fields with form.setError.
  // TODO: closing with unsaved input shouldn't keep stale values next time.

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button>Add patient</Button>
      </SheetTrigger>

      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Add patient</SheetTitle>
          <SheetDescription>
            Fields marked optional can be left blank.
          </SheetDescription>
        </SheetHeader>

        {/* TODO: handle submit */}
        <form noValidate className="flex flex-col gap-4 px-4">
          <Field id="firstName" label="First name">
            <Input id="firstName" autoComplete="given-name" />
          </Field>

          <Field id="middleName" label="Middle name (optional)">
            <Input id="middleName" autoComplete="additional-name" />
          </Field>

          <Field id="lastName" label="Last name">
            <Input id="lastName" autoComplete="family-name" />
          </Field>

          <Field id="dateOfBirth" label="Date of birth">
            <Input
              id="dateOfBirth"
              type="date"
              min="1900-01-01"
              max={todayIsoDate()}
              autoComplete="bday"
            />
          </Field>

          {/* TODO: this Select isn't a native input, so it can't be wired the
              same way as the <Input>s. Default status is "inquiry". */}
          <Field id="status" label="Status">
            <Select>
              <SelectTrigger id="status" className="w-full">
                <SelectValue placeholder="Choose a status" />
              </SelectTrigger>
              <SelectContent>
                {PATIENT_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {PATIENT_STATUS_LABELS[status]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field id="addressLine1" label="Street address">
            <Input id="addressLine1" autoComplete="address-line1" />
          </Field>

          <Field id="addressLine2" label="Apt / unit (optional)">
            <Input id="addressLine2" autoComplete="address-line2" />
          </Field>

          <Field id="city" label="City">
            <Input id="city" autoComplete="address-level2" />
          </Field>

          {/* TODO: same as status. */}
          <Field id="state" label="State">
            <Select>
              <SelectTrigger id="state" className="w-full">
                <SelectValue placeholder="Choose a state" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(US_STATES).map(([code, name]) => (
                  <SelectItem key={code} value={code}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field id="postalCode" label="ZIP code">
            <Input
              id="postalCode"
              inputMode="numeric"
              autoComplete="postal-code"
            />
          </Field>

          <SheetFooter className="px-0">
            {/* TODO: disable and show progress while saving. */}
            <Button type="submit">Save patient</Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}

function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {/* TODO: show this field's error message here, linked with aria-describedby. */}
    </div>
  );
}
