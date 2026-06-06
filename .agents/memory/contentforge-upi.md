---
name: ContentForge UPI Payment Flow
description: Manual PhonePe/GPay/Paytm payment flow with admin approval
---

## Rule
No automatic payment processing. Every subscription requires admin approval at /admin (password: env ADMIN_PASSWORD).

**Why:** User explicitly chose manual UPI flow over Razorpay for now. Razorpay columns remain in schema for future upgrade.

## Flow
1. User selects plan on /pricing → QR modal shows dynamic UPI QR (VITE_UPI_ID env var)
2. User pays → goes to /confirm → submits txnId OR screenshot (at least one required)
3. Server stores `status: "pending"` in `payment_submissions` table
4. Admin logs into /admin → views proof (screenshot thumbnail + UTR) → clicks "Approve & Activate"
5. Admin approve endpoint: sets `accessToken` (UUID), `status: "approved"`, `expiresAt` (30 days), `approvedAt`
6. User visits /dashboard → auto-fetch by email → accessToken stored in localStorage
7. AI tools send `X-Access-Token` header → `feature-generate.ts` validates against DB, checks monthly limits

## Plan limits (server-side, in feature-generate.ts)
- starter: 30/month
- pro: 200/month
- agency: Infinity

## Screenshot storage
Compressed client-side (canvas, max 1200px, 70% JPEG) → stored as base64 in `screenshot_data` text column. Shown in admin as thumbnail with click-to-fullscreen lightbox.

## Upgrade path to automatic payments
Need: Razorpay account + API keys → create-order endpoint → SDK checkout → webhook to auto-approve. DB already has `razorpay_order_id` and `razorpay_payment_id` columns reserved.
