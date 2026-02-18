import "dotenv/config";
import { sql } from "drizzle-orm";
import { db } from "../lib/db";

async function test() {
  try {
    const result = await db.execute(sql`SELECT 1`);
    console.log("Connection successful:", result);
  } catch (e) {
    console.error("Connection failed:", e);
  }
}

test();
