export type PlanId = "starter" | "pro" | "agency";

export interface Subscription {
  plan: PlanId;
  email: string;
  expiresAt: string;
  activatedAt: string;
  name: string;
  submissionId: string;
}

const KEY = "cf_subscription";

// Which tool IDs each plan unlocks
export const PLAN_TOOLS: Record<PlanId, string[]> = {
  starter: ["captions", "hashtags"],
  pro:     ["captions", "hashtags", "youtube", "calendar", "repurpose"],
  agency:  ["captions", "hashtags", "youtube", "calendar", "repurpose", "seo-blog", "brand-voice"],
};

// Human-readable plan labels
export const PLAN_LABELS: Record<PlanId, string> = {
  starter: "Starter",
  pro:     "Pro",
  agency:  "Agency",
};

export const PLAN_PRICES: Record<PlanId, string> = {
  starter: "₹999",
  pro:     "₹1,999",
  agency:  "₹2,999",
};

export const PLAN_COLORS: Record<PlanId, { text: string; bg: string; border: string }> = {
  starter: { text: "text-blue-400",   bg: "bg-blue-500/10",   border: "border-blue-500/30"   },
  pro:     { text: "text-violet-400", bg: "bg-violet-500/10", border: "border-violet-500/30" },
  agency:  { text: "text-amber-400",  bg: "bg-amber-500/10",  border: "border-amber-500/30"  },
};

export function getSubscription(): Subscription | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const sub = JSON.parse(raw) as Subscription;
    if (new Date(sub.expiresAt) < new Date()) return null;
    return sub;
  } catch {
    return null;
  }
}

export function setSubscription(sub: Subscription) {
  localStorage.setItem(KEY, JSON.stringify(sub));
}

export function clearSubscription() {
  localStorage.removeItem(KEY);
}

export function getDaysRemaining(sub: Subscription): number {
  const ms = new Date(sub.expiresAt).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}

export function canAccessTool(plan: PlanId | undefined, toolId: string): boolean {
  if (!plan) return false;
  return PLAN_TOOLS[plan]?.includes(toolId) ?? false;
}

// Free-tier tools (accessible without subscription, with trial limits)
export const FREE_TOOLS = ["captions", "hashtags"];
export function isFreeToolAccess(toolId: string): boolean {
  return FREE_TOOLS.includes(toolId);
}
