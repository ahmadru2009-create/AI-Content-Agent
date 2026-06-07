import { Router } from "express";
import { db, businessProfilesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";

const router = Router();

const ProfileSchema = z.object({
  clerkUserId:       z.string().min(1).max(200),
  businessName:      z.string().max(200).optional(),
  industry:          z.string().max(200).optional(),
  productType:       z.string().max(300).optional(),
  targetAudience:    z.string().max(500).optional(),
  brandVoice:        z.string().max(500).optional(),
  website:           z.string().max(500).optional(),
  instagramHandle:   z.string().max(100).optional(),
  preferredPlatform: z.string().max(50).optional(),
  preferredStyle:    z.string().max(100).optional(),
});

// ─── GET /api/profile/:clerkUserId ───────────────────────────────────────────
router.get("/profile/:clerkUserId", async (req, res) => {
  const { clerkUserId } = req.params;
  if (!clerkUserId) { res.status(400).json({ error: "clerkUserId required" }); return; }
  try {
    const rows = await db
      .select()
      .from(businessProfilesTable)
      .where(eq(businessProfilesTable.clerkUserId, clerkUserId))
      .limit(1);
    if (!rows.length) { res.status(404).json({ error: "Profile not found" }); return; }
    res.json(rows[0]);
  } catch (err) {
    req.log.error({ err }, "Failed to fetch business profile");
    res.status(500).json({ error: "Failed to fetch profile" });
  }
});

// ─── POST /api/profile ────────────────────────────────────────────────────────
router.post("/profile", async (req, res) => {
  const parsed = ProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
    return;
  }
  const { clerkUserId, ...rest } = parsed.data;
  const now = new Date();
  try {
    await db
      .insert(businessProfilesTable)
      .values({ id: crypto.randomUUID(), clerkUserId, ...rest, createdAt: now, updatedAt: now })
      .onConflictDoUpdate({
        target: businessProfilesTable.clerkUserId,
        set: { ...rest, updatedAt: now },
      });
    const rows = await db
      .select()
      .from(businessProfilesTable)
      .where(eq(businessProfilesTable.clerkUserId, clerkUserId))
      .limit(1);
    res.json(rows[0]);
  } catch (err) {
    req.log.error({ err }, "Failed to save business profile");
    res.status(500).json({ error: "Failed to save profile" });
  }
});

export default router;
