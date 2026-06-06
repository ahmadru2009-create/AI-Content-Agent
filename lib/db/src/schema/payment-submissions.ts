import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const paymentSubmissionsTable = pgTable("payment_submissions", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  whatsapp: text("whatsapp").notNull(),
  plan: text("plan").notNull(),
  amount: integer("amount").notNull(),
  txnId: text("txn_id").notNull().default(""),
  status: text("status").notNull().default("pending"),
  accessToken: text("access_token"),
  expiresAt: timestamp("expires_at"),
  adminNote: text("admin_note"),
  usageCount: integer("usage_count").notNull().default(0),
  usageResetAt: timestamp("usage_reset_at"),
  // Payment proof: UTR/transaction ID stored in txnId; screenshot stored here
  screenshotData: text("screenshot_data"),
  // Razorpay fields (reserved for future upgrade)
  razorpayOrderId: text("razorpay_order_id"),
  razorpayPaymentId: text("razorpay_payment_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  approvedAt: timestamp("approved_at"),
});

export const insertPaymentSubmissionSchema = createInsertSchema(
  paymentSubmissionsTable
).omit({
  accessToken: true,
  expiresAt: true,
  adminNote: true,
  approvedAt: true,
  createdAt: true,
  razorpayOrderId: true,
  razorpayPaymentId: true,
  usageCount: true,
  usageResetAt: true,
});

export type InsertPaymentSubmission = z.infer<typeof insertPaymentSubmissionSchema>;
export type PaymentSubmission = typeof paymentSubmissionsTable.$inferSelect;
