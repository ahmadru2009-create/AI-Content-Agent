---
name: Payment Activation System
description: Architecture and key behaviors of the manual UPI payment + admin approval flow in ContentForge AI
---

## Flow
1. User submits proof at `/confirm` → stored in `payment_submissions` with status=pending
2. Admin approves at `/admin` (password: ADMIN_PASSWORD env var) → sets status=approved, accessToken, expiresAt (30 days)
3. User's dashboard polls `/api/payments/check?email=` and writes subscription to localStorage
4. localStorage keys: `cf_subscription`, `cf_access_token`, `cf_usage`

## Root cause of "stuck on pending"
Dashboard auto-checked once on load (autoChecked flag), never re-checked. Fixed: added a 30s polling interval that runs while status==="pending" and clears itself when approved.

## Admin endpoints (require Bearer ADMIN_PASSWORD)
- `GET /api/admin/payments` — list all submissions
- `PATCH /api/admin/payments/:id/approve` — approve + generate accessToken
- `PATCH /api/admin/payments/:id/reject` — reject with optional adminNote
- `GET /api/admin/users/search?email=` — partial email search
- `POST /api/admin/users/activate` — emergency manual activation by email (upserts record)
- `PATCH /api/admin/users/credits` — adjust usageCount by delta (negative = free credits)

## User endpoints
- `POST /api/payments/submit` — submit UTR or screenshot
- `GET /api/payments/check?email=` — check status; returns accessToken when approved
- `POST /api/payments/usage/increment` — increment server-side usageCount (sends { accessToken })

## DB table: payment_submissions
Key columns: id, email, plan, status, txnId, screenshotData, accessToken, expiresAt, approvedAt, usageCount, usageResetAt, adminNote

## Usage tracking (dual-track)
- **Client**: localStorage `cf_usage` — resets monthly per period key "YYYY-MM"
- **Server**: `usageCount` in DB, incremented via POST /api/payments/usage/increment; resets monthly based on usageResetAt

**Why:** Server-side count enables admin to see real usage and adjust credits; client-side count drives UI without round-trips.

## Admin Dashboard
- URL: /admin
- Password stored in sessionStorage as `cf_admin_pass`
- Tabs: All Submissions | Active | User Mgmt
- User Mgmt tab: email search, manual activation, credit adjustment (+/- usageCount)

## Plan limits (PLAN_LIMITS in subscription.ts)
- free: 1 (lifetime), starter: 30/mo, pro: 200/mo, agency: unlimited
