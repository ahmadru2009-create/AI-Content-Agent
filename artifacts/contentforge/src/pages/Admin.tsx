import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import {
  Zap, ArrowLeft, Lock, Loader2, CheckCircle2, XCircle, Clock,
  RefreshCw, ChevronDown, ChevronUp, Shield,
  Rocket, Crown, Building2,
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
}

const PLAN_ICONS: Record<string, React.ElementType> = {
  starter: Rocket,
  pro:     Crown,
  agency:  Building2,
};

const PLAN_COLORS: Record<string, string> = {
  starter: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  pro:     "text-violet-400 bg-violet-500/10 border-violet-500/20",
  agency:  "text-amber-400 bg-amber-500/10 border-amber-500/20",
};

const STATUS_UI = {
  pending:  { cls: "text-amber-400 bg-amber-500/10 border-amber-500/20",  icon: Clock,         label: "Pending"  },
  approved: { cls: "text-green-400 bg-green-500/10 border-green-500/20",  icon: CheckCircle2,  label: "Approved" },
  rejected: { cls: "text-red-400 bg-red-500/10 border-red-500/20",        icon: XCircle,       label: "Rejected" },
};

const PASS_KEY = "cf_admin_pass";

function SubmissionRow({ sub, password, onRefresh }: { sub: Submission; password: string; onRefresh: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const [acting, setActing] = useState(false);
  const [rejectNote, setRejectNote] = useState("");
  const [showRejectInput, setShowRejectInput] = useState(false);

  const act = async (action: "approve" | "reject") => {
    setActing(true);
    try {
      await fetch(`/api/admin/payments/${sub.id}/${action}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${password}`,
        },
        body: action === "reject" ? JSON.stringify({ adminNote: rejectNote || null }) : undefined,
      });
      onRefresh();
    } catch {}
    setActing(false);
  };

  const PlanIcon = PLAN_ICONS[sub.plan] ?? Rocket;
  const planCls = PLAN_COLORS[sub.plan] ?? PLAN_COLORS["starter"];
  const statusUi = STATUS_UI[sub.status];
  const StatusIcon = statusUi.icon;

  return (
    <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="bg-zinc-950 border border-white/5 rounded-2xl overflow-hidden">
      <div className="flex items-center gap-3 p-4 cursor-pointer" onClick={() => setExpanded(e => !e)}>
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center border flex-shrink-0 ${planCls}`}>
          <PlanIcon className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-sm truncate">{sub.name}</span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${planCls}`}>{sub.plan}</span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 ${statusUi.cls}`}>
              <StatusIcon className="w-3 h-3" />{statusUi.label}
            </span>
          </div>
          <p className="text-zinc-500 text-xs truncate">{sub.email} · ₹{sub.amount.toLocaleString("en-IN")} · {new Date(sub.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-zinc-600 flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-zinc-600 flex-shrink-0" />}
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="border-t border-white/5 p-4 space-y-3">
              {/* Details */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                {(
                  [
                    ["WhatsApp", sub.whatsapp],
                    ["Transaction ID", sub.txnId],
                    ["Submission ID", sub.id.slice(0, 12) + "…"],
                    ...(sub.expiresAt ? [["Expires", new Date(sub.expiresAt).toLocaleDateString("en-IN")]] : []),
                    ...(sub.adminNote ? [["Note", sub.adminNote]] : []),
                  ] as [string, string][]
                ).map(([k, v]) => (
                  <div key={k as string}>
                    <p className="text-zinc-600 text-xs uppercase tracking-wide font-semibold">{k as string}</p>
                    <p className="text-zinc-200 font-mono text-xs break-all">{v as string}</p>
                  </div>
                ))}
              </div>

              {/* Actions */}
              {sub.status === "pending" && (
                <div className="pt-2 space-y-2">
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
                          <input value={rejectNote} onChange={e => setRejectNote(e.target.value)} placeholder="Reason (optional)"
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

              {sub.status === "approved" && (
                <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-xl px-3 py-2">
                  <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                  <p className="text-green-400 text-sm font-semibold">Active — expires {new Date(sub.expiresAt!).toLocaleDateString("en-IN")}</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function Admin() {
  const [, setLocation] = useLocation();
  const [password, setPassword] = useState(() => sessionStorage.getItem(PASS_KEY) ?? "");
  const [authed, setAuthed] = useState(false);
  const [authError, setAuthError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [filter, setFilter] = useState<"all" | SubmissionStatus>("all");

  const fetchSubmissions = useCallback(async (pass: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/payments", {
        headers: { Authorization: `Bearer ${pass}` },
      });
      if (res.status === 401) { setAuthError("Wrong password"); setAuthed(false); return; }
      const data = await res.json() as { submissions: Submission[] };
      setSubmissions(data.submissions ?? []);
      setAuthed(true);
      sessionStorage.setItem(PASS_KEY, pass);
    } catch {
      setAuthError("Failed to connect to server");
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-auth if password saved
  useEffect(() => {
    if (password) fetchSubmissions(password);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const filtered = filter === "all" ? submissions : submissions.filter(s => s.status === filter);
  const counts = {
    all: submissions.length,
    pending: submissions.filter(s => s.status === "pending").length,
    approved: submissions.filter(s => s.status === "approved").length,
    rejected: submissions.filter(s => s.status === "rejected").length,
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-2xl mx-auto px-5 py-8">
        <header className="flex items-center gap-4 mb-10">
          <button onClick={() => setLocation("/")} className="w-10 h-10 rounded-xl bg-zinc-900 border border-white/10 flex items-center justify-center hover:bg-zinc-800 transition-colors shrink-0">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shrink-0"><Zap className="text-black w-4 h-4" /></div>
            <span className="font-extrabold text-lg">Admin Dashboard</span>
          </div>
          {authed && (
            <button onClick={() => fetchSubmissions(password)} className="ml-auto flex items-center gap-1.5 text-xs text-zinc-500 hover:text-white border border-white/10 px-3 py-1.5 rounded-lg transition-colors">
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
              <p className="text-zinc-500 text-sm text-center mb-6">Enter your admin password to view and manage payments.</p>
              <div className="space-y-3">
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && fetchSubmissions(password)}
                    placeholder="Admin password"
                    className="w-full bg-zinc-900 border border-white/10 focus:border-white/30 rounded-2xl pl-11 pr-4 py-4 text-white placeholder:text-zinc-600 focus:outline-none transition-colors font-medium" />
                </div>
                {authError && <p className="text-red-400 text-sm font-medium">{authError}</p>}
                <button onClick={() => fetchSubmissions(password)} disabled={loading || !password.trim()}
                  className="w-full bg-white text-black py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-zinc-100 transition-all disabled:opacity-50">
                  {loading ? <><Loader2 className="w-5 h-5 animate-spin" />Authenticating…</> : <><Shield className="w-5 h-5" />Access Dashboard</>}
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <div>
            {/* Stats */}
            <div className="grid grid-cols-4 gap-3 mb-6">
              {(["all", "pending", "approved", "rejected"] as const).map((f) => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`rounded-2xl p-3 border text-center transition-all ${filter === f ? "bg-white/10 border-white/20" : "border-white/5 hover:border-white/10"}`}>
                  <p className="text-2xl font-black">{counts[f]}</p>
                  <p className="text-xs text-zinc-500 capitalize font-semibold">{f}</p>
                </button>
              ))}
            </div>

            {/* Filter tabs */}
            <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
              {(["all", "pending", "approved", "rejected"] as const).map((f) => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors capitalize ${filter === f ? "bg-white text-black" : "text-zinc-500 hover:text-white border border-white/10"}`}>
                  {f} ({counts[f]})
                </button>
              ))}
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="w-8 h-8 animate-spin text-zinc-600" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-16 text-zinc-600">
                <CheckCircle2 className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="font-medium">No {filter === "all" ? "" : filter} submissions yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map(sub => (
                  <SubmissionRow key={sub.id} sub={sub} password={password} onRefresh={() => fetchSubmissions(password)} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
