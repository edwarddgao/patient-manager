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
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PatientInput, patientInputSchema } from "@/lib/patients/validation";
import { ApiError, createPatient } from "@/lib/patients/api-client";
import { useMutation, useQueryClient } from "@tanstack/react-query";

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

export function AddPatientSheet() {
  const [open, setOpen] = useState(false);

  const form = useForm({
    mode: "onTouched",
    resolver: zodResolver(patientInputSchema),
    defaultValues: {
      firstName: "",
      middleName: "",
      lastName: "",
      dateOfBirth: "",
      status: "inquiry",
      addressLine1: "",
      addressLine2: "",
      city: "",
      state: undefined,
      postalCode: "",
    },
  });
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: createPatient,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      setOpen(false);
      form.reset();
    },
    onError: (error) => {
      if (!(error instanceof ApiError)) return;

      // Show server validation errors on form fields
      for (const field in error.fieldErrors) {
        const message = error.fieldErrors[field][0];
        form.setError(field as keyof PatientInput, { message });
      }
    },
  });

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (mutation.isPending) return; // don't close while submitting form
        setOpen(next);
        if (!next) {
          form.reset();
          mutation.reset();
        }
      }}
    >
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

        <form
          noValidate
          onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
          className="flex flex-col gap-4 px-4"
        >
          <Field
            id="firstName"
            label="First name"
            error={form.formState.errors.firstName?.message}
          >
            <Input
              id="firstName"
              autoComplete="given-name"
              {...form.register("firstName")}
            />
          </Field>

          <Field
            id="middleName"
            label="Middle name (optional)"
            error={form.formState.errors.middleName?.message}
          >
            <Input
              id="middleName"
              autoComplete="additional-name"
              {...form.register("middleName")}
            />
          </Field>

          <Field
            id="lastName"
            label="Last name"
            error={form.formState.errors.lastName?.message}
          >
            <Input
              id="lastName"
              autoComplete="family-name"
              {...form.register("lastName")}
            />
          </Field>

          <Field
            id="dateOfBirth"
            label="Date of birth"
            error={form.formState.errors.dateOfBirth?.message}
          >
            <Input
              id="dateOfBirth"
              type="date"
              min="1900-01-01"
              max={todayIsoDate()}
              autoComplete="bday"
              {...form.register("dateOfBirth")}
            />
          </Field>

          <Field
            id="status"
            label="Status"
            error={form.formState.errors.status?.message}
          >
            <Controller
              control={form.control}
              name="status"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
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
              )}
            />
          </Field>

          <Field
            id="addressLine1"
            label="Street address"
            error={form.formState.errors.addressLine1?.message}
          >
            <Input
              id="addressLine1"
              autoComplete="address-line1"
              {...form.register("addressLine1")}
            />
          </Field>

          <Field
            id="addressLine2"
            label="Apt / unit (optional)"
            error={form.formState.errors.addressLine2?.message}
          >
            <Input
              id="addressLine2"
              autoComplete="address-line2"
              {...form.register("addressLine2")}
            />
          </Field>

          <Field
            id="city"
            label="City"
            error={form.formState.errors.city?.message}
          >
            <Input
              id="city"
              autoComplete="address-level2"
              {...form.register("city")}
            />
          </Field>

          <Field
            id="state"
            label="State"
            error={form.formState.errors.state?.message}
          >
            <Controller
              control={form.control}
              name="state"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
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
              )}
            />
          </Field>

          <Field
            id="postalCode"
            label="ZIP code"
            error={form.formState.errors.postalCode?.message}
          >
            <Input
              id="postalCode"
              inputMode="numeric"
              autoComplete="postal-code"
              {...form.register("postalCode")}
            />
          </Field>

          <SheetFooter className="px-0">
            {mutation.isError && !hasFieldErrors(mutation.error) && (
              <p role="alert" className="text-sm text-destructive">
                {mutation.error instanceof ApiError
                  ? mutation.error.message
                  : "Couldn't reach the server. Please try again."}
              </p>
            )}
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Saving..." : "Save patient"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}

/** True when the error is a server 400 whose messages are shown on the fields. */
function hasFieldErrors(error: Error) {
  return error instanceof ApiError && Object.keys(error.fieldErrors).length > 0;
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
