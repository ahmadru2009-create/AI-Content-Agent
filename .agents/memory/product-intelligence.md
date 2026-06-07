---
name: Product Intelligence Architecture
description: Business profile personalization, content safety moderation, image captions, content styles — architecture decisions for ContentForge AI.
---

## Business Profile
- Schema in `lib/db/src/schema/business-profiles.ts` — `businessProfiles` table keyed on `clerkUserId` (trusts client userId; acceptable for personalisation, not auth).
- Routes at `GET/POST /api/profile/:clerkUserId` in `artifacts/api-server/src/routes/profile.ts`.
- `useProfile(clerkUserId?)` hook in `artifacts/contentforge/src/hooks/useProfile.ts` fetches + saves, returns `{ profile, loading, saving, save }`.
- `ProfileSetupBanner` component rendered on both Tools and Dashboard pages; collapses to a "personalized" state once profile is saved.

**Why:** Profile data must survive page refreshes and be available server-side for context injection — localStorage alone is insufficient.

## Content Safety
- Every `/api/openai/feature-generate` request runs `openai.moderations.create()` before generation.
- Blocked requests are logged to `blocked_requests` table (schema in `lib/db/src/schema/blocked-requests.ts`).
- Returns HTTP 422 with `code: "CONTENT_BLOCKED"` so the client can show a user-friendly message.

## Personalization Engine
- `handleRun` in Tools.tsx injects profile fields (`businessName`, `industry`, `targetAudience`, `brandVoice`, `productType`) into inputs before calling `run()`.
- Field injection is non-destructive: only fills if the form field is empty (user's explicit input always wins).
- Server-side: `buildPrompt()` in feature-generate.ts extracts these injected fields to build a `ctx` string appended to every system prompt.

## Image Caption (GPT-4o Vision)
- Feature key: `"image-caption"` — uses `gpt-4o` model (not `gpt-5-mini`).
- Client sends `imageData` as a base64 data URL; server converts to OpenAI vision message format.
- Returns 4 caption variants: Main Caption, Curiosity Hook, Story-Driven, Sales CTA.
- Locked to Starter plan (`TOOL_REQUIRED_PLAN["image-caption"] = "starter"`).

## Content Styles
- `contentStyle` input field in CaptionsFormFixed; optional — if omitted, AI matches from tone.
- Options: Professional, Luxury, Casual, Humorous, Viral, Educational, Storytelling, Sales Focused.
- Injected into system prompt via `style` variable in `buildPrompt()`.

## Advanced Product Details (Captions)
- CaptionsFormFixed has an expandable advanced section with: productName, productColor, features, benefits, price, specialOffers, campaignGoal.
- Toggled with ChevronRight + AnimatePresence accordion — hidden by default to keep the form clean.
