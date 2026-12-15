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
import { authClient } from "@/lib/auth-client";
import { guestSessionSettled } from "@/lib/guest-session";
import { type AuthValues, loginSchema, signupSchema } from "@/schema/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const isSignup = mode === "signup";
  const title = isSignup ? "Create an account" : "Log in";

  const form = useForm<AuthValues>({
    resolver: zodResolver(isSignup ? signupSchema : loginSchema),
    defaultValues: { name: "", email: "", password: "" },
  });
  const { isSubmitting } = form.formState;

  async function onSubmit({ name, email, password }: AuthValues) {
    await guestSessionSettled();
    const { error } = isSignup
      ? await authClient.signUp.email({ name, email, password })
      : await authClient.signIn.email({ email, password });
    if (error) {
      form.setError("root", {
        message: error.message || "Something went wrong. Try again.",
      });
      return;
    }
    window.location.reload();
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>
          <h1>{title}</h1>
        </CardTitle>
        <CardDescription>
          What you did as a guest moves to your account.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form
          form={form}
          onSubmit={onSubmit}
          submitLabel={title}
          isPending={isSubmitting}
          footer={
            <FieldDescription className="text-center">
              {isSignup ? "Already have an account? " : "New here? "}
              <Link href={isSignup ? "/login" : "/signup"}>
                {isSignup ? "Log in" : "Create an account"}
              </Link>
            </FieldDescription>
          }
        >
          {isSignup && (
            <FormInput<AuthValues>
              name="name"
              label="Name"
              autoComplete="name"
            />
          )}
          <FormInput<AuthValues>
            name="email"
            label="Email"
            type="email"
            autoComplete="email"
          />
          <FormInput<AuthValues>
            name="password"
            label="Password"
            type="password"
            autoComplete={isSignup ? "new-password" : "current-password"}
          />
        </Form>
      </CardContent>
    </Card>
  );
}
