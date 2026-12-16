import type { StockSymbol } from "@tickr/shared";
import type { Route } from "next";

export const ROUTES = {
  home: "/",
  stock: (symbol: StockSymbol) => `/stocks/${symbol}` as Route,
  login: "/login",
  signup: "/signup",
} as const;

export const AUTH_ROUTES: readonly string[] = [ROUTES.login, ROUTES.signup];
