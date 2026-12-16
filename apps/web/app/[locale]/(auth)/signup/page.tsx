import { AuthForm } from "@/components/auth-form";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth");
  return { title: t("signupTitle") };
}

export default function SignupPage() {
  return <AuthForm mode="signup" />;
}
