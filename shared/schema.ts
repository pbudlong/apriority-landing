import { pgTable, text, serial, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const waitlistUsers = pgTable("waitlist_users", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull().unique(),
  debtTypes: text("debt_types").array().default([]),
  totalDebt: text("total_debt").default(""),
  queuePosition: integer("queue_position").notNull(),
  joinedAt: text("joined_at").notNull(),
  isSelected: boolean("is_selected").default(false),
  accessCode: text("access_code"),
  selectedAt: text("selected_at"),
});

export const insertWaitlistUserSchema = createInsertSchema(waitlistUsers).omit({
  id: true,
  queuePosition: true,
  joinedAt: true,
  isSelected: true,
  accessCode: true,
  selectedAt: true
});

export type InsertWaitlistUser = z.infer<typeof insertWaitlistUserSchema>;
export type WaitlistUser = typeof waitlistUsers.$inferSelect;

// Keep the users table as is
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
