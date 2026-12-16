"use client";

import { AUTH_ERROR_KEYS } from "@/config/auth-errors";
import { useTranslations } from "next-intl";

type AuthError = { code?: string; status?: number };

export function useAuthErrorMessage() {
  const t = useTranslations("authErrors");

  return ({ code, status }: AuthError) => {
    if (status === 429) return t("rateLimited");
    return t((code && AUTH_ERROR_KEYS[code]) || "unknown");
  };
}
