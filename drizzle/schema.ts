import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, json } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Config Management System Tables

export const configs = mysqlTable("configs", {
  id: int("id").autoincrement().primaryKey(),
  service: varchar("service", { length: 255 }).notNull(),
  key: varchar("key", { length: 255 }).notNull(),
  env: mysqlEnum("env", ["dev", "staging", "prod"]).notNull(),
  value: json("value").notNull(),
  version: int("version").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Config = typeof configs.$inferSelect;
export type InsertConfig = typeof configs.$inferInsert;

export const configVersions = mysqlTable("configVersions", {
  id: int("id").autoincrement().primaryKey(),
  configId: int("configId").notNull(),
  version: int("version").notNull(),
  value: json("value").notNull(),
  author: varchar("author", { length: 255 }).default("system"),
  reason: text("reason"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ConfigVersion = typeof configVersions.$inferSelect;
export type InsertConfigVersion = typeof configVersions.$inferInsert;

export const auditLogs = mysqlTable("auditLogs", {
  id: int("id").autoincrement().primaryKey(),
  configId: int("configId").notNull(),
  service: varchar("service", { length: 255 }).notNull(),
  key: varchar("key", { length: 255 }).notNull(),
  env: mysqlEnum("env", ["dev", "staging", "prod"]).notNull(),
  action: mysqlEnum("action", ["create", "update", "delete", "rollback"]).notNull(),
  oldValue: json("oldValue"),
  newValue: json("newValue"),
  author: varchar("author", { length: 255 }).default("system"),
  reason: text("reason"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;
