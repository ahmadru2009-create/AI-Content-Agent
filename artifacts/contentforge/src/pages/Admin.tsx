import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import {
  Zap, ArrowLeft, Lock, Loader2, CheckCircle2, XCircle, Clock,
  RefreshCw, ChevronDown, ChevronUp, Shield,
  Rocket, Crown, Building2, TrendingUp, Users, IndianRupee,
  AlertTriangle, ImageIcon, ExternalLink, Search, UserCog, PlusCircle, MinusCircle,
} from "lucide-react";

type SubmissionStatus = "pending" | "approved" | "rejected";

interface Submission {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  plan: string;
  amount: number;
  txnId: string;
  status: SubmissionStatus;
  adminNote: string | null;
  createdAt: string;
  approvedAt: string | null;
  expiresAt: string | null;
  usageCount: number;
  accessToken: string | null;
  screenshotData: string | null;
}

const PLAN_ICONS: Record<string, React.ElementType> = {
  starter: Rocket,
  pro:     Crown,
  agency:  Building2,
};

const PLAN_LIMITS: Record<string, number> = {
  starter: 30,
  pro:     200,
  agency:  Infinity,
};

const PLAN_COLORS: Record<string, string> = {
  starter: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  pro:     "text-violet-400 bg-violet-500/10 border-violet-500/20",
  agency:  "text-amber-400 bg-amber-500/10 border-amber-500/20",
};

const STATUS_UI = {
  pending:  { cls: "text-amber-400 bg-amber-500/10 border-amber-500/20", icon: Clock,        label: "Pending"  },
  approved: { cls: "text-green-400 bg-green-500/10 border-green-500/20", icon: CheckCircle2, label: "Active"   },
  rejected: { cls: "text-red-400 bg-red-500/10 border-red-500/20",       icon: XCircle,      label: "Rejected" },
};

const PASS_KEY = "cf_admin_pass";

// ─── Stats bar ─────────────────────────────────────────────────────────────────
function StatsBar({ subs }: { subs: Submission[] }) {
  const approved  = subs.filter(s => s.status === "approved");
  const active    = approved.filter(s => s.expiresAt && new Date(s.expiresAt) > new Date());
  const pending   = subs.filter(s => s.status === "pending").length;
  const revenue   = approved.reduce((n, s) => n + s.amount, 0);
  const expiring  = active.filter(s => {
    if (!s.expiresAt) return false;
    return Math.ceil((new Date(s.expiresAt).getTime() - Date.now()) / 86400000) <= 7;
  }).length;

  const byPlan: Record<string, number> = {};
  approved.forEach(s => { byPlan[s.plan] = (byPlan[s.plan] ?? 0) + s.amount; });

  return (
    <div className="space-y-3 mb-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: IndianRupee, color: "text-green-400", label: "Revenue",       value: `₹${revenue.toLocaleString("en-IN")}`, sub: `${approved.length} subscriptions` },
          { icon: Users,       color: "text-blue-400",  label: "Active",         value: String(active.length),                  sub: `of ${approved.length} approved`    },
          { icon: Clock,       color: "text-amber-400", label: "Pending",        value: String(pending),                        sub: "awaiting approval"                  },
          { icon: AlertTriangle, color: expiring > 0 ? "text-amber-400" : "text-zinc-600", label: "Expiring (7d)", value: String(expiring), sub: "need renewal" },
        ].map(({ icon: Icon, color, label, value, sub }) => (
          <div key={label} className="bg-zinc-950 border border-white/5 rounded-2xl p-4">
            <div className="flex items-center gap-1.5 mb-1">
              <Icon className={`w-3.5 h-3.5 ${color}`} />
              <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wide">{label}</span>
            </div>
            <p className="text-2xl font-black">{value}</p>
            <p className="text-xs text-zinc-600 mt-0.5">{sub}</p>
          </div>
        ))}
      </div>

      {Object.keys(byPlan).length > 1 && (
        <div className="bg-zinc-950 border border-white/5 rounded-2xl px-4 py-3 flex items-center gap-6 flex-wrap">
          <div className="flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-violet-400" />
            <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wide">By Plan</span>
          </div>
          {(["starter","pro","agency"] as const).map(p => {
            const rev = byPlan[p];
            if (!rev) return null;
            const PIcon = PLAN_ICONS[p]!;
            const c = { starter:"text-blue-400", pro:"text-violet-400", agency:"text-amber-400" }[p];
            return (
              <div key={p} className="flex items-center gap-1.5">
                <PIcon className={`w-3.5 h-3.5 ${c}`} />
                <span className={`text-sm font-bold capitalize ${c}`}>{p}</span>
                <span className="text-white font-bold text-sm">₹{rev.toLocaleString("en-IN")}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Usage bar ─────────────────────────────────────────────────────────────────
function UsageBar({ used, plan }: { used: number; plan: string }) {
  const limit = PLAN_LIMITS[plan] ?? 1;
  if (limit === Infinity) {
    return <p className="text-xs text-amber-400 font-semibold">∞ Unlimited · {used} used this month</p>;
  }
  const pct = Math.min((used / limit) * 100, 100);
  const barColor = pct >= 90 ? "bg-red-500" : pct >= 70 ? "bg-amber-500" : "bg-green-500";
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-zinc-500">Monthly usage</span>
        <span className={`font-bold ${pct >= 90 ? "text-red-400" : pct >= 70 ? "text-amber-400" : "text-green-400"}`}>{used} / {limit}</span>
      </div>
      <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.6, ease: "easeOut" }}
          className={`h-full rounded-full ${barColor}`} />
      </div>
    </div>
  );
}

// ─── Screenshot lightbox ────────────────────────────────────────────────────────
function ScreenshotView({ data }: { data: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className="group relative w-full rounded-xl overflow-hidden border border-white/10 hover:border-white/20 transition-colors">
        <img src={data} alt="Payment screenshot" className="w-full max-h-36 object-cover" />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
          <ExternalLink className="w-4 h-4 text-white" />
          <span className="text-white text-xs font-semibold">View full</span>
        </div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] bg-black/90 flex items-center justify-center p-4"
            onClick={() => setOpen(false)}>
            <motion.img initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              src={data} alt="Payment screenshot"
              className="max-w-full max-h-full rounded-2xl shadow-2xl object-contain"
              onClick={e => e.stopPropagation()} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ─── Submission row ─────────────────────────────────────────────────────────────
function SubmissionRow({ sub, password, onRefresh }: { sub: Submission; password: string; onRefresh: () => void }) {
  const [expanded, setExpanded]           = useState(false);
  const [acting, setActing]               = useState(false);
  const [rejectNote, setRejectNote]       = useState("");
  const [showRejectInput, setShowRejectInput] = useState(false);

  const act = async (action: "approve" | "reject") => {
    setActing(true);
    try {
      await fetch(`/api/admin/payments/${sub.id}/${action}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${password}` },
        body: action === "reject" ? JSON.stringify({ adminNote: rejectNote || null }) : undefined,
      });
      onRefresh();
    } catch {}
    setActing(false);
  };

  const PlanIcon   = PLAN_ICONS[sub.plan] ?? Rocket;
  const planCls    = PLAN_COLORS[sub.plan] ?? PLAN_COLORS["starter"]!;
  const statusUi   = STATUS_UI[sub.status];
  const StatusIcon = statusUi.icon;
  const isExpired  = sub.expiresAt && new Date(sub.expiresAt) < new Date();
  const daysLeft   = sub.expiresAt ? Math.ceil((new Date(sub.expiresAt).getTime() - Date.now()) / 86400000) : null;
  const hasTxnId   = sub.txnId && sub.txnId !== "screenshot_only" && sub.txnId.trim() !== "";

  return (
    <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
      className={`bg-zinc-950 border rounded-2xl overflow-hidden ${isExpired && sub.status === "approved" ? "border-red-500/20" : "border-white/5"}`}>
      
      {/* Row header */}
      <div className="flex items-center gap-3 p-4 cursor-pointer select-none" onClick={() => setExpanded(e => !e)}>
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center border flex-shrink-0 ${planCls}`}>
          <PlanIcon className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-sm truncate">{sub.name}</span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${planCls}`}>{sub.plan}</span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 ${isExpired && sub.status === "approved" ? "text-red-400 bg-red-500/10 border-red-500/20" : statusUi.cls}`}>
              <StatusIcon className="w-3 h-3" />
              {isExpired && sub.status === "approved" ? "Expired" : statusUi.label}
            </span>
            {sub.screenshotData && (
              <span className="text-xs font-bold px-2 py-0.5 rounded-full border text-zinc-400 bg-white/5 border-white/10 flex items-center gap-1">
                <ImageIcon className="w-3 h-3" />Screenshot
              </span>
            )}
            {sub.status === "approved" && !isExpired && daysLeft !== null && daysLeft <= 7 && (
              <span className="text-xs font-bold px-2 py-0.5 rounded-full border text-amber-400 bg-amber-500/10 border-amber-500/20">
                {daysLeft}d left
              </span>
            )}
          </div>
          <p className="text-zinc-500 text-xs truncate mt-0.5">
            {sub.email} · ₹{sub.amount.toLocaleString("en-IN")} · {new Date(sub.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
          </p>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-zinc-600 flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-zinc-600 flex-shrink-0" />}
      </div>

      {/* Expanded detail */}
      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="border-t border-white/5 p-4 space-y-4">

              {/* Payment proof */}
              <div>
                <p className="text-xs text-zinc-600 uppercase tracking-wide font-semibold mb-2">Payment Proof</p>
                {sub.screenshotData ? (
                  <ScreenshotView data={sub.screenshotData} />
                ) : hasTxnId ? (
                  <div className="bg-zinc-900 rounded-xl px-4 py-3">
                    <p className="text-xs text-zinc-500 mb-1">UTR / Transaction ID</p>
                    <p className="text-white font-mono text-sm break-all font-semibold">{sub.txnId}</p>
                  </div>
                ) : (
                  <p className="text-zinc-600 text-sm italic">No proof provided</p>
                )}
                {/* Show both if screenshot AND txnId both present */}
                {sub.screenshotData && hasTxnId && (
                  <div className="bg-zinc-900 rounded-xl px-4 py-2 mt-2">
                    <span className="text-xs text-zinc-500">Also provided UTR: </span>
                    <span className="text-white font-mono text-xs">{sub.txnId}</span>
                  </div>
                )}
              </div>

              {/* Detail grid */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                {([
                  ["WhatsApp",     sub.whatsapp],
                  ["Submission ID",sub.id.slice(0,12) + "…"],
                  ...(sub.expiresAt  ? [["Expires",   new Date(sub.expiresAt).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })]] : []),
                  ...(sub.approvedAt ? [["Activated",  new Date(sub.approvedAt).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })]] : []),
                  ...(sub.adminNote  ? [["Note",       sub.adminNote]] : []),
                ] as [string, string][]).map(([k, v]) => (
                  <div key={k}>
                    <p className="text-zinc-600 text-xs uppercase tracking-wide font-semibold">{k}</p>
                    <p className="text-zinc-200 font-mono text-xs break-all">{v}</p>
                  </div>
                ))}
              </div>

              {/* Usage (approved + active only) */}
              {sub.status === "approved" && !isExpired && (
                <div className="bg-zinc-900 rounded-xl p-3">
                  <UsageBar used={sub.usageCount ?? 0} plan={sub.plan} />
                </div>
              )}

              {/* Status banner */}
              {sub.status === "approved" && (
                <div className={`flex items-center gap-2 rounded-xl px-3 py-2 ${isExpired ? "bg-red-500/10 border border-red-500/20" : "bg-green-500/10 border border-green-500/20"}`}>
                  <CheckCircle2 className={`w-4 h-4 flex-shrink-0 ${isExpired ? "text-red-400" : "text-green-400"}`} />
                  <p className={`text-sm font-semibold ${isExpired ? "text-red-400" : "text-green-400"}`}>
                    {isExpired ? "Expired" : `Active — ${daysLeft}d remaining · ₹${sub.amount}/mo`}
                  </p>
                </div>
              )}

              {/* Actions */}
              {sub.status === "pending" && (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <button onClick={() => act("approve")} disabled={acting}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-green-500 hover:bg-green-400 text-black py-2.5 rounded-xl font-bold text-sm transition-colors disabled:opacity-50">
                      {acting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                      Approve & Activate
                    </button>
                    <button onClick={() => setShowRejectInput(s => !s)}
                      className="flex items-center gap-1.5 border border-red-500/30 text-red-400 hover:bg-red-500/10 px-3 py-2.5 rounded-xl font-bold text-sm transition-colors">
                      <XCircle className="w-4 h-4" />Reject
                    </button>
                  </div>
                  <AnimatePresence>
                    {showRejectInput && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                        <div className="flex gap-2 pt-1">
                          <input value={rejectNote} onChange={e => setRejectNote(e.target.value)} placeholder="Rejection reason (optional)"
                            className="flex-1 bg-zinc-900 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-red-500/40" />
                          <button onClick={() => act("reject")} disabled={acting}
                            className="bg-red-500/20 hover:bg-red-500/30 text-red-400 px-3 py-2 rounded-lg text-sm font-bold transition-colors disabled:opacity-50">
                            Confirm
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Active subscriptions tab ───────────────────────────────────────────────────
function ActiveTab({ subs }: { subs: Submission[] }) {
  const active = subs
    .filter(s => s.status === "approved" && s.expiresAt && new Date(s.expiresAt) > new Date())
    .sort((a, b) => new Date(b.approvedAt ?? 0).getTime() - new Date(a.approvedAt ?? 0).getTime());

  if (!active.length) {
    return (
      <div className="text-center py-16 text-zinc-600">
        <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
        <p className="font-medium">No active subscriptions</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {active.map(sub => {
        const limit    = PLAN_LIMITS[sub.plan] ?? 1;
        const pct      = limit === Infinity ? 0 : Math.min(((sub.usageCount ?? 0) / limit) * 100, 100);
        const daysLeft = sub.expiresAt ? Math.ceil((new Date(sub.expiresAt).getTime() - Date.now()) / 86400000) : 0;
        const PlanIcon = PLAN_ICONS[sub.plan] ?? Rocket;
        const planCls  = PLAN_COLORS[sub.plan] ?? "";
        const barColor = pct >= 90 ? "bg-red-500" : pct >= 70 ? "bg-amber-500" : "bg-green-500";

        return (
          <div key={sub.id} className="bg-zinc-950 border border-white/5 rounded-2xl p-4">
            <div className="flex items-start gap-3 mb-3">
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center border flex-shrink-0 mt-0.5 ${planCls}`}>
                <PlanIcon className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate">{sub.name}</p>
                <p className="text-xs text-zinc-500 truncate">{sub.email}</p>
                <p className="text-xs text-zinc-600 mt-0.5">{sub.whatsapp}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className={`text-xs font-bold ${daysLeft <= 7 ? "text-amber-400" : "text-zinc-400"}`}>{daysLeft}d left</p>
                <p className="text-xs text-zinc-600 capitalize">{sub.plan}</p>
                <p className="text-xs text-zinc-600">₹{sub.amount}/mo</p>
              </div>
            </div>
            {limit !== Infinity ? (
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-600">Usage this month</span>
                  <span className={`font-bold ${pct >= 90 ? "text-red-400" : "text-zinc-400"}`}>{sub.usageCount ?? 0}/{limit}</span>
                </div>
                <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.6 }}
                    className={`h-full rounded-full ${barColor}`} />
                </div>
              </div>
            ) : (
              <p className="text-xs text-amber-400 font-semibold">∞ Unlimited generations</p>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── User Management tab ────────────────────────────────────────────────────────
function UserManagement({ password }: { password: string }) {
  const authHeaders = { Authorization: `Bearer ${password}`, "Content-Type": "application/json" };

  // Search
  const [searchEmail, setSearchEmail]     = useState("");
  const [searching, setSearching]         = useState(false);
  const [searchResult, setSearchResult]   = useState<Submission[] | null>(null);
  const [searchError, setSearchError]     = useState("");

  // Manual activation
  const [actEmail, setActEmail]           = useState("");
  const [actPlan, setActPlan]             = useState<"starter" | "pro" | "agency">("starter");
  const [actNote, setActNote]             = useState("");
  const [activating, setActivating]       = useState(false);
  const [actResult, setActResult]         = useState<{ ok: boolean; msg: string } | null>(null);

  // Credit management
  const [creditEmail, setCreditEmail]     = useState("");
  const [crediting, setCrediting]         = useState(false);
  const [creditResult, setCreditResult]   = useState<{ ok: boolean; msg: string } | null>(null);

  const search = async () => {
    const q = searchEmail.trim().toLowerCase();
    if (!q) return;
    setSearching(true); setSearchError(""); setSearchResult(null);
    try {
      const res = await fetch(`/api/admin/users/search?email=${encodeURIComponent(q)}`, { headers: authHeaders });
      const data = await res.json() as { submissions?: Submission[]; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Failed to search");
      setSearchResult(data.submissions ?? []);
      if ((data.submissions ?? []).length > 0) {
        setActEmail(q);
        setCreditEmail(q);
      }
    } catch (err) {
      setSearchError((err as Error).message);
    } finally {
      setSearching(false);
    }
  };

  const activate = async () => {
    const email = actEmail.trim().toLowerCase();
    if (!email) return;
    setActivating(true); setActResult(null);
    try {
      const res = await fetch("/api/admin/users/activate", {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ email, plan: actPlan, note: actNote.trim() || undefined }),
      });
      const data = await res.json() as { submission?: Submission; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Failed to activate");
      const exp = data.submission?.expiresAt ? new Date(data.submission.expiresAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";
      setActResult({ ok: true, msg: `${email} activated on ${actPlan} plan — expires ${exp}` });
      setActNote("");
    } catch (err) {
      setActResult({ ok: false, msg: (err as Error).message });
    } finally {
      setActivating(false);
    }
  };

  const adjustCredits = async (delta: number) => {
    const email = creditEmail.trim().toLowerCase();
    if (!email) return;
    setCrediting(true); setCreditResult(null);
    try {
      const res = await fetch("/api/admin/users/credits", {
        method: "PATCH",
        headers: authHeaders,
        body: JSON.stringify({ email, delta }),
      });
      const data = await res.json() as { usageCount?: number; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Failed to adjust");
      const action = delta < 0 ? `Freed ${Math.abs(delta)} generation${Math.abs(delta) !== 1 ? "s" : ""}` : `Consumed ${delta} generation${delta !== 1 ? "s" : ""}`;
      setCreditResult({ ok: true, msg: `${action} — new usage count: ${data.usageCount}` });
    } catch (err) {
      setCreditResult({ ok: false, msg: (err as Error).message });
    } finally {
      setCrediting(false);
    }
  };

  return (
    <div className="space-y-5">

      {/* ── Search ── */}
      <div className="bg-zinc-950 border border-white/5 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Search className="w-4 h-4 text-zinc-500" />
          <p className="text-xs text-zinc-500 uppercase tracking-widest font-bold">Find User by Email</p>
        </div>
        <div className="flex gap-2">
          <input
            value={searchEmail} onChange={e => setSearchEmail(e.target.value)}
            onKeyDown={e => e.key === "Enter" && search()}
            placeholder="user@example.com"
            className="flex-1 bg-zinc-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30 transition-colors"
          />
          <button onClick={search} disabled={searching || !searchEmail.trim()}
            className="flex items-center gap-1.5 bg-white text-black px-4 py-2.5 rounded-xl font-bold text-sm disabled:opacity-50 hover:bg-zinc-100 transition-colors">
            {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            Search
          </button>
        </div>
        {searchError && <p className="text-red-400 text-sm mt-2">{searchError}</p>}

        {searchResult !== null && (
          <div className="mt-4">
            {searchResult.length === 0 ? (
              <p className="text-zinc-600 text-sm italic">No records found for this email.</p>
            ) : (
              <div className="space-y-2">
                {searchResult.map(sub => {
                  const PIcon = PLAN_ICONS[sub.plan] ?? Rocket;
                  const planCls = PLAN_COLORS[sub.plan] ?? PLAN_COLORS["starter"]!;
                  const statusUi = STATUS_UI[sub.status];
                  const StatusIcon = statusUi.icon;
                  const isExpired = sub.expiresAt && new Date(sub.expiresAt) < new Date();
                  const daysLeft = sub.expiresAt ? Math.ceil((new Date(sub.expiresAt).getTime() - Date.now()) / 86400000) : null;
                  const limit = PLAN_LIMITS[sub.plan] ?? 1;
                  return (
                    <div key={sub.id} className="bg-zinc-900 rounded-xl p-4 space-y-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className={`w-6 h-6 rounded-lg flex items-center justify-center border flex-shrink-0 ${planCls}`}>
                          <PIcon className="w-3 h-3" />
                        </div>
                        <span className="text-sm font-bold text-white">{sub.name}</span>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full border capitalize ${planCls}`}>{sub.plan}</span>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 ${isExpired && sub.status === "approved" ? "text-red-400 bg-red-500/10 border-red-500/20" : statusUi.cls}`}>
                          <StatusIcon className="w-3 h-3" />
                          {isExpired && sub.status === "approved" ? "Expired" : statusUi.label}
                        </span>
                        {sub.status === "approved" && !isExpired && daysLeft !== null && (
                          <span className="text-xs text-zinc-500 font-semibold">{daysLeft}d left</span>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
                        {[
                          ["Email", sub.email],
                          ["WhatsApp", sub.whatsapp || "—"],
                          ["Amount", `₹${sub.amount}`],
                          ["Submitted", new Date(sub.createdAt).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })],
                          ...(sub.approvedAt ? [["Activated", new Date(sub.approvedAt).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })]] : []),
                          ...(sub.adminNote ? [["Note", sub.adminNote]] : []),
                        ].map(([k, v]) => (
                          <div key={k}>
                            <span className="text-zinc-600 uppercase tracking-wide font-semibold">{k}: </span>
                            <span className="text-zinc-300">{v}</span>
                          </div>
                        ))}
                      </div>
                      {sub.status === "approved" && !isExpired && (
                        <div className="bg-zinc-950 rounded-lg p-2">
                          <UsageBar used={sub.usageCount ?? 0} plan={sub.plan} />
                          {limit !== Infinity && (
                            <p className="text-xs text-zinc-600 mt-1">
                              {Math.max(0, limit - (sub.usageCount ?? 0))} generations remaining this month
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Emergency Manual Activation ── */}
      <div className="bg-zinc-950 border border-white/5 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <UserCog className="w-4 h-4 text-zinc-500" />
          <p className="text-xs text-zinc-500 uppercase tracking-widest font-bold">Emergency Plan Activation</p>
        </div>
        <div className="space-y-3">
          <input
            value={actEmail} onChange={e => setActEmail(e.target.value)}
            placeholder="user@example.com"
            className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30 transition-colors"
          />
          <div className="grid grid-cols-3 gap-2">
            {(["starter","pro","agency"] as const).map(p => {
              const cls = { starter: "text-blue-400 border-blue-500/40 bg-blue-500/10", pro: "text-violet-400 border-violet-500/40 bg-violet-500/10", agency: "text-amber-400 border-amber-500/40 bg-amber-500/10" }[p];
              const inactive = "text-zinc-500 border-white/10 hover:text-white";
              return (
                <button key={p} onClick={() => setActPlan(p)}
                  className={`py-2 rounded-xl text-sm font-bold capitalize border transition-colors ${actPlan === p ? cls : inactive}`}>
                  {p}
                </button>
              );
            })}
          </div>
          <input
            value={actNote} onChange={e => setActNote(e.target.value)}
            placeholder="Internal note (optional)"
            className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30 transition-colors"
          />
          <button onClick={activate} disabled={activating || !actEmail.trim()}
            className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-400 text-black py-3 rounded-xl font-bold text-sm transition-colors disabled:opacity-50">
            {activating ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            Activate {actPlan.charAt(0).toUpperCase() + actPlan.slice(1)} Plan — 30 Days
          </button>
          {actResult && (
            <p className={`text-sm font-semibold ${actResult.ok ? "text-green-400" : "text-red-400"}`}>{actResult.msg}</p>
          )}
        </div>
      </div>

      {/* ── Credit Management ── */}
      <div className="bg-zinc-950 border border-white/5 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-1">
          <TrendingUp className="w-4 h-4 text-zinc-500" />
          <p className="text-xs text-zinc-500 uppercase tracking-widest font-bold">Credit Management</p>
        </div>
        <p className="text-xs text-zinc-600 mb-4">
          Adjust generations used this month. Lower = more credits available. −N frees credits, +N consumes them.
        </p>
        <div className="space-y-3">
          <input
            value={creditEmail} onChange={e => setCreditEmail(e.target.value)}
            placeholder="user@example.com"
            className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30 transition-colors"
          />
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: "Free 5 credits", delta: -5, icon: PlusCircle, cls: "border-green-500/30 text-green-400 hover:bg-green-500/10" },
              { label: "Free 10 credits", delta: -10, icon: PlusCircle, cls: "border-green-500/30 text-green-400 hover:bg-green-500/10" },
              { label: "Use 5 credits", delta: 5, icon: MinusCircle, cls: "border-red-500/30 text-red-400 hover:bg-red-500/10" },
              { label: "Use 10 credits", delta: 10, icon: MinusCircle, cls: "border-red-500/30 text-red-400 hover:bg-red-500/10" },
            ].map(({ label, delta, icon: Icon, cls }) => (
              <button key={label} onClick={() => adjustCredits(delta)}
                disabled={crediting || !creditEmail.trim()}
                className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold border transition-colors disabled:opacity-50 ${cls}`}>
                {crediting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Icon className="w-3.5 h-3.5" />}
                {label}
              </button>
            ))}
          </div>
          {creditResult && (
            <p className={`text-sm font-semibold ${creditResult.ok ? "text-green-400" : "text-red-400"}`}>{creditResult.msg}</p>
          )}
        </div>
      </div>

    </div>
  );
}

// ─── Main page ──────────────────────────────────────────────────────────────────
export default function Admin() {
  const [, setLocation] = useLocation();
  const [password, setPassword]   = useState(() => sessionStorage.getItem(PASS_KEY) ?? "");
  const [authed, setAuthed]       = useState(false);
  const [authError, setAuthError] = useState("");
  const [loading, setLoading]     = useState(false);
  const [subs, setSubs]           = useState<Submission[]>([]);
  const [filter, setFilter]       = useState<"pending" | "all" | SubmissionStatus>("pending");
  const [tab, setTab]             = useState<"submissions" | "active" | "users">("submissions");

  const fetchSubs = useCallback(async (pass: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/payments", { headers: { Authorization: `Bearer ${pass}` } });
      if (res.status === 401) { setAuthError("Wrong password"); setAuthed(false); return; }
      const data = await res.json() as { submissions: Submission[] };
      setSubs(data.submissions ?? []);
      setAuthed(true);
      sessionStorage.setItem(PASS_KEY, pass);
    } catch {
      setAuthError("Failed to connect to server");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { if (password) fetchSubs(password); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const filtered = filter === "all" ? subs : subs.filter(s => s.status === filter);
  const counts = {
    pending:  subs.filter(s => s.status === "pending").length,
    all:      subs.length,
    approved: subs.filter(s => s.status === "approved").length,
    rejected: subs.filter(s => s.status === "rejected").length,
    active:   subs.filter(s => s.status === "approved" && s.expiresAt && new Date(s.expiresAt) > new Date()).length,
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-2xl mx-auto px-5 py-8">
        <header className="flex items-center gap-4 mb-8">
          <button onClick={() => setLocation("/")} className="w-10 h-10 rounded-xl bg-zinc-900 border border-white/10 flex items-center justify-center hover:bg-zinc-800 transition-colors shrink-0">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shrink-0"><Zap className="text-black w-4 h-4" /></div>
            <span className="font-extrabold text-lg">Admin Dashboard</span>
          </div>
          {authed && (
            <button onClick={() => fetchSubs(password)} className="ml-auto flex items-center gap-1.5 text-xs text-zinc-500 hover:text-white border border-white/10 px-3 py-1.5 rounded-lg transition-colors">
              <RefreshCw className="w-3.5 h-3.5" />Refresh
            </button>
          )}
        </header>

        {!authed ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-sm mx-auto">
            <div className="bg-zinc-950 border border-white/10 rounded-3xl p-8">
              <div className="flex items-center justify-center mb-6">
                <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center">
                  <Shield className="w-7 h-7 text-zinc-400" />
                </div>
              </div>
              <h2 className="text-2xl font-extrabold text-center mb-2">Admin Access</h2>
              <p className="text-zinc-500 text-sm text-center mb-6">Enter your admin password to manage payments.</p>
              <div className="space-y-3">
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && fetchSubs(password)}
                    placeholder="Admin password"
                    className="w-full bg-zinc-900 border border-white/10 focus:border-white/30 rounded-2xl pl-11 pr-4 py-4 text-white placeholder:text-zinc-600 focus:outline-none transition-colors font-medium" />
                </div>
                {authError && <p className="text-red-400 text-sm font-medium">{authError}</p>}
                <button onClick={() => fetchSubs(password)} disabled={loading || !password.trim()}
                  className="w-full bg-white text-black py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-zinc-100 transition-all disabled:opacity-50">
                  {loading ? <><Loader2 className="w-5 h-5 animate-spin" />Authenticating…</> : <><Shield className="w-5 h-5" />Access Dashboard</>}
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <div>
            <StatsBar subs={subs} />

            {/* Tab bar */}
            <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
              <button onClick={() => setTab("submissions")}
                className={`text-sm font-bold px-4 py-2 rounded-xl transition-colors whitespace-nowrap ${tab === "submissions" ? "bg-white text-black" : "text-zinc-500 hover:text-white border border-white/10"}`}>
                All Submissions
              </button>
              <button onClick={() => setTab("active")}
                className={`text-sm font-bold px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap ${tab === "active" ? "bg-white text-black" : "text-zinc-500 hover:text-white border border-white/10"}`}>
                <Users className="w-4 h-4" />Active ({counts.active})
              </button>
              <button onClick={() => setTab("users")}
                className={`text-sm font-bold px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap ${tab === "users" ? "bg-white text-black" : "text-zinc-500 hover:text-white border border-white/10"}`}>
                <UserCog className="w-4 h-4" />User Mgmt
              </button>
            </div>

            {tab === "users" ? (
              <UserManagement password={password} />
            ) : tab === "active" ? (
              <ActiveTab subs={subs} />
            ) : (
              <>
                {/* Filter chips */}
                <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
                  {([
                    { key: "pending",  label: `Pending (${counts.pending})`  },
                    { key: "all",      label: `All (${counts.all})`          },
                    { key: "approved", label: `Approved (${counts.approved})` },
                    { key: "rejected", label: `Rejected (${counts.rejected})` },
                  ] as const).map(({ key, label }) => (
                    <button key={key} onClick={() => setFilter(key)}
                      className={`text-xs font-bold px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${filter === key ? "bg-white text-black" : "text-zinc-500 hover:text-white border border-white/10"}`}>
                      {label}
                    </button>
                  ))}
                </div>

                {loading ? (
                  <div className="flex items-center justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-zinc-600" /></div>
                ) : filtered.length === 0 ? (
                  <div className="text-center py-16 text-zinc-600">
                    <CheckCircle2 className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">No {filter === "all" ? "" : filter} submissions</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filtered.map(sub => (
                      <SubmissionRow key={sub.id} sub={sub} password={password} onRefresh={() => fetchSubs(password)} />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
