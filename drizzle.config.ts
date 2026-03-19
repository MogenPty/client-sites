import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schemaFilter: ["public", "neon_auth"],
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL || "",
  },
});
