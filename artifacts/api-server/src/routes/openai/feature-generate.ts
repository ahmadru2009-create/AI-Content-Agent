import { Router } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { z } from "zod";
import { db, paymentSubmissionsTable, blockedRequestsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

// Server-side plan generation limits
const PLAN_LIMITS: Record<string, number> = {
  starter: 30,
  pro: 200,
  agency: Infinity,
};

const FEATURES = ["captions", "youtube", "seo-blog", "calendar", "brand-voice", "hashtags", "repurpose", "image-caption"] as const;

const FeatureInputSchema = z.object({
  feature: z.enum(FEATURES),
  inputs: z.record(z.string()),
});

function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

// ─── Style instructions ────────────────────────────────────────────────────────
const STYLE_MAP: Record<string, string> = {
  "Professional":        "Write in a clean, credible, professional tone. Avoid slang. Be polished and trustworthy.",
  "Luxury":              "Write in an aspirational, premium tone. Convey exclusivity, quality, and sophistication.",
  "Casual":              "Write in a relaxed, friendly, conversational tone. Feel approachable and relatable.",
  "Humorous":            "Write with wit and playful humor. Keep it light, entertaining, and shareable.",
  "Viral":               "Optimize for maximum shareability. Lead with a bold hook. Be provocative and scroll-stopping.",
  "Educational":         "Write in an informative, helpful tone. Teach the reader something valuable. Be clear and detailed.",
  "Storytelling":        "Write with a narrative arc. Use emotion and relatable scenarios to draw the reader in.",
  "Sales Focused":       "Write to convert. Use urgency, benefits, and social proof. Include a clear, compelling CTA.",
};

function getStyleInstruction(style?: string): string {
  if (!style) return "";
  const instr = STYLE_MAP[style];
  return instr ? `\n\nContent Style Requirement: ${instr}` : "";
}

// ─── Business context builder ─────────────────────────────────────────────────
function buildContextString(inputs: Record<string, string>): string {
  const parts: string[] = [];
  if (inputs.businessName)    parts.push(`Business Name: ${inputs.businessName}`);
  if (inputs.industry)        parts.push(`Industry: ${inputs.industry}`);
  if (inputs.productType)     parts.push(`Products/Services: ${inputs.productType}`);
  if (inputs.targetAudience)  parts.push(`Target Audience: ${inputs.targetAudience}`);
  if (inputs.brandVoice)      parts.push(`Brand Voice: ${inputs.brandVoice}`);
  if (inputs.productName)     parts.push(`Product Name: ${inputs.productName}`);
  if (inputs.productColor)    parts.push(`Product Color/Finish: ${inputs.productColor}`);
  if (inputs.productCategory) parts.push(`Product Category: ${inputs.productCategory}`);
  if (inputs.features)        parts.push(`Key Features: ${inputs.features}`);
  if (inputs.benefits)        parts.push(`Benefits: ${inputs.benefits}`);
  if (inputs.price)           parts.push(`Price Point: ${inputs.price}`);
  if (inputs.campaignGoal)    parts.push(`Campaign Goal: ${inputs.campaignGoal}`);
  if (inputs.specialOffers)   parts.push(`Special Offers: ${inputs.specialOffers}`);
  return parts.length ? `\n\nBusiness Context:\n${parts.join("\n")}` : "";
}

// ─── Prompt builders ──────────────────────────────────────────────────────────
function buildMessages(feature: string, inputs: Record<string, string>): { system: string; user: string } {
  const ctx = buildContextString(inputs);
  const style = getStyleInstruction(inputs.contentStyle);

  switch (feature) {
    case "captions": {
      const { niche, platform = "Instagram", tone = "engaging and authentic", count = "10",
        businessName, productName, productColor } = inputs;
      const subjectLine = businessName
        ? `${businessName}${productName ? ` — ${productName}${productColor ? ` in ${productColor}` : ""}` : ""}`
        : (productName ?? niche);
      return {
        system: `You are an elite social media copywriter specializing in high-converting ${platform} content for Indian businesses.
Generate exactly ${count} highly personalized, product-specific social media captions.${ctx}${style}

Output ONLY valid JSON objects, one per line, NO markdown, NO code fences:
{"index": 1, "hook": "scroll-stopping first line", "caption": "full caption 2-3 sentences", "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"]}
Write exactly ${count} JSON lines. Each caption must:
- Reference the specific product, color, or offer if provided
- Feel written for THIS specific business, not a generic template
- Use the target audience's language and pain points
- Include a natural CTA`,
        user: `Generate ${count} personalized ${platform} captions for ${subjectLine}. Make each caption specific, conversion-focused, and audience-aware.`,
      };
    }

    case "youtube": {
      const { topic, style: vStyle = "educational", duration = "10",
        businessName, targetAudience } = inputs;
      const audience = targetAudience ?? "general audience";
      const channel = businessName ? ` for the ${businessName} channel` : "";
      return {
        system: `You are an expert YouTube scriptwriter. Write a complete, engaging ${duration}-minute script${channel} about "${topic}". Style: ${vStyle}. Target audience: ${audience}.${style}
Output ONLY valid JSON objects, one per line, NO markdown, NO code fences:
{"section": "Intro Hook", "timerange": "0:00-0:30", "content": "word-for-word script for this section"}
Write 7-9 sections: Intro Hook, Problem Setup, Main Value blocks (3-4), Mid-video Retention Hook, and a strong CTA. Write real, publish-ready script content tailored to the audience.`,
        user: `Write a complete ${duration}-minute YouTube script about: ${topic} — targeting ${audience}.`,
      };
    }

    case "seo-blog": {
      const { keyword, audience = "general audience", length = "medium",
        businessName, industry, targetAudience } = inputs;
      const wc = length === "short" ? "700-900" : length === "long" ? "2000-2500" : "1200-1500";
      const blog = businessName ? ` for ${businessName}${industry ? ` (${industry})` : ""}` : "";
      const ta = targetAudience ?? audience;
      return {
        system: `You are an expert SEO content strategist. Write a complete, SEO-optimized blog post${blog} for the keyword "${keyword}" targeting "${ta}". Target length: ${wc} words.${ctx}${style}
Output ONLY valid JSON objects, one per line, NO markdown, NO code fences:
{"section": "SEO Title", "content": "optimized title under 60 chars with keyword"}
{"section": "Meta Description", "content": "compelling meta under 155 chars with keyword"}
{"section": "Introduction", "content": "engaging 150-word intro with keyword in first sentence"}
{"section": "H2: Heading", "content": "full 250-word section"}
{"section": "Conclusion", "content": "100-word conclusion with clear CTA"}
Write 4-6 H2 sections with full real content. Include keyword naturally. Make content specific and valuable.`,
        user: `Write a complete SEO blog post targeting: ${keyword} — audience: ${ta}`,
      };
    }

    case "calendar": {
      const { niche, platform = "Instagram", month = "next month",
        businessName, targetAudience } = inputs;
      const subject = businessName ?? niche;
      const audience = targetAudience ?? "";
      return {
        system: `You are a content calendar strategist. Create a 30-day content posting schedule for ${subject} on ${platform} for ${month}.${audience ? ` Target audience: ${audience}.` : ""}${ctx}${style}
Output ONLY valid JSON objects, one per line, NO markdown, NO code fences:
{"day": 1, "dayOfWeek": "Monday", "type": "Hook Reel", "idea": "specific post idea in 1 sentence", "caption": "suggested caption", "bestTime": "9:00 AM"}
Output all 30 days. Rotate content types: Hook, Tutorial, Story, CTA, Testimonial, Educational, Behind-the-Scenes, Q&A, Promotional, Trending.
Make ideas SPECIFIC to ${subject} — not generic placeholders.`,
        user: `Create a 30-day content calendar for ${subject} on ${platform}.`,
      };
    }

    case "brand-voice": {
      const { brand, industry, values = "", audience = "", targetAudience } = inputs;
      const ta = targetAudience ?? audience;
      return {
        system: `You are a brand strategist. Create a comprehensive brand voice guide for "${brand}", a ${industry} brand.${values ? ` Core values: ${values}.` : ""}${ta ? ` Target audience: ${ta}.` : ""}${ctx}${style}
Output ONLY valid JSON objects, one per line, NO markdown, NO code fences:
{"section": "Brand Archetype", "content": "archetype + 2-sentence description"}
{"section": "Personality Traits", "content": "5 traits each with 1-sentence explanation"}
{"section": "Tone of Voice", "content": "how brand sounds across social, email, support"}
{"section": "Writing Style Rules", "content": "6 specific dos and don'ts"}
{"section": "Power Words", "content": "25 words that embody this brand"}
{"section": "Words to Avoid", "content": "10 words/phrases that clash with brand voice"}
{"section": "Instagram Example", "content": "complete example caption in brand voice"}
{"section": "LinkedIn Example", "content": "complete LinkedIn post in brand voice"}
{"section": "Email Subject Lines", "content": "5 example email subject lines"}`,
        user: `Create a brand voice guide for ${brand}.`,
      };
    }

    case "hashtags": {
      const { niche, platform = "Instagram", count = "50",
        businessName, industry, targetAudience } = inputs;
      const subject = businessName ? `${businessName} (${industry ?? niche})` : niche;
      return {
        system: `You are a hashtag research expert for Indian social media. Generate ${count} strategic hashtags for ${subject} on ${platform}.${targetAudience ? ` Target audience: ${targetAudience}.` : ""}${style}
Output ONLY valid JSON objects, one per line, NO markdown, NO code fences:
{"category": "Mega (1M+ posts)", "description": "broad reach, high competition", "hashtags": ["#tag1","#tag2","#tag3","#tag4","#tag5","#tag6","#tag7","#tag8"]}
{"category": "Large (500K-1M posts)", "description": "good reach, moderate competition", "hashtags": [...8 tags...]}
{"category": "Medium (100K-500K posts)", "description": "targeted reach, lower competition", "hashtags": [...8 tags...]}
{"category": "Small (10K-100K posts)", "description": "niche audience, highly targeted", "hashtags": [...8 tags...]}
{"category": "Micro (<10K posts)", "description": "hyper-niche, highest relevance", "hashtags": [...8 tags...]}
{"category": "Community & Trending", "description": "community hashtags + trending in niche", "hashtags": [...10 tags...]}
Include Indian-specific hashtags where relevant. All hashtags must include #.`,
        user: `Generate ${count} hashtags for ${subject} on ${platform}.`,
      };
    }

    case "repurpose": {
      const { content, contentType = "blog post", platforms = "Instagram,LinkedIn,TikTok,X (Twitter)",
        businessName, brandVoice } = inputs;
      const targetPlatforms = platforms.split(",").map(p => p.trim()).filter(Boolean);
      const voiceNote = brandVoice ? ` Brand voice: ${brandVoice}.` : "";
      const bizNote = businessName ? ` Business: ${businessName}.` : "";
      return {
        system: `You are a content repurposing expert.${bizNote}${voiceNote} Repurpose the provided ${contentType} for multiple platforms.${style}
Output ONLY valid JSON objects, one per line, NO markdown, NO code fences:
${targetPlatforms.map(p => `{"platform": "${p}", "format": "platform format", "content": "full repurposed content for ${p}", "tips": "1-2 posting tips"}`).join("\n")}
Each must be fully written in the style appropriate for that platform. Not summaries — complete, publish-ready content.`,
        user: `Repurpose this ${contentType} for ${targetPlatforms.join(", ")}:\n\n${content}`,
      };
    }

    default:
      throw new Error(`Unknown feature: ${feature}`);
  }
}

// ─── Route ───────────────────────────────────────────────────────────────────
router.post("/openai/feature-generate", async (req, res) => {
  const parsed = FeatureInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const { feature, inputs } = parsed.data;

  // ── Content Safety Check ─────────────────────────────────────────────────
  // Build text to moderate (skip base64 image data)
  const textToModerate = Object.entries(inputs)
    .filter(([k]) => !k.toLowerCase().includes("imagedata") && !k.toLowerCase().includes("base64"))
    .map(([, v]) => v)
    .join(" ")
    .slice(0, 2000);

  if (textToModerate.length > 10) {
    try {
      const modResult = await openai.moderations.create({ input: textToModerate });
      const modFlags = modResult.results[0];
      if (modFlags?.flagged) {
        const flaggedCats = Object.entries(modFlags.categories ?? {})
          .filter(([, v]) => v).map(([k]) => k);

        // Log blocked request
        try {
          await db.insert(blockedRequestsTable).values({
            id: crypto.randomUUID(),
            clerkUserId: (req.headers["x-clerk-user-id"] as string | undefined) ?? null,
            feature,
            inputSummary: textToModerate.slice(0, 500),
            categories: JSON.stringify(flaggedCats),
          });
        } catch { /* don't fail on logging error */ }

        res.status(400).json({
          error: "Your request contains content that violates our usage policy. ContentForge AI is designed for legitimate business content. Please revise your request and try again.",
          code: "CONTENT_BLOCKED",
          categories: flaggedCats,
          suggestion: "Try describing your business niche in general terms (e.g. 'fashion brand' or 'food business').",
        });
        return;
      }
    } catch {
      // Moderation API unavailable — log and continue, don't block generation
      req.log.warn("Content moderation check unavailable, continuing");
    }
  }

  // ── Server-side plan enforcement ─────────────────────────────────────────
  const accessToken = req.headers["x-access-token"] as string | undefined;

  if (accessToken) {
    try {
      const rows = await db
        .select()
        .from(paymentSubmissionsTable)
        .where(and(
          eq(paymentSubmissionsTable.accessToken, accessToken),
          eq(paymentSubmissionsTable.status, "approved"),
        ))
        .limit(1);

      if (!rows.length) {
        res.status(401).json({ error: "Invalid or expired access token. Please re-verify your subscription on the Dashboard.", code: "INVALID_TOKEN" });
        return;
      }

      const sub = rows[0]!;

      if (sub.expiresAt && new Date(sub.expiresAt) < new Date()) {
        res.status(402).json({ error: "Your subscription has expired. Please renew to continue generating content.", code: "SUBSCRIPTION_EXPIRED" });
        return;
      }

      const limit = PLAN_LIMITS[sub.plan] ?? 1;

      if (limit !== Infinity) {
        const now = new Date();
        const resetAt = sub.usageResetAt ? new Date(sub.usageResetAt) : null;
        const needsReset = !resetAt || !isSameMonth(resetAt, now);

        if (needsReset) {
          await db.update(paymentSubmissionsTable).set({ usageCount: 1, usageResetAt: now }).where(eq(paymentSubmissionsTable.id, sub.id));
        } else {
          const currentUsage = sub.usageCount ?? 0;
          if (currentUsage >= limit) {
            res.status(429).json({ error: `Monthly limit of ${limit} generations reached for your ${sub.plan} plan. Upgrade to generate more.`, code: "LIMIT_EXCEEDED", used: currentUsage, limit, plan: sub.plan });
            return;
          }
          await db.update(paymentSubmissionsTable).set({ usageCount: currentUsage + 1 }).where(eq(paymentSubmissionsTable.id, sub.id));
        }
      }
    } catch (err) {
      req.log.error({ err }, "Token validation failed");
    }
  }

  // ── SSE headers ──────────────────────────────────────────────────────────
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  // ── Image Caption (vision model) ─────────────────────────────────────────
  if (feature === "image-caption") {
    const { imageData, platform = "Instagram", tone = "engaging", businessName = "", productHint = "" } = inputs;
    if (!imageData) {
      res.write(`data: ${JSON.stringify({ error: "No image provided. Please upload an image first." })}\n\n`);
      res.end();
      return;
    }

    const contextParts = [
      businessName && `Business: ${businessName}`,
      productHint && `Product hint: ${productHint}`,
    ].filter(Boolean).join(". ");

    const visionPrompt = `You are an expert ${platform} caption writer and visual content strategist.${contextParts ? ` ${contextParts}.` : ""}

Analyze this image carefully and generate 4 distinct caption options for ${platform}. Tone: ${tone}.

Output ONLY valid JSON objects, one per line, NO markdown, NO code fences:
{"type": "Main Caption", "caption": "full caption 2-3 sentences", "hashtags": ["#tag1","#tag2","#tag3","#tag4","#tag5","#tag6"], "cta": "Link in bio →"}
{"type": "Curiosity Hook", "caption": "starts with intriguing question or statement", "hashtags": ["#tag1","#tag2","#tag3","#tag4","#tag5","#tag6"], "cta": "DM us for details →"}
{"type": "Story-Driven", "caption": "tells a mini story about the product or lifestyle", "hashtags": ["#tag1","#tag2","#tag3","#tag4","#tag5","#tag6"], "cta": "Shop now →"}
{"type": "Sales CTA", "caption": "conversion-focused with clear benefits and urgency", "hashtags": ["#tag1","#tag2","#tag3","#tag4","#tag5","#tag6"], "cta": "Order today →"}

Each caption must specifically reference what you see in the image. Make them feel authentic and unique.`;

    try {
      const stream = await openai.chat.completions.create({
        model: "gpt-4o",
        max_tokens: 2048,
        messages: [{
          role: "user",
          content: [
            { type: "image_url", image_url: { url: imageData } },
            { type: "text", text: visionPrompt },
          ],
        }],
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
            if (!trimmed || trimmed.startsWith("```")) continue;
            try {
              const item = JSON.parse(trimmed);
              res.write(`data: ${JSON.stringify({ item })}\n\n`);
            } catch { /* partial line */ }
          }
        }
      }
      if (buffer.trim() && !buffer.trim().startsWith("```")) {
        try { const item = JSON.parse(buffer.trim()); res.write(`data: ${JSON.stringify({ item })}\n\n`); } catch {}
      }
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err) {
      req.log.error({ err }, "Image caption generation failed");
      res.write(`data: ${JSON.stringify({ error: "Image analysis failed. Please try again or use a clearer image." })}\n\n`);
      res.end();
    }
    return;
  }

  // ── Text features — standard streaming ───────────────────────────────────
  try {
    const { system, user } = buildMessages(feature, inputs);

    const stream = await openai.chat.completions.create({
      model: "gpt-4o-mini",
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
          } catch { /* partial line, skip */ }
        }
      }
    }

    if (buffer.trim() && !buffer.trim().startsWith("```")) {
      try { const item = JSON.parse(buffer.trim()); res.write(`data: ${JSON.stringify({ item })}\n\n`); } catch {}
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
