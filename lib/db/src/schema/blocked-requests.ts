import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const blockedRequestsTable = pgTable("blocked_requests", {
  id: text("id").primaryKey(),
  clerkUserId: text("clerk_user_id"),
  feature: text("feature").notNull(),
  inputSummary: text("input_summary").notNull(),
  categories: text("categories").notNull().default("[]"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type BlockedRequest = typeof blockedRequestsTable.$inferSelect;
