import { z } from "zod";

export const mergeGuestSchema = z
  .object({
    guestId: z.string().min(1),
    userId: z.string().min(1),
  })
  .refine(({ guestId, userId }) => guestId !== userId, {
    error: "A guest can't be merged into itself",
  });
