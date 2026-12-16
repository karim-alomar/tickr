import { authClient } from "@/lib/auth-client";

let pending: Promise<unknown> | null = null;

export function startGuestSession() {
  pending ??= authClient.signIn
    .anonymous()
    .catch(() => null)
    .finally(() => {
      pending = null;
    });
  return pending;
}

export async function guestSessionSettled() {
  await pending;
}
