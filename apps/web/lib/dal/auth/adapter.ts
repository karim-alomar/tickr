import "server-only";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "@/lib/prisma";

export const authDatabase = prismaAdapter(prisma, { provider: "postgresql" });
