"use client";

import { Form, FormInput } from "@/components/form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FieldDescription } from "@/components/ui/field";
import { useAuthErrorMessage } from "@/hooks/use-auth-error-message";
import { Link } from "@/i18n/navigation";
import { authClient } from "@/lib/auth-client";
import { guestSessionSettled } from "@/lib/guest-session";
import { ROUTES } from "@/routes";
import {
  type AuthValues,
  createLoginSchema,
  createSignupSchema,
} from "@/schemas/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const isSignup = mode === "signup";
  const t = useTranslations("auth");
  const tValidation = useTranslations("validation");
  const getAuthErrorMessage = useAuthErrorMessage();
  const title = t(isSignup ? "signupTitle" : "loginTitle");

  const form = useForm<AuthValues>({
    resolver: zodResolver(
      isSignup
        ? createSignupSchema(tValidation)
        : createLoginSchema(tValidation),
    ),
    defaultValues: { name: "", email: "", password: "" },
  });
  const { isSubmitting } = form.formState;

  async function onSubmit({ name, email, password }: AuthValues) {
    await guestSessionSettled();
    const { error } = isSignup
      ? await authClient.signUp.email({ name, email, password })
      : await authClient.signIn.email({ email, password });
    if (error) {
      form.setError("root", { message: getAuthErrorMessage(error) });
      return;
    }
    window.location.reload();
  }

  return (
    <Card className="w-full max-w-md shadow-float [--card-spacing:--spacing(7)]">
      <CardHeader>
        <CardTitle>
          <h1 className="text-2xl font-bold">{title}</h1>
        </CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form
          form={form}
          onSubmit={onSubmit}
          submitLabel={title}
          isPending={isSubmitting}
          footer={
            <FieldDescription className="text-center">
              {t.rich(isSignup ? "signupFooter" : "loginFooter", {
                link: (chunks) => (
                  <Link href={isSignup ? ROUTES.login : ROUTES.signup}>
                    {chunks}
                  </Link>
                ),
              })}
            </FieldDescription>
          }
        >
          {isSignup && (
            <FormInput<AuthValues>
              name="name"
              label={t("name")}
              autoComplete="name"
            />
          )}
          <FormInput<AuthValues>
            name="email"
            label={t("email")}
            type="email"
            autoComplete="email"
          />
          <FormInput<AuthValues>
            name="password"
            label={t("password")}
            type="password"
            autoComplete={isSignup ? "new-password" : "current-password"}
          />
        </Form>
      </CardContent>
    </Card>
  );
}
