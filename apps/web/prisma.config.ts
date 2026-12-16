import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Direct connection: migrations should not go through Neon's pooler.
    // Not env(): it throws when the variable is missing, which would break the
    // `prisma generate` in postinstall on CI and fresh clones.
    url: process.env.DATABASE_URL_UNPOOLED,
  },
});
