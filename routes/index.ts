export const ROUTES = {
  home: "/",
  login: "/login",
  signup: "/signup",
} as const;

export const AUTH_ROUTES: readonly string[] = [ROUTES.login, ROUTES.signup];
