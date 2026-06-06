import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import {
  Zap, ArrowLeft, Mail, Loader2, CheckCircle2, Crown, Rocket, Building2,
  Clock, AlertCircle, XCircle, Shield, Lock, Unlock, RefreshCw,
} from "lucide-react";
import {
  setSubscription, clearSubscription, getSubscription, getDaysRemaining,
  setAccessToken, clearAccessToken,
  getUsage, PLAN_LABELS, PLAN_PRICES, PLAN_COLORS, PLAN_TOOLS, PLAN_LIMITS,
  type PlanId, type Subscription,
} from "../lib/subscription";

const TOOL_NAMES: Record<string, string> = {
  captions:    "Social Media Captions",
  hashtags:    "Hashtag Generator",
  youtube:     "YouTube Scripts",
  calendar:    "Content Calendar",
  repurpose:   "Repurposing Engine",
  "seo-blog":  "SEO Blog Writer",
  "brand-voice":"Brand Voice System",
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

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState<StatusResponse | null>(null);

  // Load existing subscription from localStorage on mount
  const [localSub, setLocalSub] = useState<Subscription | null>(() => getSubscription());

  const check = async (emailToCheck?: string) => {
    const e = (emailToCheck ?? email).trim().toLowerCase();
    if (!e) { setError("Please enter your email address"); return; }
    setLoading(true); setError(""); setStatus(null);
    try {
      const res = await fetch(`/api/payments/check?email=${encodeURIComponent(e)}`);
      const data = await res.json() as StatusResponse & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Failed to check status");
      setStatus(data);

      // If approved, save to localStorage and store access token for server-side enforcement
      if (data.status === "approved" && data.plan && data.expiresAt) {
        const sub: Subscription = {
          plan: data.plan as import("../lib/subscription").PaidPlanId,
          email: e,
          expiresAt: data.expiresAt,
          activatedAt: data.activatedAt ?? new Date().toISOString(),
          name: data.name ?? "",
          submissionId: data.submissionId ?? "",
        };
        setSubscription(sub);
        setLocalSub(sub);
        // Store server-issued access token so API calls are server-validated
        if ((data as StatusResponse & { accessToken?: string }).accessToken) {
          setAccessToken((data as StatusResponse & { accessToken?: string }).accessToken!);
        }
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    clearSubscription();
    clearAccessToken();
    setLocalSub(null);
    setStatus(null);
    setEmail("");
  };

  // Show saved subscription first
  const activeSub = localSub;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-xl mx-auto px-5 py-8">
        <header className="flex items-center gap-4 mb-10">
          <button onClick={() => setLocation("/")} className="w-10 h-10 rounded-xl bg-zinc-900 border border-white/10 flex items-center justify-center hover:bg-zinc-800 transition-colors shrink-0">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shrink-0"><Zap className="text-black w-4 h-4" /></div>
            <span className="font-extrabold text-lg">ContentForge AI</span>
          </div>
        </header>

        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight mb-2">My Subscription</h1>
          <p className="text-zinc-400">Check your plan, access level, and days remaining.</p>
        </div>

        {/* Active subscription card */}
        <AnimatePresence>
          {activeSub && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
              {(() => {
                const plan = activeSub.plan as PlanId;
                const cols = PLAN_COLORS[plan];
                const Icon = PLAN_ICONS[plan];
                const days = getDaysRemaining(activeSub);
                const tools = PLAN_TOOLS[plan];

                return (
                  <div className={`border rounded-3xl p-6 ${cols.bg} ${cols.border}`}>
                    {/* Header */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 ${cols.bg} rounded-2xl flex items-center justify-center border ${cols.border}`}>
                          <Icon className={`w-6 h-6 ${cols.text}`} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-xl text-white">{PLAN_LABELS[plan]}</span>
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${cols.bg} ${cols.text} border ${cols.border}`}>
                              <Shield className="w-3 h-3 inline mr-1" />Active
                            </span>
                          </div>
                          <span className="text-zinc-400 text-sm">{PLAN_PRICES[plan]}/month</span>
                        </div>
                      </div>
                      <button onClick={logout} className="text-xs text-zinc-600 hover:text-zinc-400 transition-colors">Sign out</button>
                    </div>

                    {/* Days remaining */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-zinc-400" />
                          <span className="text-sm font-semibold text-zinc-300">{days} days remaining</span>
                        </div>
                        <span className="text-xs text-zinc-600">Expires {new Date(activeSub.expiresAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                      </div>
                      <DaysBar days={days} />
                    </div>

                    {/* Features */}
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
                      <button onClick={() => setLocation("/pricing")} className="mt-4 w-full border border-white/10 hover:border-white/20 rounded-xl py-2.5 text-sm font-semibold transition-colors">
                        Upgrade for more features
                      </button>
                    )}
                  </div>
                );
              })()}
            </motion.div>
          )}
        </AnimatePresence>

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
              className="bg-zinc-950 border border-white/10 rounded-3xl p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-bold text-lg">Content Usage</h2>
                  <p className="text-zinc-500 text-sm">{periodLabel}{isMonthly ? " · Resets monthly" : " · One-time"}</p>
                </div>
                {isUnlimited ? (
                  <span className={`text-xs font-bold px-3 py-1.5 rounded-full border ${cols.bg} ${cols.border} ${cols.text}`}>
                    Unlimited
                  </span>
                ) : (
                  <span className={`text-xs font-bold px-3 py-1.5 rounded-full border ${remaining === 0 ? "bg-red-500/10 border-red-500/20 text-red-400" : `${cols.bg} ${cols.border} ${cols.text}`}`}>
                    {remaining === 0 ? "Limit reached" : `${remaining} left`}
                  </span>
                )}
              </div>

              {!isUnlimited && (
                <>
                  <div className="h-3 bg-zinc-900 rounded-full overflow-hidden mb-3">
                    <div className={`h-full rounded-full transition-all duration-700 ${barColor}`} style={{ width: `${pct}%` }} />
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
                  <span>You have unlimited generations — <span className="font-bold text-white">{used} generated</span> so far</span>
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

        {/* Check status form */}
        <div className="bg-zinc-950 border border-white/10 rounded-3xl p-6 mb-6">
          <h2 className="font-bold text-lg mb-1">{activeSub ? "Refresh Status" : "Check Subscription"}</h2>
          <p className="text-zinc-500 text-sm mb-4">Enter the email you used during payment.</p>
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
              <input value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={(e) => e.key === "Enter" && check()}
                type="email" placeholder="you@example.com"
                className="w-full bg-zinc-900 border border-white/10 focus:border-white/30 rounded-xl pl-10 pr-4 py-3 text-white text-sm placeholder:text-zinc-600 focus:outline-none transition-colors" />
            </div>
            <button onClick={() => check()} disabled={loading}
              className="flex items-center gap-2 bg-white text-black px-4 py-3 rounded-xl font-bold text-sm hover:bg-zinc-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              {loading ? "Checking…" : "Check"}
            </button>
          </div>
          {error && <p className="text-red-400 text-sm font-medium mt-2">{error}</p>}
        </div>

        {/* Status result */}
        <AnimatePresence>
          {status && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              {status.status === "pending" && (
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-5 flex items-start gap-4">
                  <AlertCircle className="w-6 h-6 text-amber-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-amber-400 mb-1">Payment Under Review</p>
                    <p className="text-zinc-400 text-sm">Your payment is being verified. We'll activate your account on WhatsApp shortly.</p>
                    {status.submissionId && <p className="text-zinc-600 text-xs mt-2 font-mono">ID: {status.submissionId}</p>}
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
                    <p className="text-zinc-500 text-sm">Your {PLAN_LABELS[status.plan as PlanId] ?? ""} plan has expired. Renew to continue accessing features.</p>
                    <button onClick={() => setLocation("/pricing")} className="text-sm font-bold text-white mt-3 bg-white/10 px-3 py-1.5 rounded-lg hover:bg-white/20 transition-colors">Renew Now</button>
                  </div>
                </div>
              )}
              {status.status === "approved" && (
                <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-4 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
                  <p className="text-green-400 font-semibold text-sm">Subscription loaded! Check your plan card above.</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-8 text-center">
          <p className="text-zinc-600 text-sm mb-2">Just paid? Submit your transaction ID first.</p>
          <button onClick={() => setLocation("/confirm")} className="text-sm font-semibold text-zinc-400 hover:text-white border border-white/10 px-4 py-2 rounded-xl transition-colors">
            Submit Payment → Confirm Page
          </button>
        </div>
      </div>
    </div>
  );
}
