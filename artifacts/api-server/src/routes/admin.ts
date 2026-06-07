import { Router } from "express";
import { db, paymentSubmissionsTable } from "@workspace/db";
import { eq, desc, like } from "drizzle-orm";
import type { Request, Response, NextFunction } from "express";

const router = Router();

// Simple token auth middleware
function adminAuth(req: Request, res: Response, next: NextFunction) {
  const adminPassword = process.env["ADMIN_PASSWORD"];
  if (!adminPassword) {
    res.status(503).json({ error: "Admin not configured. Set ADMIN_PASSWORD env var." });
    return;
  }
  const auth = req.headers["authorization"] ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (token !== adminPassword) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}

// GET /api/admin/payments — list all submissions
router.get("/admin/payments", adminAuth, async (req, res) => {
  try {
    const rows = await db
      .select()
      .from(paymentSubmissionsTable)
      .orderBy(desc(paymentSubmissionsTable.createdAt));
    res.json({ submissions: rows });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch admin payments");
    res.status(500).json({ error: "Failed to fetch submissions" });
  }
});

// PATCH /api/admin/payments/:id/approve
router.patch("/admin/payments/:id/approve", adminAuth, async (req, res) => {
  const id = String(req.params["id"]);
  try {
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
    const accessToken = crypto.randomUUID();

    const updated = await db
      .update(paymentSubmissionsTable)
      .set({
        status: "approved",
        accessToken,
        expiresAt,
        approvedAt: new Date(),
        adminNote: null,
      })
      .where(eq(paymentSubmissionsTable.id, id))
      .returning();

    if (!updated.length) {
      res.status(404).json({ error: "Submission not found" });
      return;
    }

    res.json({ submission: updated[0] });
  } catch (err) {
    req.log.error({ err }, "Failed to approve payment");
    res.status(500).json({ error: "Failed to approve" });
  }
});

// PATCH /api/admin/payments/:id/reject
router.patch("/admin/payments/:id/reject", adminAuth, async (req, res) => {
  const id = String(req.params["id"]);
  const adminNote = (req.body as { adminNote?: string }).adminNote ?? null;
  try {
    const updated = await db
      .update(paymentSubmissionsTable)
      .set({ status: "rejected", adminNote })
      .where(eq(paymentSubmissionsTable.id, id))
      .returning();

    if (!updated.length) {
      res.status(404).json({ error: "Submission not found" });
      return;
    }

    res.json({ submission: updated[0] });
  } catch (err) {
    req.log.error({ err }, "Failed to reject payment");
    res.status(500).json({ error: "Failed to reject" });
  }
});

const PLAN_AMOUNTS_ADMIN: Record<string, number> = { starter: 199, pro: 499, agency: 999 };

// GET /api/admin/users/search?email= — find all submissions for an email (exact or partial)
router.get("/admin/users/search", adminAuth, async (req, res) => {
  const email = (req.query["email"] as string | undefined)?.toLowerCase().trim();
  if (!email) {
    res.status(400).json({ error: "email query param required" });
    return;
  }
  try {
    const rows = await db
      .select()
      .from(paymentSubmissionsTable)
      .where(like(paymentSubmissionsTable.email, `%${email}%`))
      .orderBy(desc(paymentSubmissionsTable.createdAt));
    res.json({ submissions: rows });
  } catch (err) {
    req.log.error({ err }, "Failed to search user");
    res.status(500).json({ error: "Failed to search" });
  }
});

// POST /api/admin/users/activate — emergency manual plan activation by email
router.post("/admin/users/activate", adminAuth, async (req, res) => {
  const body = req.body as { email?: string; plan?: string; name?: string; note?: string; durationDays?: number };
  const email = body.email?.toLowerCase().trim();
  const plan = body.plan;
  const name = body.name?.trim() || "Admin Activation";
  const note = body.note?.trim() || "Manually activated by admin";
  const durationDays = Number(body.durationDays) || 30;

  if (!email || !plan || !["starter", "pro", "agency"].includes(plan)) {
    res.status(400).json({ error: "email and valid plan (starter/pro/agency) required" });
    return;
  }

  const expiresAt = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000);
  const accessToken = crypto.randomUUID();

  try {
    // Find most recent submission for this email (any status)
    const existing = await db
      .select()
      .from(paymentSubmissionsTable)
      .where(eq(paymentSubmissionsTable.email, email))
      .orderBy(desc(paymentSubmissionsTable.createdAt))
      .limit(1);

    if (existing.length) {
      // Update existing record — reactivate with new plan/expiry
      const updated = await db
        .update(paymentSubmissionsTable)
        .set({
          plan,
          amount: PLAN_AMOUNTS_ADMIN[plan]!,
          status: "approved",
          accessToken,
          expiresAt,
          approvedAt: new Date(),
          adminNote: note,
          usageCount: 0,
          usageResetAt: new Date(),
        })
        .where(eq(paymentSubmissionsTable.id, existing[0]!.id))
        .returning();
      res.json({ submission: updated[0] });
    } else {
      // No prior submission — create one
      const id = crypto.randomUUID();
      const inserted = await db
        .insert(paymentSubmissionsTable)
        .values({
          id,
          name,
          email,
          whatsapp: "",
          plan,
          amount: PLAN_AMOUNTS_ADMIN[plan]!,
          txnId: "manual",
          status: "approved",
          screenshotData: null,
          accessToken,
          expiresAt,
          approvedAt: new Date(),
          adminNote: note,
          usageCount: 0,
          usageResetAt: new Date(),
        })
        .returning();
      res.json({ submission: inserted[0] });
    }
  } catch (err) {
    req.log.error({ err }, "Failed to manually activate plan");
    res.status(500).json({ error: "Failed to activate" });
  }
});

// PATCH /api/admin/users/credits — add or remove usage credits (usageCount) for a user by email
router.patch("/admin/users/credits", adminAuth, async (req, res) => {
  const body = req.body as { email?: string; delta?: number };
  const email = body.email?.toLowerCase().trim();
  const delta = body.delta;

  if (!email || delta === undefined || typeof delta !== "number" || !Number.isFinite(delta)) {
    res.status(400).json({ error: "email and numeric delta required" });
    return;
  }

  try {
    const rows = await db
      .select()
      .from(paymentSubmissionsTable)
      .where(eq(paymentSubmissionsTable.email, email))
      .orderBy(desc(paymentSubmissionsTable.createdAt))
      .limit(1);

    if (!rows.length) {
      res.status(404).json({ error: "No submission found for this email" });
      return;
    }

    const current = rows[0]!;
    const newCount = Math.max(0, (current.usageCount ?? 0) + delta);

    const updated = await db
      .update(paymentSubmissionsTable)
      .set({ usageCount: newCount })
      .where(eq(paymentSubmissionsTable.id, current.id))
      .returning();

    res.json({ submission: updated[0], usageCount: newCount });
  } catch (err) {
    req.log.error({ err }, "Failed to adjust credits");
    res.status(500).json({ error: "Failed to adjust credits" });
  }
});

export default router;
