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

const SubmitSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  whatsapp: z.string().min(10),
  plan: z.enum(["starter", "pro", "agency"]),
  txnId: z.string().min(1),
});

// POST /api/payments/submit
router.post("/payments/submit", async (req, res) => {
  const parsed = SubmitSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", issues: parsed.error.issues });
    return;
  }

  const { name, email, whatsapp, plan, txnId } = parsed.data;
  const amount = PLAN_AMOUNTS[plan];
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

// GET /api/payments/check?email=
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
    res.json({ status: "pending", submissionId: rows[0].id });
  } catch (err) {
    req.log.error({ err }, "Failed to check payment status");
    res.status(500).json({ error: "Failed to check status" });
  }
});

export default router;
