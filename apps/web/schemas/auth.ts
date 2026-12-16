import type { useTranslations } from "next-intl";
import { z } from "zod";

type ValidationTranslator = ReturnType<typeof useTranslations<"validation">>;

export const createLoginSchema = (t: ValidationTranslator) =>
  z.object({
    name: z.string(),
    email: z.email(t("email")),
    password: z.string().min(1, t("passwordRequired")),
  });

export const createSignupSchema = (t: ValidationTranslator) =>
  createLoginSchema(t).extend({
    name: z.string().trim().min(1, t("nameRequired")),
    password: z
      .string()
      .min(8, t("passwordMin", { min: 8 }))
      .max(128, t("passwordMax", { max: 128 })),
  });

export type AuthValues = z.infer<ReturnType<typeof createLoginSchema>>;
