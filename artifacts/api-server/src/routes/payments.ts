import { Router } from "express";
import { createHmac } from "node:crypto";
import Razorpay from "razorpay";
import { db, paymentSubmissionsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";

const router = Router();

const PLAN_AMOUNTS: Record<string, number> = {
  starter: 199,
  pro: 499,
  agency: 999,
};

// ─── Plan duration (days) ─────────────────────────────────────────────────────
const PLAN_DURATION_DAYS = 30;

function getRazorpay() {
  const keyId = process.env["RAZORPAY_KEY_ID"];
  const keySecret = process.env["RAZORPAY_KEY_SECRET"];
  if (!keyId || !keySecret) return null;
  return { instance: new Razorpay({ key_id: keyId, key_secret: keySecret }), keyId, keySecret };
}

const SubmitSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  whatsapp: z.string().min(10),
  plan: z.enum(["starter", "pro", "agency"]),
  txnId: z.string().min(1),
});

const CreateOrderSchema = z.object({
  plan: z.enum(["starter", "pro", "agency"]),
  name: z.string().min(1),
  email: z.string().email(),
  whatsapp: z.string().min(10),
});

const VerifyPaymentSchema = z.object({
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
  plan: z.enum(["starter", "pro", "agency"]),
  name: z.string().min(1),
  email: z.string().email(),
  whatsapp: z.string().min(10),
});

// ─── POST /api/payments/submit  (manual UPI fallback) ─────────────────────────
router.post("/payments/submit", async (req, res) => {
  const parsed = SubmitSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", issues: parsed.error.issues });
    return;
  }

  const { name, email, whatsapp, plan, txnId } = parsed.data;
  const amount = PLAN_AMOUNTS[plan]!;
  const id = crypto.randomUUID();

  try {
    await db.insert(paymentSubmissionsTable).values({
      id,
      name,
      email: email.toLowerCase().trim(),
      whatsapp,
      plan,
      amount,
      txnId,
      status: "pending",
    });

    res.json({ id, status: "pending", message: "Submission received. You will be notified on WhatsApp once activated." });
  } catch (err) {
    req.log.error({ err }, "Failed to save payment submission");
    res.status(500).json({ error: "Failed to save submission" });
  }
});

// ─── POST /api/payments/create-order  (Razorpay) ──────────────────────────────
router.post("/payments/create-order", async (req, res) => {
  const parsed = CreateOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const rzp = getRazorpay();
  if (!rzp) {
    res.status(503).json({ error: "Online payment not configured. Use manual UPI transfer instead.", code: "RAZORPAY_NOT_CONFIGURED" });
    return;
  }

  const { plan, name, email } = parsed.data;
  const amountPaise = PLAN_AMOUNTS[plan]! * 100;

  try {
    const order = await rzp.instance.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `cf_${Date.now()}`,
      notes: { plan, name, email },
    });

    res.json({
      orderId: order.id,
      amount: amountPaise,
      currency: "INR",
      keyId: rzp.keyId,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create Razorpay order");
    res.status(500).json({ error: "Failed to create payment order. Please try the manual UPI option." });
  }
});

// ─── POST /api/payments/razorpay-verify  (auto-activation) ───────────────────
router.post("/payments/razorpay-verify", async (req, res) => {
  const parsed = VerifyPaymentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const rzp = getRazorpay();
  if (!rzp) {
    res.status(503).json({ error: "Payment gateway not configured.", code: "RAZORPAY_NOT_CONFIGURED" });
    return;
  }

  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, plan, name, email, whatsapp } = parsed.data;

  // Cryptographic signature verification — cannot be bypassed from client
  const expectedSig = createHmac("sha256", rzp.keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");

  if (expectedSig !== razorpaySignature) {
    req.log.warn({ razorpayOrderId, razorpayPaymentId }, "Razorpay signature mismatch — possible tampering");
    res.status(400).json({ error: "Payment verification failed. Please contact support.", code: "INVALID_SIGNATURE" });
    return;
  }

  // Check for duplicate activation (idempotency)
  const existing = await db
    .select()
    .from(paymentSubmissionsTable)
    .where(eq(paymentSubmissionsTable.razorpayPaymentId, razorpayPaymentId))
    .limit(1);

  if (existing.length) {
    const row = existing[0]!;
    res.json({
      status: "activated",
      plan: row.plan,
      accessToken: row.accessToken,
      expiresAt: row.expiresAt,
      activatedAt: row.approvedAt,
      name: row.name,
      submissionId: row.id,
    });
    return;
  }

  // Auto-activate subscription
  const id = crypto.randomUUID();
  const accessToken = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + PLAN_DURATION_DAYS * 24 * 60 * 60 * 1000);
  const amount = PLAN_AMOUNTS[plan]!;
  const now = new Date();

  try {
    const [row] = await db
      .insert(paymentSubmissionsTable)
      .values({
        id,
        name,
        email: email.toLowerCase().trim(),
        whatsapp,
        plan,
        amount,
        txnId: razorpayPaymentId,
        status: "approved",
        accessToken,
        expiresAt,
        approvedAt: now,
        razorpayOrderId,
        razorpayPaymentId,
      })
      .returning();

    req.log.info({ id, plan, email }, "Subscription auto-activated via Razorpay");

    res.json({
      status: "activated",
      plan,
      accessToken,
      expiresAt: row!.expiresAt,
      activatedAt: row!.approvedAt,
      name: row!.name,
      submissionId: id,
    });
  } catch (err) {
    req.log.error({ err }, "Subscription activation failed after verified Razorpay payment");
    res.status(500).json({ error: "Payment confirmed but activation failed. Please contact support with your payment ID.", paymentId: razorpayPaymentId });
  }
});

// ─── GET /api/payments/check?email= ──────────────────────────────────────────
router.get("/payments/check", async (req, res) => {
  const email = (req.query["email"] as string | undefined)?.toLowerCase().trim();
  if (!email) {
    res.status(400).json({ error: "email query param required" });
    return;
  }

  try {
    const rows = await db
      .select()
      .from(paymentSubmissionsTable)
      .where(eq(paymentSubmissionsTable.email, email))
      .orderBy(desc(paymentSubmissionsTable.createdAt))
      .limit(5);

    if (!rows.length) {
      res.status(404).json({ error: "No submission found for this email" });
      return;
    }

    // Find approved, non-expired first
    const approved = rows.find(
      (r) => r.status === "approved" && r.expiresAt && new Date(r.expiresAt) > new Date()
    );
    if (approved) {
      const msLeft = new Date(approved.expiresAt!).getTime() - Date.now();
      const daysRemaining = Math.ceil(msLeft / (1000 * 60 * 60 * 24));
      res.json({
        status: "approved",
        plan: approved.plan,
        name: approved.name,
        submissionId: approved.id,
        expiresAt: approved.expiresAt,
        activatedAt: approved.approvedAt,
        daysRemaining,
        accessToken: approved.accessToken,
        usageCount: approved.usageCount ?? 0,
        usageResetAt: approved.usageResetAt,
      });
      return;
    }

    // Expired approved
    const expiredApproved = rows.find((r) => r.status === "approved");
    if (expiredApproved) {
      res.json({ status: "expired", plan: expiredApproved.plan });
      return;
    }

    // Rejected
    const rejected = rows.find((r) => r.status === "rejected");
    if (rejected) {
      res.json({ status: "rejected", adminNote: rejected.adminNote });
      return;
    }

    // Pending
    res.json({ status: "pending", submissionId: rows[0]!.id });
  } catch (err) {
    req.log.error({ err }, "Failed to check payment status");
    res.status(500).json({ error: "Failed to check status" });
  }
});

export default router;
