"use client";

import type { ReactNode } from "react";
import {
  type FieldValues,
  FormProvider,
  type SubmitHandler,
  type UseFormReturn,
} from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";

type FormProps<T extends FieldValues> = {
  form: UseFormReturn<T>;
  onSubmit: SubmitHandler<T>;
  submitLabel: string;
  isPending?: boolean;
  children: ReactNode;
  footer?: ReactNode;
};

export function Form<T extends FieldValues>({
  form,
  onSubmit,
  submitLabel,
  isPending = false,
  children,
  footer,
}: FormProps<T>) {
  const { errors, isSubmitting } = form.formState;
  const isLoading = isSubmitting || isPending;

  const submit: SubmitHandler<T> = async (values, event) => {
    try {
      await onSubmit(values, event);
    } catch {
      form.setError("root", { message: "Something went wrong. Try again." });
    }
  };

  return (
    <FormProvider {...form}>
      <form
        method="post"
        onSubmit={form.handleSubmit(submit)}
        aria-busy={isLoading}
        noValidate
      >
        <FieldGroup>
          {children}
          <FieldError errors={[errors.root]} />
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Spinner />}
            {submitLabel}
          </Button>
          {footer}
        </FieldGroup>
      </form>
    </FormProvider>
  );
}
