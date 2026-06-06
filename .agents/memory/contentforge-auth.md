---
name: ContentForge Auth Architecture
description: How Clerk auth integrates with the existing payment/subscription system
---

## Rule
Clerk handles authentication only. The `payment_submissions` table handles plan/credits. They are linked by email.

**Why:** The payment system was built before auth. Keeping them separate avoids a migration and lets manual UPI payments work independently of account creation.

## How it works
1. User signs up via Clerk (email+password or Google)
2. User pays via QR → submits proof at /confirm (uses their Clerk email)
3. Admin approves → `accessToken` set in `payment_submissions` row
4. Dashboard (`/dashboard`): `useUser()` gets email → auto-fetches `/api/payments/check?email=` → stores accessToken in localStorage
5. AI tools read `getAccessToken()` from localStorage → send as `X-Access-Token` header → server validates against DB

## Key files
- `artifacts/contentforge/src/App.tsx` — ClerkProvider, sign-in/sign-up routes, HomeRoute (public→dashboard redirect for signed-in users), DashboardRoute (requires auth)
- `artifacts/contentforge/src/pages/Dashboard.tsx` — useUser() + auto-fetch subscription
- `artifacts/api-server/src/app.ts` — clerkMiddleware + clerkProxyMiddleware (before body parsers)
- `artifacts/api-server/src/middlewares/clerkProxyMiddleware.ts` — copied from clerk-auth template

## Clerk setup
- Provisioned via `setupClerkWhitelabelAuth()`, Replit-managed
- Development keys → test mode (expected console warning, not a bug)
- Production keys auto-swap on publish
- `VITE_CLERK_PROXY_URL` empty in dev (intentional), auto-set in prod
- Tailwind v4: needs `@layer theme, base, clerk, components, utilities` before `@import "tailwindcss"` and `tailwindcss({ optimize: false })` in vite.config.ts
