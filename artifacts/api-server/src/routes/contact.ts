import { Router } from "express";
import { db, contactSubmissionsTable } from "@workspace/db";
import { z } from "zod";

const router = Router();

const ContactSchema = z.object({
  name:    z.string().min(1).max(100).trim(),
  email:   z.string().email().max(255).trim(),
  subject: z.string().min(1).max(200).trim(),
  message: z.string().min(10).max(2000).trim(),
});

// ─── POST /api/contact ────────────────────────────────────────────────────────
router.post("/contact", async (req, res) => {
  const parsed = ContactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
    return;
  }

  const { name, email, subject, message } = parsed.data;

  try {
    await db.insert(contactSubmissionsTable).values({
      id:      crypto.randomUUID(),
      name,
      email:   email.toLowerCase(),
      subject,
      message,
    });
    res.json({ ok: true, message: "Message received. We'll respond within 24 hours." });
  } catch (err) {
    req.log.error({ err }, "Failed to save contact submission");
    res.status(500).json({ error: "Failed to save message. Please try WhatsApp instead." });
  }
});

export default router;
