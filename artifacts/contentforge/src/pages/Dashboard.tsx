import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useUser, useClerk } from "@clerk/react";
import {
  Zap, ArrowLeft, Loader2, CheckCircle2, Crown, Rocket, Building2,
  Clock, AlertCircle, XCircle, Shield, Lock, Unlock, RefreshCw,
  LogOut, User, Calendar, TrendingUp, Sparkles,
} from "lucide-react";
import { useProfile } from "../hooks/useProfile";
import { ProfileSetupBanner } from "../components/ProfileSetupBanner";
import {
  setSubscription, clearSubscription, getSubscription, getDaysRemaining,
  setAccessToken, clearAccessToken,
  getUsage, PLAN_LABELS, PLAN_PRICES, PLAN_COLORS, PLAN_TOOLS, PLAN_LIMITS,
  type PlanId, type Subscription,
} from "../lib/subscription";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

const TOOL_NAMES: Record<string, string> = {
  captions:        "Caption Generator",
  hashtags:        "Hashtag Generator",
  "image-caption": "Image Captions",
  youtube:         "YouTube Scripts",
  calendar:        "Content Calendar",
  repurpose:       "Repurposing Engine",
  "seo-blog":      "SEO Blog Writer",
  "brand-voice":   "Brand Voice System",
};

const PLAN_ICONS: Record<PlanId, React.ElementType> = {
  free:    Zap,
  starter: Rocket,
  pro:     Crown,
  agency:  Building2,
};

interface StatusResponse {
  status: "approved" | "pending" | "rejected" | "expired";
  plan?: string;
  name?: string;
  submissionId?: string;
  expiresAt?: string;
  activatedAt?: string;
  daysRemaining?: number;
  adminNote?: string;
  accessToken?: string;
  usageCount?: number;
}

function DaysBar({ days }: { days: number }) {
  const pct = Math.min(100, (days / 30) * 100);
  const color = days > 10 ? "bg-green-400" : days > 3 ? "bg-amber-400" : "bg-red-400";
  return (
    <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
      <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1, delay: 0.3 }} className={`h-full rounded-full ${color}`} />
    </div>
  );
}

function Avatar({ name, email }: { name: string; email: string }) {
  const initials = name
    ? name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()
    : email.slice(0, 2).toUpperCase();
  return (
    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-600 to-violet-800 flex items-center justify-center text-white font-extrabold text-xl flex-shrink-0">
      {initials}
    </div>
  );
}

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();

  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState("");
  const [status, setStatus]         = useState<StatusResponse | null>(null);
  const [autoChecked, setAutoChecked] = useState(false);
  const [localSub, setLocalSub]     = useState<Subscription | null>(() => getSubscription());
  const { profile, saving, save } = useProfile(user?.id);

  const check = async (emailArg?: string) => {
    const e = (emailArg ?? user?.primaryEmailAddress?.emailAddress ?? "").trim().toLowerCase();
    if (!e) return;
    setLoading(true); setError(""); setStatus(null);
    try {
      const res = await fetch(`/api/payments/check?email=${encodeURIComponent(e)}`);
      const data = await res.json() as StatusResponse & { error?: string };
      if (!res.ok) {
        if (res.status === 404) { setStatus(null); return; }
        throw new Error(data.error ?? "Failed to check status");
      }
      setStatus(data);
      if (data.status === "approved" && data.plan && data.expiresAt) {
        const sub: Subscription = {
          plan: data.plan as import("../lib/subscription").PaidPlanId,
          email: e,
          expiresAt: data.expiresAt,
          activatedAt: data.activatedAt ?? new Date().toISOString(),
          name: data.name ?? user?.fullName ?? "",
          submissionId: data.submissionId ?? "",
        };
        setSubscription(sub);
        setLocalSub(sub);
        if (data.accessToken) setAccessToken(data.accessToken);
      }
    } catch (err) {
      if (!autoChecked) setError((err as Error).message);
    } finally {
      setLoading(false);
      setAutoChecked(true);
    }
  };

  // Auto-fetch when Clerk user loads
  useEffect(() => {
    if (isLoaded && user?.primaryEmailAddress?.emailAddress && !autoChecked) {
      void check(user.primaryEmailAddress.emailAddress);
    }
  }, [isLoaded, user]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-poll every 30s while payment is pending — activates dashboard the moment admin approves
  useEffect(() => {
    if (status?.status !== "pending") return;
    const id = setInterval(() => { void check(); }, 30_000);
    return () => clearInterval(id);
  }, [status?.status]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSignOut = async () => {
    clearSubscription();
    clearAccessToken();
    await signOut({ redirectUrl: basePath || "/" });
  };

  const activeSub = localSub;
  const userEmail = user?.primaryEmailAddress?.emailAddress ?? "";
  const userName  = user?.fullName ?? user?.firstName ?? "";
  const memberSince = user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" }) : "";

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-xl mx-auto px-5 py-8">
        <header className="flex items-center gap-4 mb-8">
          <button onClick={() => setLocation("/")} className="w-10 h-10 rounded-xl bg-zinc-900 border border-white/10 flex items-center justify-center hover:bg-zinc-800 transition-colors shrink-0">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shrink-0"><Zap className="text-black w-4 h-4" /></div>
            <span className="font-extrabold text-lg">ContentForge AI</span>
          </div>
          <button onClick={handleSignOut} className="ml-auto flex items-center gap-1.5 text-xs text-zinc-500 hover:text-white border border-white/10 hover:border-white/20 px-3 py-1.5 rounded-lg transition-colors">
            <LogOut className="w-3.5 h-3.5" />Sign out
          </button>
        </header>

        {/* User profile card */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-zinc-950 border border-white/10 rounded-3xl p-6 mb-4">
          <div className="flex items-start gap-4">
            <Avatar name={userName} email={userEmail} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-0.5">
                <h1 className="font-extrabold text-xl leading-tight truncate">{userName || "Welcome!"}</h1>
                {activeSub && (
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${PLAN_COLORS[activeSub.plan as PlanId].bg} ${PLAN_COLORS[activeSub.plan as PlanId].border} ${PLAN_COLORS[activeSub.plan as PlanId].text}`}>
                    {PLAN_LABELS[activeSub.plan as PlanId]}
                  </span>
                )}
              </div>
              <p className="text-zinc-500 text-sm truncate">{userEmail}</p>
              {memberSince && (
                <div className="flex items-center gap-1.5 mt-2">
                  <Calendar className="w-3 h-3 text-zinc-600" />
                  <span className="text-xs text-zinc-600">Member since {memberSince}</span>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Business Profile */}
        {user && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 }} className="mb-4">
            <ProfileSetupBanner clerkUserId={user.id} profile={profile} saving={saving} onSave={save} />
          </motion.div>
        )}

        {/* Subscription card */}
        <AnimatePresence>
          {activeSub && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-4">
              {(() => {
                const plan = activeSub.plan as PlanId;
                const cols = PLAN_COLORS[plan];
                const Icon = PLAN_ICONS[plan];
                const days = getDaysRemaining(activeSub);
                const tools = PLAN_TOOLS[plan];

                return (
                  <div className={`border rounded-3xl p-6 ${cols.bg} ${cols.border}`}>
                    <div className="flex items-center justify-between mb-5">
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 ${cols.bg} rounded-2xl flex items-center justify-center border ${cols.border}`}>
                          <Icon className={`w-6 h-6 ${cols.text}`} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-xl text-white">{PLAN_LABELS[plan]}</span>
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${cols.bg} ${cols.text} border ${cols.border} flex items-center gap-1`}>
                              <Shield className="w-3 h-3" />Active
                            </span>
                          </div>
                          <span className="text-zinc-400 text-sm">{PLAN_PRICES[plan]}/month</span>
                        </div>
                      </div>
                    </div>

                    <div className="mb-5">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-zinc-400" />
                          <span className="text-sm font-semibold text-zinc-300">{days} days remaining</span>
                        </div>
                        <span className="text-xs text-zinc-600">Expires {new Date(activeSub.expiresAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                      </div>
                      <DaysBar days={days} />
                    </div>

                    <div>
                      <p className="text-xs text-zinc-500 uppercase tracking-widest font-semibold mb-3">Your Features</p>
                      <div className="grid grid-cols-2 gap-2">
                        {Object.keys(TOOL_NAMES).map((toolId) => {
                          const unlocked = tools.includes(toolId);
                          return (
                            <div key={toolId} className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium ${unlocked ? "bg-white/5 text-white" : "text-zinc-700"}`}>
                              {unlocked ? <Unlock className="w-3.5 h-3.5 text-green-400 flex-shrink-0" /> : <Lock className="w-3.5 h-3.5 flex-shrink-0" />}
                              <span className="truncate">{TOOL_NAMES[toolId]}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {plan !== "agency" && (
                      <button onClick={() => setLocation("/pricing")} className="mt-4 w-full border border-white/10 hover:border-white/20 rounded-xl py-2.5 text-sm font-semibold transition-colors flex items-center justify-center gap-2">
                        <Sparkles className="w-4 h-4" />Upgrade for more features
                      </button>
                    )}
                  </div>
                );
              })()}
            </motion.div>
          )}
        </AnimatePresence>

        {/* No active subscription */}
        {!activeSub && !loading && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-zinc-950 border border-white/10 rounded-3xl p-6 mb-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center flex-shrink-0">
                <User className="w-5 h-5 text-zinc-400" />
              </div>
              <div>
                <p className="font-bold">Free Plan</p>
                <p className="text-zinc-500 text-sm">1 generation — upgrade to unlock full access</p>
              </div>
            </div>
            <button onClick={() => setLocation("/pricing")}
              className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 text-white py-3 rounded-xl font-bold text-sm transition-colors">
              <Crown className="w-4 h-4" />View Paid Plans
            </button>
          </motion.div>
        )}

        {/* Usage this period */}
        {(() => {
          const plan: PlanId = activeSub ? (activeSub.plan as PlanId) : "free";
          const isUnlimited = plan === "agency";
          const limit = isUnlimited ? Infinity : (PLAN_LIMITS[plan] ?? 1);
          const usage = getUsage(plan);
          const used = usage.count;
          const remaining = isUnlimited ? Infinity : Math.max(0, limit - used);
          const pct = isUnlimited ? 5 : Math.min(100, (used / Math.max(limit, 1)) * 100);
          const cols = PLAN_COLORS[plan];
          const isMonthly = plan !== "free";
          const periodLabel = isMonthly
            ? `${new Date().toLocaleString("en-IN", { month: "long" })} ${new Date().getFullYear()}`
            : "Lifetime";
          const barColor = pct >= 90 ? "bg-red-500" : pct >= 70 ? "bg-amber-400" : "bg-green-400";
          return (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
              className="bg-zinc-950 border border-white/10 rounded-3xl p-6 mb-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-zinc-900 flex items-center justify-center flex-shrink-0">
                    <TrendingUp className="w-5 h-5 text-zinc-400" />
                  </div>
                  <div>
                    <h2 className="font-bold">Content Usage</h2>
                    <p className="text-zinc-500 text-xs">{periodLabel}{isMonthly ? " · Resets monthly" : " · One-time"}</p>
                  </div>
                </div>
                {isUnlimited ? (
                  <span className={`text-xs font-bold px-3 py-1.5 rounded-full border ${cols.bg} ${cols.border} ${cols.text}`}>Unlimited</span>
                ) : (
                  <span className={`text-xs font-bold px-3 py-1.5 rounded-full border ${remaining === 0 ? "bg-red-500/10 border-red-500/20 text-red-400" : `${cols.bg} ${cols.border} ${cols.text}`}`}>
                    {remaining === 0 ? "Limit reached" : `${remaining} left`}
                  </span>
                )}
              </div>

              {!isUnlimited && (
                <>
                  <div className="h-2.5 bg-zinc-900 rounded-full overflow-hidden mb-3">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, delay: 0.2 }}
                      className={`h-full rounded-full ${barColor}`} />
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-400 font-semibold">{used} generations used</span>
                    <span className="text-zinc-600">{limit} total{isMonthly ? "/month" : ""}</span>
                  </div>
                </>
              )}

              {isUnlimited && (
                <div className="flex items-center gap-3 text-sm text-zinc-400">
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span>Unlimited generations — <span className="font-bold text-white">{used} created</span> so far</span>
                </div>
              )}

              {!activeSub && remaining === 0 && (
                <button onClick={() => setLocation("/pricing")}
                  className="mt-4 w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 text-white py-3 rounded-xl font-bold text-sm transition-colors">
                  <Crown className="w-4 h-4" />Upgrade to Get More Generations
                </button>
              )}
            </motion.div>
          );
        })()}

        {/* Status results */}
        <AnimatePresence>
          {status && status.status !== "approved" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-4">
              {status.status === "pending" && (
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-5">
                  <div className="flex items-start gap-4">
                    <AlertCircle className="w-6 h-6 text-amber-400 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="font-bold text-amber-400 mb-1">Payment Under Review</p>
                      <p className="text-zinc-400 text-sm">We're verifying your payment. You'll be notified on WhatsApp once activated — usually within minutes.</p>
                      {status.submissionId && <p className="text-zinc-600 text-xs mt-2 font-mono">Ref: {status.submissionId.slice(0, 16)}…</p>}
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-2 bg-amber-500/5 border border-amber-500/10 rounded-xl px-3 py-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse flex-shrink-0" />
                    <span className="text-amber-400/80 text-xs font-semibold">Auto-checking every 30 seconds — this page will activate instantly once admin approves</span>
                  </div>
                </div>
              )}
              {status.status === "rejected" && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-5 flex items-start gap-4">
                  <XCircle className="w-6 h-6 text-red-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-red-400 mb-1">Payment Rejected</p>
                    <p className="text-zinc-400 text-sm">{status.adminNote ?? "Please contact us on WhatsApp for assistance."}</p>
                    <button onClick={() => setLocation("/pricing")} className="text-sm font-bold text-white mt-3 border border-white/20 px-3 py-1.5 rounded-lg hover:bg-white/5 transition-colors">Try Again</button>
                  </div>
                </div>
              )}
              {status.status === "expired" && (
                <div className="bg-zinc-800/50 border border-white/10 rounded-2xl p-5 flex items-start gap-4">
                  <Clock className="w-6 h-6 text-zinc-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-zinc-300 mb-1">Subscription Expired</p>
                    <p className="text-zinc-500 text-sm">Your plan has expired. Renew to continue accessing premium features.</p>
                    <button onClick={() => setLocation("/pricing")} className="text-sm font-bold text-white mt-3 bg-white/10 px-3 py-1.5 rounded-lg hover:bg-white/20 transition-colors">Renew Now</button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading state */}
        {loading && (
          <div className="flex items-center justify-center gap-2 py-6 text-zinc-600">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">Checking subscription…</span>
          </div>
        )}

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm mb-4">{error}</div>
        )}

        {/* Quick actions */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="grid grid-cols-2 gap-3 mb-4">
          <button onClick={() => void check()} disabled={loading}
            className="flex items-center justify-center gap-2 border border-white/10 hover:border-white/20 rounded-xl py-3 text-sm font-semibold text-zinc-400 hover:text-white transition-all disabled:opacity-50">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            Refresh Status
          </button>
          {!activeSub ? (
            <button onClick={() => setLocation("/confirm")}
              className="flex items-center justify-center gap-2 border border-white/10 hover:border-white/20 rounded-xl py-3 text-sm font-semibold text-zinc-400 hover:text-white transition-all">
              <CheckCircle2 className="w-4 h-4" />Submit Payment
            </button>
          ) : (
            <button onClick={() => setLocation("/tools")}
              className="flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 rounded-xl py-3 text-sm font-bold text-white transition-colors">
              <Sparkles className="w-4 h-4" />Open Tools
            </button>
          )}
        </motion.div>

        {/* Footer note for no subscription */}
        {!activeSub && (
          <p className="text-zinc-600 text-xs text-center">
            Already paid?{" "}
            <button onClick={() => setLocation("/confirm")} className="text-zinc-400 hover:text-white underline transition-colors">
              Submit payment proof
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
