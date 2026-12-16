import "server-only";

import { getSession } from "@/lib/session";
import { unstable_rethrow } from "next/navigation";
import type { NextRequest, NextResponse } from "next/server";
import { ApiError, HttpStatusCode } from "./api-error";
import { handleApiError } from "./handle-api-error";

type Session = NonNullable<Awaited<ReturnType<typeof getSession>>>;

type ApiHandlerArgs = {
  request: NextRequest;
  user: Session["user"];
};

export function apiHandler(
  actionName: string,
  handler: (args: ApiHandlerArgs) => Promise<NextResponse>,
) {
  return async (request: NextRequest) => {
    try {
      const session = await getSession();
      if (!session) {
        throw new ApiError("unauthorized", HttpStatusCode.UNAUTHORIZED);
      }
      return await handler({ request, user: session.user });
    } catch (error) {
      unstable_rethrow(error);
      return handleApiError(error, actionName, request);
    }
  };
}
