import type messages from "@/i18n/messages/en.json";

type AuthErrorKey = keyof typeof messages.authErrors;

export const AUTH_ERROR_KEYS: Partial<Record<string, AuthErrorKey>> = {
  INVALID_EMAIL_OR_PASSWORD: "invalidEmailOrPassword",
  INVALID_EMAIL: "invalidEmail",
  INVALID_PASSWORD: "invalidPassword",
  PASSWORD_TOO_SHORT: "passwordTooShort",
  PASSWORD_TOO_LONG: "passwordTooLong",
  USER_ALREADY_EXISTS: "userAlreadyExists",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "userAlreadyExists",
  FAILED_TO_CREATE_USER: "failedToCreateUser",
  FAILED_TO_CREATE_SESSION: "failedToCreateSession",
  CROSS_SITE_NAVIGATION_LOGIN_BLOCKED: "crossSiteLoginBlocked",
  INVALID_ORIGIN: "invalidOrigin",
  MISSING_OR_NULL_ORIGIN: "invalidOrigin",
};
