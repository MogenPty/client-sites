import { relations } from "drizzle-orm";
import {
  boolean,
  jsonb,
  pgEnum,
  pgSchema,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

export const neonAuth = pgSchema("neon_auth");

export const tenants = pgTable("tenants", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantCode: text("tenant_code").notNull().unique(), // The human-readable identifier (e.g. vusimuzi)
  name: text("name").notNull(),
  template: text("template").notNull(),
  logo: text("logo"),
  theme: jsonb("theme").notNull(),
  forcedDomain: text("forced_domain"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const domains = pgTable("domains", {
  domain: text("domain").primaryKey(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" }),
});

export const pages = pgTable(
  "pages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    components: jsonb("components").notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    unique("pages_tenant_id_slug_unique").on(table.tenantId, table.slug),
  ],
);

export const globalRoleEnum = pgEnum("global_role", [
  "system_admin",
  "system_user",
  "none",
]);

export const userInNeonAuth = neonAuth.table(
  "user",
  {
    id: uuid("id").defaultRandom().primaryKey().notNull(),
    email: text("email").notNull(),
    emailVerified: timestamp("email_verified"),
    name: text("name"),
    image: text("image"),
    role: text("role").notNull(),
    banned: boolean("banned").default(false).notNull(),
    banReason: text("ban_reason"),
    banExpires: timestamp("ban_expires"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [unique("user_email_key").on(table.email)],
);

export const users = pgTable("user", {
  id: text("id").primaryKey(), // Neon Auth ID
  email: text("email").notNull().unique(),
  emailVerified: timestamp("email_verified"), // Better Auth uses timestamp for verification date
  image: text("image"),
  name: text("name"),
  globalRole: globalRoleEnum("global_role").default("none").notNull(), // 'system_admin', 'system_user', 'none'
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const tenantUsers = pgTable(
  "tenant_users",
  {
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: text("role").default("editor").notNull(), // 'admin', 'editor'
  },
  (table) => [primaryKey({ columns: [table.tenantId, table.userId] })],
);

export const usersRelations = relations(users, ({ many }) => ({
  tenantUsers: many(tenantUsers),
}));

export const tenantUsersRelations = relations(tenantUsers, ({ one }) => ({
  user: one(users, {
    fields: [tenantUsers.userId],
    references: [users.id],
  }),
  tenant: one(tenants, {
    fields: [tenantUsers.tenantId],
    references: [tenants.id],
  }),
}));

export const tenantsRelations = relations(tenants, ({ many }) => ({
  domains: many(domains),
  pages: many(pages),
}));

export const domainsRelations = relations(domains, ({ one }) => ({
  tenant: one(tenants, {
    fields: [domains.tenantId],
    references: [tenants.id],
  }),
}));

export const pagesRelations = relations(pages, ({ one }) => ({
  tenant: one(tenants, {
    fields: [pages.tenantId],
    references: [tenants.id],
  }),
}));
