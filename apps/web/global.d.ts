import type { routing } from "@/i18n/routing";
import type messages from "@/i18n/messages/en.json";
import type { RequestError } from "@/lib/request-error";

declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}

declare module "@tanstack/react-query" {
  interface Register {
    defaultError: RequestError;
  }
}
