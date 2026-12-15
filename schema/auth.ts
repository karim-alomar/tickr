import { z } from "zod";

export const loginSchema = z.object({
  name: z.string(),
  email: z.email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

export const signupSchema = loginSchema.extend({
  name: z.string().trim().min(1, "Enter your name"),
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .max(128, "Use at most 128 characters"),
});

export type AuthValues = z.infer<typeof loginSchema>;
