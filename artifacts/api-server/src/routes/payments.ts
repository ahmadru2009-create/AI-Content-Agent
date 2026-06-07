import { Router } from "express";
import { db, paymentSubmissionsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";

const router = Router();

const PLAN_AMOUNTS: Record<string, number> = {
  starter: 199,
  pro: 499,
  agency: 999,
};

// At least txnId or screenshotData must be provided
const SubmitSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  whatsapp: z.string().min(10),
  plan: z.enum(["starter", "pro", "agency"]),
  txnId: z.string().optional().default(""),
  screenshotData: z.string().optional(),
}).refine(
  (d) => (d.txnId && d.txnId.trim().length > 0) || (d.screenshotData && d.screenshotData.length > 0),
  { message: "Provide either a Transaction ID or a payment screenshot.", path: ["txnId"] }
);

// ─── POST /api/payments/submit ────────────────────────────────────────────────
router.post("/payments/submit", async (req, res) => {
  const parsed = SubmitSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input", issues: parsed.error.issues });
    return;
  }

  const { name, email, whatsapp, plan, txnId, screenshotData } = parsed.data;
  const amount = PLAN_AMOUNTS[plan]!;
  const id = crypto.randomUUID();

  // Store txnId as provided, or "screenshot_only" placeholder so column is never empty
  const storedTxnId = txnId?.trim() || (screenshotData ? "screenshot_only" : "");

  try {
    await db.insert(paymentSubmissionsTable).values({
      id,
      name,
      email: email.toLowerCase().trim(),
      whatsapp,
      plan,
      amount,
      txnId: storedTxnId,
      screenshotData: screenshotData ?? null,
      status: "pending",
    });

    res.json({
      id,
      status: "pending",
      message: "Submission received. You will be notified on WhatsApp once activated.",
    });
  } catch (err) {
    req.log.error({ err }, "Failed to save payment submission");
    res.status(500).json({ error: "Failed to save submission" });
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

    // Find approved, non-expired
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

    // Expired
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

// ─── POST /api/payments/usage/increment ──────────────────────────────────────
// Called by the client after each successful AI generation to track server-side usage.
router.post("/payments/usage/increment", async (req, res) => {
  const body = req.body as { accessToken?: string };
  const token = body.accessToken?.trim();
  if (!token) {
    res.status(400).json({ error: "accessToken required" });
    return;
  }

  try {
    const rows = await db
      .select()
      .from(paymentSubmissionsTable)
      .where(eq(paymentSubmissionsTable.accessToken, token))
      .limit(1);

    if (!rows.length) {
      res.status(404).json({ error: "Invalid access token" });
      return;
    }

    const sub = rows[0]!;

    // Reset monthly usage if we crossed into a new month
    const now = new Date();
    const resetAt = sub.usageResetAt ? new Date(sub.usageResetAt) : null;
    const needsReset =
      resetAt &&
      (now.getFullYear() !== resetAt.getFullYear() || now.getMonth() !== resetAt.getMonth());

    const newCount = needsReset ? 1 : (sub.usageCount ?? 0) + 1;

    await db
      .update(paymentSubmissionsTable)
      .set({
        usageCount: newCount,
        ...(needsReset ? { usageResetAt: now } : {}),
      })
      .where(eq(paymentSubmissionsTable.id, sub.id));

    res.json({ usageCount: newCount, plan: sub.plan });
  } catch (err) {
    req.log.error({ err }, "Failed to increment usage");
    res.status(500).json({ error: "Failed to update usage" });
  }
});

export default router;
