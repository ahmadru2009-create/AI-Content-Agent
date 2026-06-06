import { Router } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { z } from "zod";
import { db, paymentSubmissionsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

// Server-side plan generation limits (mirrors client subscription.ts)
const PLAN_LIMITS: Record<string, number> = {
  starter: 30,
  pro: 200,
  agency: Infinity,
};

const FeatureInputSchema = z.object({
  feature: z.enum(["captions", "youtube", "seo-blog", "calendar", "brand-voice", "hashtags", "repurpose"]),
  inputs: z.record(z.string()),
});

function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

function buildMessages(feature: string, inputs: Record<string, string>): { system: string; user: string } {
  switch (feature) {
    case "captions": {
      const { niche, platform = "Instagram", tone = "engaging and authentic", count = "10" } = inputs;
      return {
        system: `You are a viral social media copywriter. Generate exactly ${count} high-converting social media captions for a "${niche}" business on ${platform}. Tone: ${tone}.
Output ONLY valid JSON objects, one per line, NO markdown, NO code fences:
{"index": 1, "hook": "scroll-stopping first line", "caption": "full caption 2-3 sentences", "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"]}
Write exactly ${count} JSON lines. Make hooks punchy and scroll-stopping.`,
        user: `Generate ${count} social media captions for ${niche} on ${platform}.`,
      };
    }
    case "youtube": {
      const { topic, style = "educational", duration = "10" } = inputs;
      return {
        system: `You are an expert YouTube scriptwriter. Write a complete, engaging ${duration}-minute script about "${topic}". Style: ${style}.
Output ONLY valid JSON objects, one per line, NO markdown, NO code fences:
{"section": "Intro Hook", "timerange": "0:00-0:30", "content": "word-for-word script for this section"}
Write 7-9 sections covering: Intro Hook, Problem Setup, Main Value blocks, Mid-video Retention Hook, and a strong CTA. Write real script content, not placeholders.`,
        user: `Write a complete ${duration}-minute YouTube script about: ${topic}`,
      };
    }
    case "seo-blog": {
      const { keyword, audience = "general audience", length = "medium" } = inputs;
      const wc = length === "short" ? "700-900" : length === "long" ? "2000-2500" : "1200-1500";
      return {
        system: `You are an expert SEO content strategist and writer. Write a complete, SEO-optimized blog post for the keyword "${keyword}" targeting "${audience}". Target length: ${wc} words.
Output ONLY valid JSON objects, one per line, NO markdown, NO code fences:
{"section": "SEO Title", "content": "optimized title under 60 characters with keyword"}
{"section": "Meta Description", "content": "compelling meta under 155 characters with keyword"}
{"section": "Introduction", "content": "engaging 150-word intro with keyword in first sentence"}
{"section": "H2: Heading Name", "content": "full 250-word section content"}
{"section": "Conclusion", "content": "100-word conclusion with clear CTA"}
Write 4-6 H2 sections with full real content. Include keyword naturally throughout.`,
        user: `Write a complete SEO blog post targeting the keyword: ${keyword}`,
      };
    }
    case "calendar": {
      const { niche, platform = "Instagram", month = "next month" } = inputs;
      return {
        system: `You are a content calendar strategist. Create a 30-day content posting schedule for a "${niche}" business on ${platform} for ${month}.
Output ONLY valid JSON objects, one per line, NO markdown, NO code fences:
{"day": 1, "dayOfWeek": "Monday", "type": "Hook Reel", "idea": "specific post idea in 1 sentence", "caption": "suggested caption", "bestTime": "9:00 AM"}
Output all 30 days. Rotate content types: Hook, Tutorial, Story, CTA, Testimonial, Educational, Behind-the-Scenes, Q&A, Promotional, Trending.`,
        user: `Create a 30-day content calendar for ${niche} on ${platform}.`,
      };
    }
    case "brand-voice": {
      const { brand, industry, values = "", audience = "" } = inputs;
      return {
        system: `You are a brand strategist. Create a comprehensive brand voice guide for "${brand}", a ${industry} brand.${values ? ` Core values: ${values}.` : ""}${audience ? ` Target audience: ${audience}.` : ""}
Output ONLY valid JSON objects, one per line, NO markdown, NO code fences:
{"section": "Brand Archetype", "content": "archetype name + 2-sentence description"}
{"section": "Personality Traits", "content": "5 key traits each with a 1-sentence explanation"}
{"section": "Tone of Voice", "content": "how the brand sounds in different contexts (social, email, support)"}
{"section": "Writing Style Rules", "content": "6 specific dos and don'ts for writing in this voice"}
{"section": "Power Words", "content": "25 words that embody this brand perfectly"}
{"section": "Words to Avoid", "content": "10 words/phrases that clash with this brand voice"}
{"section": "Instagram Example", "content": "a complete example Instagram caption in this brand voice"}
{"section": "LinkedIn Example", "content": "a complete example LinkedIn post in this brand voice"}
{"section": "Email Subject Lines", "content": "5 example email subject lines in this brand voice"}`,
        user: `Create a brand voice guide for ${brand}.`,
      };
    }
    case "hashtags": {
      const { niche, platform = "Instagram", count = "50" } = inputs;
      return {
        system: `You are a hashtag research expert. Generate ${count} strategic, relevant hashtags for a "${niche}" niche on ${platform}.
Output ONLY valid JSON objects, one per line, NO markdown, NO code fences:
{"category": "Mega (1M+ posts)", "description": "broad reach, high competition", "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5", "#tag6", "#tag7", "#tag8"]}
{"category": "Large (500K-1M posts)", "description": "good reach, moderate competition", "hashtags": [...8 tags...]}
{"category": "Medium (100K-500K posts)", "description": "targeted reach, lower competition", "hashtags": [...8 tags...]}
{"category": "Small (10K-100K posts)", "description": "niche audience, highly targeted", "hashtags": [...8 tags...]}
{"category": "Micro (<10K posts)", "description": "hyper-niche, highest relevance", "hashtags": [...8 tags...]}
{"category": "Community & Trending", "description": "community hashtags + trending in niche", "hashtags": [...10 tags...]}
All hashtags must be real, relevant to ${niche} on ${platform}. Include the # symbol.`,
        user: `Generate ${count} hashtags for ${niche} on ${platform}.`,
      };
    }
    case "repurpose": {
      const { content, contentType = "blog post", platforms = "Instagram,LinkedIn,TikTok,X (Twitter)" } = inputs;
      const targetPlatforms = platforms.split(",").map((p) => p.trim()).filter(Boolean);
      return {
        system: `You are a content repurposing expert. Repurpose the provided ${contentType} for multiple platforms.
Output ONLY valid JSON objects, one per line, NO markdown, NO code fences:
${targetPlatforms.map((p) => `{"platform": "${p}", "format": "platform-appropriate format", "content": "full repurposed content optimized for ${p}", "tips": "1-2 posting tips"}`).join("\n")}
Each must be fully written in the style and format appropriate for that platform. Not summaries — complete, publish-ready content.`,
        user: `Repurpose this ${contentType} for ${targetPlatforms.join(", ")}:\n\n${content}`,
      };
    }
    default:
      throw new Error(`Unknown feature: ${feature}`);
  }
}

router.post("/openai/feature-generate", async (req, res) => {
  const parsed = FeatureInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  // ── Server-side plan enforcement ─────────────────────────────────────────
  const accessToken = req.headers["x-access-token"] as string | undefined;

  if (accessToken) {
    try {
      const rows = await db
        .select()
        .from(paymentSubmissionsTable)
        .where(
          and(
            eq(paymentSubmissionsTable.accessToken, accessToken),
            eq(paymentSubmissionsTable.status, "approved"),
          ),
        )
        .limit(1);

      if (!rows.length) {
        res.status(401).json({ error: "Invalid or expired access token. Please re-verify your subscription on the Dashboard.", code: "INVALID_TOKEN" });
        return;
      }

      const sub = rows[0]!;

      // Check subscription expiry
      if (sub.expiresAt && new Date(sub.expiresAt) < new Date()) {
        res.status(402).json({ error: "Your subscription has expired. Please renew to continue generating content.", code: "SUBSCRIPTION_EXPIRED" });
        return;
      }

      const limit = PLAN_LIMITS[sub.plan] ?? 1;

      // Agency = unlimited, skip limit check
      if (limit !== Infinity) {
        const now = new Date();
        const resetAt = sub.usageResetAt ? new Date(sub.usageResetAt) : null;
        const needsReset = !resetAt || !isSameMonth(resetAt, now);

        if (needsReset) {
          // First use this month — reset counter and allow
          await db
            .update(paymentSubmissionsTable)
            .set({ usageCount: 1, usageResetAt: now })
            .where(eq(paymentSubmissionsTable.id, sub.id));
        } else {
          // Check against monthly limit
          const currentUsage = sub.usageCount ?? 0;
          if (currentUsage >= limit) {
            res.status(429).json({
              error: `Monthly limit of ${limit} generations reached for your ${sub.plan} plan. Upgrade to generate more.`,
              code: "LIMIT_EXCEEDED",
              used: currentUsage,
              limit,
              plan: sub.plan,
            });
            return;
          }
          // Increment usage
          await db
            .update(paymentSubmissionsTable)
            .set({ usageCount: currentUsage + 1 })
            .where(eq(paymentSubmissionsTable.id, sub.id));
        }
      }
    } catch (err) {
      req.log.error({ err }, "Token validation failed");
      // Don't block generation on DB errors — log and continue
    }
  }
  // No token = free tier, falls through (client enforces 1-gen limit via localStorage)

  const { feature, inputs } = parsed.data;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const { system, user } = buildMessages(feature, inputs);

    const stream = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      stream: true,
    });

    let buffer = "";

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        buffer += content;
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith("```") || trimmed === "```") continue;
          try {
            const item = JSON.parse(trimmed);
            res.write(`data: ${JSON.stringify({ item })}\n\n`);
          } catch {
            // partial line, skip
          }
        }
      }
    }

    if (buffer.trim() && !buffer.trim().startsWith("```")) {
      try {
        const item = JSON.parse(buffer.trim());
        res.write(`data: ${JSON.stringify({ item })}\n\n`);
      } catch {}
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    req.log.error({ err }, "Feature generation failed");
    res.write(`data: ${JSON.stringify({ error: "Generation failed. Please try again." })}\n\n`);
    res.end();
  }
});

export default router;
