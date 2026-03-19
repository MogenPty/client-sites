import { sql } from "drizzle-orm";
import {
  boolean,
  foreignKey,
  jsonb,
  pgSchema,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * Neon Auth Schema (Managed)
 */
export const neonAuth = pgSchema("neon_auth");

export const userInNeonAuth = neonAuth.table(
  "user",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    name: text().notNull(),
    email: text().notNull(),
    emailVerified: boolean().notNull(),
    image: text(),
    createdAt: timestamp({ withTimezone: true, mode: "string" })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp({ withTimezone: true, mode: "string" })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    role: text(),
    banned: boolean(),
    banReason: text(),
    banExpires: timestamp({ withTimezone: true, mode: "string" }),
  },
  (table) => [unique("user_email_key").on(table.email)],
);

/**
 * Application Tables (Public Schema)
 */
export const tenants = pgTable(
  "tenants",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    tenantCode: text("tenant_code").notNull(),
    name: text().notNull(),
    template: text().notNull(),
    logo: text(),
    theme: jsonb().notNull(),
    forcedDomain: text("forced_domain"),
    createdAt: timestamp("created_at", { mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [unique("tenants_tenant_code_unique").on(table.tenantCode)],
);

export const domains = pgTable(
  "domains",
  {
    domain: text().primaryKey().notNull(),
    tenantId: uuid("tenant_id").notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.tenantId],
      foreignColumns: [tenants.id],
      name: "domains_tenant_id_tenants_id_fk",
    }).onDelete("cascade"),
  ],
);

export const pages = pgTable(
  "pages",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    tenantId: uuid("tenant_id").notNull(),
    slug: text().notNull(),
    title: text().notNull(),
    components: jsonb().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.tenantId],
      foreignColumns: [tenants.id],
      name: "pages_tenant_id_tenants_id_fk",
    }).onDelete("cascade"),
  ],
);

export const tenantUsers = pgTable(
  "tenant_users",
  {
    tenantId: uuid("tenant_id").notNull(),
    userId: text("user_id").notNull(),
    role: text().default("editor").notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.tenantId],
      foreignColumns: [tenants.id],
      name: "tenant_users_tenant_id_tenants_id_fk",
    }).onDelete("cascade"),
    primaryKey({
      columns: [table.tenantId, table.userId],
      name: "tenant_users_tenant_id_user_id_pk",
    }),
  ],
);
