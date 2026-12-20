import { PERIODS, STOCK_SYMBOLS } from "@tickr/shared";
import { z } from "zod";

export const historyRequestSchema = z.object({
  symbol: z.enum(STOCK_SYMBOLS),
  period: z.enum(PERIODS),
});
