import { authClient } from "@/lib/auth-client";

let pending: Promise<boolean> | null = null;

export function startGuestSession() {
  pending ??= authClient.signIn
    .anonymous()
    .then(({ error }) => !error)
    .catch(() => false)
    .finally(() => {
      pending = null;
    });
  return pending;
}

export async function guestSessionSettled() {
  await pending;
}
