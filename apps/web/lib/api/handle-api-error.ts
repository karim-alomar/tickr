import "server-only";

import { routing } from "@/i18n/routing";
import type { ApiErrorResponse } from "@/types/api";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { type NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { ApiError, HttpStatusCode } from "./api-error";

function getRequestLocale(request: NextRequest) {
  const language = request.headers.get("accept-language")?.slice(0, 2);
  return hasLocale(routing.locales, language)
    ? language
    : routing.defaultLocale;
}

function toApiError(error: unknown, name: string) {
  if (error instanceof ApiError) return error;
  if (error instanceof ZodError || error instanceof SyntaxError) {
    return new ApiError("invalidRequest", HttpStatusCode.BAD_REQUEST);
  }
  console.error(`[api] ${name} failed`, error);
  return new ApiError("serverError", HttpStatusCode.INTERNAL_SERVER_ERROR);
}

export async function handleApiError(
  error: unknown,
  actionName: string,
  request: NextRequest,
) {
  const { key, status } = toApiError(error, actionName);
  const t = await getTranslations({
    locale: getRequestLocale(request),
    namespace: "apiErrors",
  });

  return NextResponse.json<ApiErrorResponse>(
    { message: { error: { title: t(key) } } },
    { status },
  );
}
