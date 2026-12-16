"use client";

import { Button } from "@/components/ui/button";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import {
  type FieldValues,
  FormProvider,
  type SubmitHandler,
  type UseFormReturn,
} from "react-hook-form";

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
  const t = useTranslations("common");
  const { errors, isSubmitting } = form.formState;
  const isLoading = isSubmitting || isPending;

  const submit: SubmitHandler<T> = async (values, event) => {
    try {
      await onSubmit(values, event);
    } catch {
      form.setError("root", { message: t("genericError") });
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
            {isLoading && <Spinner aria-label={t("loading")} />}
            {submitLabel}
          </Button>
          {footer}
        </FieldGroup>
      </form>
    </FormProvider>
  );
}
