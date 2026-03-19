import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./db/schema";
import { requireEnv } from "./utils";

const databaseUrl = requireEnv("DATABASE_URL");

const sql = neon(databaseUrl);

export const db = drizzle(sql, { schema });
