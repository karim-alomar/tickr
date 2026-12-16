"use client";

import { type ComponentProps, useId } from "react";
import { type FieldPath, type FieldValues, useFormContext } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type FormInputProps<T extends FieldValues> = Omit<
  ComponentProps<typeof Input>,
  "name" | "id"
> & {
  name: FieldPath<T>;
  label: string;
};

export function FormInput<T extends FieldValues>({
  name,
  label,
  ...props
}: FormInputProps<T>) {
  const id = useId();
  const { register, getFieldState, formState } = useFormContext<T>();
  const { error, invalid } = getFieldState(name, formState);

  return (
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input id={id} aria-invalid={invalid} {...props} {...register(name)} />
      <FieldError errors={[error]} />
    </Field>
  );
}
