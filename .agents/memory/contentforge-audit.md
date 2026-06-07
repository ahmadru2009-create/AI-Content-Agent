---
name: ContentForge pre-launch audit
description: All launch blockers found and fixed during comprehensive pre-launch audit, plus known gaps accepted for launch.
---

## Confirmed env vars (all present)
- ADMIN_PASSWORD: set (admin panel fully functional)
- VITE_UPI_ID: set (live UPI QR code generated dynamically)
- All Clerk, OpenAI, and DB secrets present

## Fixes applied
- `gpt-5-mini` → `gpt-4o-mini` in both `generate-content.ts` and `feature-generate.ts` (model didn't exist; all text generation was broken)
- `Generate.tsx` now uses `getUsage/incrementUsage/hasGenerationsLeft` from `subscription.ts` (was using a separate `cf_generations_used` key, allowing double free generations)
- Home.tsx hero heading: `text-6xl sm:text-7xl` → `text-4xl sm:text-6xl lg:text-7xl` (was overflowing on 390px mobile)
- Pricing page: Image Caption Tool added to Starter and Pro feature lists, and comparison table

## Architecture notes
- Admin auth: server-side via `Authorization: Bearer ${ADMIN_PASSWORD}` — secure
- QR payment: `react-qr-code` library generates live UPI deeplink; `phonepe-qr.jpeg` is static fallback
- Plan activation: admin approves → server generates `accessToken` + 30-day `expiresAt` → client stores in `cf_access_token` localStorage
- Usage tracking: `cf_usage` key in localStorage stores `{count, periodKey}` — resets monthly for paid, "lifetime" for free

## Known gaps accepted for launch
- No server-side usage enforcement: free users who clear localStorage can generate again. Paid enforcement happens via accessToken on feature-generate route only.
- `/generate` page (30-day calendar) doesn't check accessToken — paid users see free tier UX there (5 visible posts). It's a separate legacy page.
- Clerk dev keys warning in console — resolves when production Clerk keys are configured before go-live.

**Why:** These gaps are accepted as they require significant server-side middleware work and were scoped out of the pre-launch audit.
