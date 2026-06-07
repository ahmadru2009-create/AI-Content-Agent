// ─── Plan types ───────────────────────────────────────────────────────────────
// "free" is the unauthenticated/no-subscription state (client-only)
// "starter" | "pro" | "agency" are paid plans (stored in DB)
export type PlanId = "free" | "starter" | "pro" | "agency";
export type PaidPlanId = "starter" | "pro" | "agency";

// ─── Subscription (paid users, from DB / localStorage) ────────────────────────
export interface Subscription {
  plan: PaidPlanId;
  email: string;
  expiresAt: string;
  activatedAt: string;
  name: string;
  submissionId: string;
}

// ─── Usage record (localStorage, client-side) ─────────────────────────────────
export interface UsageRecord {
  count: number;
  periodKey: string; // "YYYY-MM" for monthly plans | "lifetime" for free
}

// ─── Plan metadata ────────────────────────────────────────────────────────────
export const PLAN_LABELS: Record<PlanId, string> = {
  free:    "Free",
  starter: "Starter",
  pro:     "Pro",
  agency:  "Agency",
};

export const PLAN_PRICES: Record<PlanId, string> = {
  free:    "₹0",
  starter: "₹199",
  pro:     "₹499",
  agency:  "₹999",
};

export const PLAN_COLORS: Record<PlanId, { text: string; bg: string; border: string }> = {
  free:    { text: "text-zinc-400",   bg: "bg-zinc-500/10",   border: "border-zinc-500/30"   },
  starter: { text: "text-blue-400",   bg: "bg-blue-500/10",   border: "border-blue-500/30"   },
  pro:     { text: "text-violet-400", bg: "bg-violet-500/10", border: "border-violet-500/30" },
  agency:  { text: "text-amber-400",  bg: "bg-amber-500/10",  border: "border-amber-500/30"  },
};

// Monthly generation limits (Infinity = unlimited)
export const PLAN_LIMITS: Record<PlanId, number> = {
  free:    1,
  starter: 30,
  pro:     200,
  agency:  Infinity,
};

// Tool access per plan
export const PLAN_TOOLS: Record<PlanId, string[]> = {
  free:    ["captions"],
  starter: ["captions", "hashtags", "calendar", "image-caption"],
  pro:     ["captions", "hashtags", "calendar", "image-caption", "youtube", "brand-voice", "repurpose"],
  agency:  ["captions", "hashtags", "calendar", "image-caption", "youtube", "brand-voice", "repurpose", "seo-blog"],
};

// PDF export capability
export const PLAN_PDF: Record<PlanId, boolean> = {
  free:    false,
  starter: false,
  pro:     true,
  agency:  true,
};

// Priority support
export const PLAN_SUPPORT: Record<PlanId, string> = {
  free:    "Community",
  starter: "Email",
  pro:     "Priority WhatsApp",
  agency:  "Dedicated WhatsApp",
};

// ─── Subscription localStorage helpers ────────────────────────────────────────
const SUB_KEY = "cf_subscription";
const USAGE_KEY = "cf_usage";
const TOKEN_KEY = "cf_access_token";

// ─── Access token helpers (server-side enforcement) ───────────────────────────
export function getAccessToken(): string | null {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}
export function setAccessToken(token: string) {
  try { localStorage.setItem(TOKEN_KEY, token); } catch {}
}
export function clearAccessToken() {
  try { localStorage.removeItem(TOKEN_KEY); } catch {}
}

export function getSubscription(): Subscription | null {
  try {
    const raw = localStorage.getItem(SUB_KEY);
    if (!raw) return null;
    const sub = JSON.parse(raw) as Subscription;
    if (new Date(sub.expiresAt) < new Date()) return null;
    return sub;
  } catch {
    return null;
  }
}

export function setSubscription(sub: Subscription) {
  localStorage.setItem(SUB_KEY, JSON.stringify(sub));
}

export function clearSubscription() {
  localStorage.removeItem(SUB_KEY);
}

export function getDaysRemaining(sub: Subscription): number {
  const ms = new Date(sub.expiresAt).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}

// ─── Tool access helpers ──────────────────────────────────────────────────────
export function canAccessTool(plan: PlanId, toolId: string): boolean {
  return PLAN_TOOLS[plan]?.includes(toolId) ?? false;
}

// ─── Usage tracking (localStorage, resets monthly for paid, lifetime for free) ─
function getPeriodKey(plan: PlanId): string {
  if (plan === "free") return "lifetime";
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function getUsage(plan: PlanId): UsageRecord {
  try {
    const raw = localStorage.getItem(USAGE_KEY);
    const currentPeriod = getPeriodKey(plan);
    if (!raw) return { count: 0, periodKey: currentPeriod };
    const stored = JSON.parse(raw) as UsageRecord;
    // Reset if period changed (new month) — but never reset "lifetime" free usage
    if (plan !== "free" && stored.periodKey !== currentPeriod) {
      const reset = { count: 0, periodKey: currentPeriod };
      localStorage.setItem(USAGE_KEY, JSON.stringify(reset));
      return reset;
    }
    return stored;
  } catch {
    return { count: 0, periodKey: getPeriodKey(plan) };
  }
}

export function incrementUsage(plan: PlanId): UsageRecord {
  const usage = getUsage(plan);
  const updated: UsageRecord = { count: usage.count + 1, periodKey: usage.periodKey };
  localStorage.setItem(USAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function getRemainingGenerations(plan: PlanId): number {
  if (plan === "agency") return Infinity;
  const limit = PLAN_LIMITS[plan];
  const usage = getUsage(plan);
  return Math.max(0, limit - usage.count);
}

export function hasGenerationsLeft(plan: PlanId): boolean {
  if (plan === "agency") return true;
  return getRemainingGenerations(plan) > 0;
}
