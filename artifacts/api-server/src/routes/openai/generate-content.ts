import { Router } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { z } from "zod";

const router = Router();

const GenerateContentInputSchema = z.object({
  niche: z.string().min(1),
  platform: z.string().min(1),
  tone: z.string().optional(),
});

router.post("/openai/generate-content", async (req, res) => {
  const parsed = GenerateContentInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const { niche, platform, tone = "engaging and authentic" } = parsed.data;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const systemPrompt = `You are an expert social media content strategist. Generate exactly 30 days of content for a ${niche} business targeting ${platform}. The tone should be ${tone}.

For each day, output a JSON object on its own line in this exact format:
{"day": 1, "type": "Hook", "hook": "...", "caption": "...", "hashtags": ["#tag1", "#tag2", "#tag3"]}

Types to rotate through: Hook, Story, Tutorial, CTA, Motivational, Behind-the-Scenes, Question, Tip, Testimonial, Product.

Make the hooks punchy and scroll-stopping. Captions should be 1-3 sentences. Include 3-5 relevant hashtags per post. Output all 30 days.`;

  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `Generate 30 days of content for my ${niche} business on ${platform}.`,
        },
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
          if (!trimmed) continue;
          try {
            const parsed = JSON.parse(trimmed);
            res.write(`data: ${JSON.stringify({ item: parsed })}\n\n`);
          } catch {
            // partial line, accumulate
          }
        }
      }
    }

    // flush remaining buffer
    if (buffer.trim()) {
      try {
        const parsed = JSON.parse(buffer.trim());
        res.write(`data: ${JSON.stringify({ item: parsed })}\n\n`);
      } catch {
        // ignore incomplete
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    req.log.error({ err }, "Content generation failed");
    res.write(`data: ${JSON.stringify({ error: "Generation failed" })}\n\n`);
    res.end();
  }
});

export default router;
