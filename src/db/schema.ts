import { integer, jsonb, pgTable, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";

// Single-row table (id = 1) holding the admin password hash created on first visit to /admin.
export const adminSettings = pgTable("admin_settings", {
  id: integer("id").primaryKey(),
  passwordHash: text("password_hash").notNull(),
  hint: varchar("hint", { length: 200 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const adminSessions = pgTable("admin_sessions", {
  token: varchar("token", { length: 128 }).primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const lodgeSubmissions = pgTable("lodge_submissions", {
  id: serial("id").primaryKey(),
  lodgeName: varchar("lodge_name", { length: 200 }).notNull(),
  state: varchar("state", { length: 100 }).notNull().default("Kerala"),
  district: varchar("district", { length: 100 }).notNull().default(""),
  city: varchar("city", { length: 120 }).notNull().default(""),
  place: varchar("place", { length: 200 }).notNull(),
  rooms: integer("rooms").notNull(),
  mobile: varchar("mobile", { length: 20 }).notNull(),
  mapsLink: text("maps_link"),
  latitude: varchar("latitude", { length: 32 }),
  longitude: varchar("longitude", { length: 32 }),
  photos: jsonb("photos").$type<string[]>().notNull().default([]),
  ratingSum: integer("rating_sum").notNull().default(0),
  ratingCount: integer("rating_count").notNull().default(0),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export type LodgeSubmission = typeof lodgeSubmissions.$inferSelect;
