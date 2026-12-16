import "server-only";

import { authDatabase } from "@/lib/dal/auth/adapter";
import { mergeGuestIntoUser } from "@/lib/dal/user";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { anonymous } from "better-auth/plugins";

export const auth = betterAuth({
  database: authDatabase,
  emailAndPassword: { enabled: true },
  plugins: [
    anonymous({
      onLinkAccount: ({ anonymousUser, newUser }) =>
        mergeGuestIntoUser(anonymousUser.user.id, newUser.user.id),
      disableDeleteAnonymousUser: true,
    }),
    nextCookies(),
  ],
});
