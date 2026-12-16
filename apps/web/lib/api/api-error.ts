import type messages from "@/i18n/messages/en.json";

type ApiErrorKey = keyof typeof messages.apiErrors;

export enum HttpStatusCode {
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  INTERNAL_SERVER_ERROR = 500,
}

export class ApiError extends Error {
  constructor(
    readonly key: ApiErrorKey,
    readonly status: HttpStatusCode,
  ) {
    super(key);
    this.name = "ApiError";
  }
}
