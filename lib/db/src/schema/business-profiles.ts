import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const businessProfilesTable = pgTable("business_profiles", {
  id: text("id").primaryKey(),
  clerkUserId: text("clerk_user_id").notNull().unique(),
  businessName: text("business_name"),
  industry: text("industry"),
  productType: text("product_type"),
  targetAudience: text("target_audience"),
  brandVoice: text("brand_voice"),
  website: text("website"),
  instagramHandle: text("instagram_handle"),
  preferredPlatform: text("preferred_platform").default("Instagram"),
  preferredStyle: text("preferred_style").default("Engaging & Authentic"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertBusinessProfileSchema = createInsertSchema(businessProfilesTable).omit({
  createdAt: true,
  updatedAt: true,
});

export type InsertBusinessProfile = z.infer<typeof insertBusinessProfileSchema>;
export type BusinessProfile = typeof businessProfilesTable.$inferSelect;
