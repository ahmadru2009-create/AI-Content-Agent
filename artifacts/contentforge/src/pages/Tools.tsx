import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useUser } from "@clerk/react";
import {
  MessageSquare, Youtube, FileText, CalendarDays, Mic2, Hash, Repeat,
  ArrowLeft, Zap, Copy, Check, Loader2, Sparkles, ChevronDown, ChevronUp,
  RefreshCw, Download, Crown, Lock, Shield, Clock, Rocket, Building2,
  Camera, X, ChevronRight,
} from "lucide-react";
import { AuthNav } from "../components/AuthNav";
import {
  getSubscription, getDaysRemaining, canAccessTool,
  getUsage, incrementUsage, getRemainingGenerations, hasGenerationsLeft,
  getAccessToken,
  PLAN_LABELS, PLAN_COLORS, PLAN_LIMITS, PLAN_PRICES, PLAN_PDF,
  type Subscription, type PlanId,
} from "../lib/subscription";
import { useProfile, type BusinessProfile } from "../hooks/useProfile";
import { ProfileSetupBanner } from "../components/ProfileSetupBanner";

// ─── Types ───────────────────────────────────────────────────────────────────
type StreamItem = Record<string, string | string[] | number>;

// ─── Tools config ─────────────────────────────────────────────────────────────
const TOOLS = [
  { id: "captions",    label: "Social Captions",   icon: MessageSquare, color: "text-pink-400",   ring: "ring-pink-500/40",   bg: "bg-pink-500/10"   },
  { id: "youtube",     label: "YouTube Scripts",    icon: Youtube,       color: "text-red-400",    ring: "ring-red-500/40",    bg: "bg-red-500/10"    },
  { id: "seo-blog",    label: "SEO Blog Writer",    icon: FileText,      color: "text-green-400",  ring: "ring-green-500/40",  bg: "bg-green-500/10"  },
  { id: "calendar",    label: "Content Calendar",   icon: CalendarDays,  color: "text-blue-400",   ring: "ring-blue-500/40",   bg: "bg-blue-500/10"   },
  { id: "brand-voice", label: "Brand Voice",        icon: Mic2,          color: "text-violet-400", ring: "ring-violet-500/40", bg: "bg-violet-500/10" },
  { id: "hashtags",    label: "Hashtag Generator",  icon: Hash,          color: "text-amber-400",  ring: "ring-amber-500/40",  bg: "bg-amber-500/10"  },
  { id: "repurpose",     label: "Repurposing Engine", icon: Repeat,  color: "text-cyan-400",  ring: "ring-cyan-500/40",  bg: "bg-cyan-500/10"   },
  { id: "image-caption", label: "Image Captions",     icon: Camera,  color: "text-rose-400",  ring: "ring-rose-500/40",  bg: "bg-rose-500/10"   },
] as const;

type ToolId = typeof TOOLS[number]["id"];

// ─── Streaming hook ───────────────────────────────────────────────────────────
function useStream() {
  const [items, setItems] = useState<StreamItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);

  const reset = () => { setItems([]); setDone(false); setError(null); };

  const run = async (feature: string, inputs: Record<string, string>) => {
    abort.current?.abort();
    const ctrl = new AbortController();
    abort.current = ctrl;
    setItems([]); setDone(false); setError(null);
    setLoading(true);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const token = getAccessToken();
      if (token) headers["X-Access-Token"] = token;

      const res = await fetch("/api/openai/feature-generate", {
        method: "POST",
        headers,
        body: JSON.stringify({ feature, inputs }),
        signal: ctrl.signal,
      });
      if (!res.ok) {
        // Parse server error for plan enforcement messages
        try {
          const errBody = await res.json() as { error?: string; code?: string; used?: number; limit?: number; plan?: string };
          if (res.status === 429 && errBody.code === "LIMIT_EXCEEDED") {
            setError(`limit_exceeded:${errBody.plan ?? "starter"}:${errBody.used ?? 0}:${errBody.limit ?? 30}`);
          } else if (res.status === 402 && errBody.code === "SUBSCRIPTION_EXPIRED") {
            setError("subscription_expired");
          } else {
            setError(errBody.error ?? `Request failed (${res.status})`);
          }
        } catch {
          setError(`Request failed (${res.status})`);
        }
        setLoading(false);
        return;
      }
      const reader = res.body!.getReader();
      const dec = new TextDecoder();
      let buf = "";
      while (true) {
        const { done: sd, value } = await reader.read();
        if (sd) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const ln of lines) {
          if (!ln.startsWith("data: ")) continue;
          const json = ln.slice(6).trim();
          if (!json) continue;
          try {
            const p = JSON.parse(json);
            if (p.done) setDone(true);
            else if (p.error) setError(p.error as string);
            else if (p.item) setItems((prev) => [...prev, p.item as StreamItem]);
          } catch {}
        }
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return { items, loading, done, error, run, reset };
}

// ─── Shared components ────────────────────────────────────────────────────────
function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  return (
    <button onClick={copy} className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors flex-shrink-0">
      {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5 text-zinc-500" />}
    </button>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs text-zinc-500 uppercase tracking-widest font-semibold mb-1.5">{label}</label>
      {children}
    </div>
  );
}

const inputCls = "w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30 text-sm font-medium transition-colors";
const selectCls = inputCls + " appearance-none";

function GenerateBtn({ loading, disabled, label = "Generate" }: { loading: boolean; disabled: boolean; label?: string }) {
  return (
    <button disabled={loading || disabled}
      className="w-full bg-white text-black py-3.5 rounded-2xl font-bold text-base flex items-center justify-center gap-2 hover:bg-zinc-100 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:scale-100">
      {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Generating…</> : <><Sparkles className="w-4 h-4" />{label}</>}
    </button>
  );
}

function EmptyState({ tool }: { tool: typeof TOOLS[number] }) {
  const Icon = tool.icon;
  return (
    <div className="flex flex-col items-center justify-center py-20 text-zinc-700">
      <div className={`w-16 h-16 ${tool.bg} rounded-2xl flex items-center justify-center mb-4`}>
        <Icon className={`w-8 h-8 ${tool.color} opacity-50`} />
      </div>
      <p className="font-medium text-center">Fill in the form and click Generate</p>
    </div>
  );
}

function ErrorBanner({ msg }: { msg: string }) {
  return <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl px-5 py-3.5 text-sm font-medium mb-4">{msg}</div>;
}

// ─── Plan icons ───────────────────────────────────────────────────────────────
const PLAN_ICONS: Record<PlanId, React.ElementType> = {
  free:    Zap,
  starter: Rocket,
  pro:     Crown,
  agency:  Building2,
};

// Minimum plan required to access each tool
const TOOL_REQUIRED_PLAN: Record<string, PlanId> = {
  captions:        "free",
  hashtags:        "starter",
  calendar:        "starter",
  "image-caption": "starter",
  youtube:         "pro",
  "brand-voice":   "pro",
  repurpose:       "pro",
  "seo-blog":      "agency",
};

// ─── Subscription badge (header) ──────────────────────────────────────────────
function SubBadge({ plan, remaining, isUnlimited }: { plan: PlanId; remaining: number; isUnlimited: boolean }) {
  const cols = PLAN_COLORS[plan];
  const Icon = PLAN_ICONS[plan] ?? Rocket;
  return (
    <div className={`hidden sm:flex items-center gap-2 border px-3 py-1.5 rounded-full text-xs font-bold ${cols.bg} ${cols.border} ${cols.text}`}>
      <Icon className="w-3.5 h-3.5" />
      {PLAN_LABELS[plan]}
      {!isUnlimited && (
        <>
          <span className="text-zinc-600 font-normal">·</span>
          <span className="text-zinc-400 font-normal">{remaining} left</span>
        </>
      )}
      {isUnlimited && <span className="text-zinc-400 font-normal">· Unlimited</span>}
    </div>
  );
}

// ─── Upgrade popup (limit reached) ───────────────────────────────────────────
function UpgradePopup({
  plan, used, limit, onClose, onUpgrade,
}: {
  plan: PlanId; used: number; limit: number; onClose: () => void; onUpgrade: () => void;
}) {
  const cols = PLAN_COLORS[plan];
  const pct = limit > 0 ? Math.min(100, (used / limit) * 100) : 100;
  const isPaidPlan = plan !== "free";

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[300] flex items-center justify-center bg-black/85 backdrop-blur-sm px-4"
      onClick={onClose}>
      <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }} transition={{ type: "spring", stiffness: 280, damping: 24 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-zinc-950 border border-white/10 rounded-3xl p-8 max-w-sm w-full">

        {/* Icon */}
        <div className="flex items-center justify-center mb-6">
          <div className="w-16 h-16 bg-violet-500/10 border border-violet-500/20 rounded-2xl flex items-center justify-center">
            <Crown className="w-8 h-8 text-violet-400" />
          </div>
        </div>

        <h2 className="text-2xl font-extrabold text-center mb-2">
          {isPaidPlan ? "Monthly Limit Reached" : "Free Limit Reached"}
        </h2>
        <p className="text-zinc-400 text-sm text-center mb-6 leading-relaxed">
          {isPaidPlan
            ? `You've used all ${limit} generations on your ${PLAN_LABELS[plan]} plan this month.`
            : "You've used your 1 free generation. Upgrade to keep creating content."}
        </p>

        {/* Usage bar */}
        <div className="bg-zinc-900 border border-white/5 rounded-2xl p-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wide">
              {isPaidPlan ? "This Month" : "Lifetime"} Usage
            </span>
            <span className={`text-xs font-bold ${cols.text}`}>{used} / {limit === Infinity ? "∞" : limit}</span>
          </div>
          <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-red-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>

        {/* Upgrade options */}
        <div className="space-y-2 mb-4">
          {(["starter", "pro", "agency"] as const)
            .filter(p => {
              const limits: Record<string, number> = { starter: 30, pro: 200, agency: Infinity };
              return plan === "free" || (limits[p] ?? 0) > (PLAN_LIMITS[plan] ?? 0);
            })
            .slice(0, 2)
            .map((p) => {
              const PIcon = PLAN_ICONS[p] ?? Crown;
              const pcols = PLAN_COLORS[p];
              return (
                <button key={p} onClick={onUpgrade}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-all hover:scale-[1.01] ${pcols.bg} ${pcols.border}`}>
                  <div className="flex items-center gap-2">
                    <PIcon className={`w-4 h-4 ${pcols.text}`} />
                    <span className={`font-bold text-sm ${pcols.text}`}>{PLAN_LABELS[p]}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-white font-bold text-sm">{PLAN_PRICES[p]}/mo</div>
                    <div className="text-zinc-500 text-xs">{p === "agency" ? "Unlimited" : `${PLAN_LIMITS[p]} gen/mo`}</div>
                  </div>
                </button>
              );
            })
          }
        </div>

        <button onClick={onUpgrade}
          className="w-full bg-white text-black py-4 rounded-2xl font-bold text-base hover:bg-zinc-100 transition-all active:scale-[0.98]">
          View All Plans →
        </button>
        <button onClick={onClose} className="w-full text-zinc-600 text-sm py-2 hover:text-zinc-400 transition-colors mt-1">
          Dismiss
        </button>
      </motion.div>
    </motion.div>
  );
}

// ─── Locked tool paywall ──────────────────────────────────────────────────────
function LockedPaywall({ toolId, sub, onUpgrade }: { toolId: string; sub: Subscription | null; onUpgrade: () => void }) {
  const required = TOOL_REQUIRED_PLAN[toolId] ?? "starter";
  const reqCols = PLAN_COLORS[required];
  const ReqIcon = PLAN_ICONS[required];
  const tool = TOOLS.find(t => t.id === toolId);

  return (
    <motion.div key={toolId + "-locked"} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.2 }}
      className="flex flex-col items-center justify-center py-16 px-6 text-center">
      {/* Tool icon — blurred */}
      <div className={`relative w-20 h-20 ${tool?.bg ?? "bg-white/5"} rounded-3xl flex items-center justify-center mb-6`}>
        {tool && (() => { const Icon = tool.icon; return <Icon className={`w-10 h-10 ${tool.color} opacity-30`} />; })()}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-10 h-10 bg-black/80 rounded-full flex items-center justify-center">
            <Lock className="w-5 h-5 text-zinc-400" />
          </div>
        </div>
      </div>

      <div className={`inline-flex items-center gap-1.5 border px-3 py-1 rounded-full text-xs font-bold mb-4 ${reqCols.bg} ${reqCols.border} ${reqCols.text}`}>
        <ReqIcon className="w-3.5 h-3.5" />
        Requires {PLAN_LABELS[required]} Plan
      </div>

      <h3 className="text-2xl font-extrabold mb-2">{tool?.label ?? toolId} is Locked</h3>
      <p className="text-zinc-500 text-sm max-w-xs mb-8 leading-relaxed">
        {sub
          ? `Your ${PLAN_LABELS[sub.plan as PlanId]} plan doesn't include this tool. Upgrade to unlock it.`
          : "Subscribe to a plan to unlock this tool and start creating content."}
      </p>

      <div className="flex flex-col gap-3 w-full max-w-xs">
        <button onClick={onUpgrade}
          className={`flex items-center justify-center gap-2 w-full py-4 rounded-2xl font-bold text-base border transition-all hover:scale-[1.02] active:scale-[0.98] ${reqCols.bg} ${reqCols.border} ${reqCols.text}`}>
          <ReqIcon className="w-5 h-5" />
          Upgrade to {PLAN_LABELS[required]}
        </button>
        <p className="text-zinc-700 text-xs">You'll be redirected to our pricing page</p>
      </div>
    </motion.div>
  );
}

// ─── CAPTIONS ─────────────────────────────────────────────────────────────────
function CaptionsForm({ onRun, loading }: { onRun: (i: Record<string, string>) => void; loading: boolean }) {
  const [niche, setNiche] = useState("");
  const [platform, setPlatform] = useState("Instagram");
  const [tone, setTone] = useState("engaging and authentic");
  const [count, setCount] = useState("10");
  return (
    <div className="space-y-4">
      <Field label="Business Niche *"><input value={niche} onChange={e => setNiche(e.target.value)} placeholder="e.g. Fitness Coaching, SaaS, Real Estate" className={inputCls} /></Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Platform"><select value={platform} onChange={e => setPlatform(e.target.value)} className={selectCls}>{["Instagram","TikTok","LinkedIn","Twitter / X","Facebook","YouTube"].map(p => <option key={p}>{p}</option>)}</select></Field>
        <Field label="Count"><select value={count} onChange={e => setCount(e.target.value)} className={selectCls}>{["5","10","15","20"].map(c => <option key={c}>{c}</option>)}</select></Field>
      </div>
      <Field label="Tone"><select value={tone} onChange={e => setTone(e.target.value)} className={selectCls}>{["engaging and authentic","bold and punchy","professional","fun and casual","inspirational","educational","humorous"].map(t => <option key={t}>{t}</option>)}</select></Field>
      <GenerateBtn loading={loading} disabled={!niche.trim()} label="Generate Captions" />
      <button onClick={() => onRun({ niche, platform, tone, count })} className="hidden" id="captions-trigger" />
      {/* actual trigger is the GenerateBtn onClick below */}
      <style>{`#captions-trigger{display:none}`}</style>
    </div>
  );
}
// Fix: wire GenerateBtn onClick directly
function CaptionsFormFixed({ onRun, loading, profile }: { onRun: (i: Record<string, string>) => void; loading: boolean; profile?: BusinessProfile | null }) {
  const [niche, setNiche] = useState(profile?.industry ?? "");
  const [platform, setPlatform] = useState(profile?.preferredPlatform ?? "Instagram");
  const [tone, setTone] = useState("engaging and authentic");
  const [count, setCount] = useState("10");
  const [contentStyle, setContentStyle] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [productName, setProductName] = useState("");
  const [productColor, setProductColor] = useState("");
  const [features, setFeatures] = useState("");
  const [benefits, setBenefits] = useState("");
  const [price, setPrice] = useState("");
  const [campaignGoal, setCampaignGoal] = useState("");
  const [specialOffers, setSpecialOffers] = useState("");

  const submit = () => {
    if (!niche.trim() && !productName.trim()) return;
    const inputs: Record<string, string> = { niche, platform, tone, count };
    if (contentStyle)  inputs.contentStyle  = contentStyle;
    if (productName)   inputs.productName   = productName;
    if (productColor)  inputs.productColor  = productColor;
    if (features)      inputs.features      = features;
    if (benefits)      inputs.benefits      = benefits;
    if (price)         inputs.price         = price;
    if (campaignGoal)  inputs.campaignGoal  = campaignGoal;
    if (specialOffers) inputs.specialOffers = specialOffers;
    onRun(inputs);
  };

  return (
    <div className="space-y-4">
      <Field label="Business Niche *">
        <input value={niche} onChange={e => setNiche(e.target.value)} onKeyDown={e => e.key === "Enter" && submit()}
          placeholder={profile?.industry ? `${profile.industry} (from profile)` : "e.g. Fashion, SaaS, Fitness Coaching"}
          className={inputCls} />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Platform"><select value={platform} onChange={e => setPlatform(e.target.value)} className={selectCls}>{["Instagram","TikTok","LinkedIn","Twitter / X","Facebook","YouTube"].map(p => <option key={p}>{p}</option>)}</select></Field>
        <Field label="Count"><select value={count} onChange={e => setCount(e.target.value)} className={selectCls}>{["5","10","15","20"].map(c => <option key={c}>{c}</option>)}</select></Field>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Tone"><select value={tone} onChange={e => setTone(e.target.value)} className={selectCls}>{["engaging and authentic","bold and punchy","professional","fun and casual","inspirational","educational","humorous","luxury & elegant"].map(t => <option key={t}>{t}</option>)}</select></Field>
        <Field label="Content Style">
          <select value={contentStyle} onChange={e => setContentStyle(e.target.value)} className={selectCls}>
            <option value="">Auto (match tone)</option>
            {["Professional","Luxury","Casual","Humorous","Viral","Educational","Storytelling","Sales Focused"].map(s => <option key={s}>{s}</option>)}
          </select>
        </Field>
      </div>

      <button type="button" onClick={() => setShowAdvanced(v => !v)}
        className="flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-200 transition-colors py-0.5">
        <ChevronRight className={`w-3.5 h-3.5 transition-transform ${showAdvanced ? "rotate-90 text-violet-400" : ""}`} />
        {showAdvanced ? "Hide" : "Add"} Product Details —{" "}
        <span className="text-violet-400">better AI personalization</span>
      </button>

      <AnimatePresence>
        {showAdvanced && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="space-y-3 border-t border-white/5 pt-4">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Product Name"><input value={productName} onChange={e => setProductName(e.target.value)} placeholder="e.g. Silk Saree" className={inputCls} /></Field>
                <Field label="Color / Finish"><input value={productColor} onChange={e => setProductColor(e.target.value)} placeholder="e.g. Emerald Green" className={inputCls} /></Field>
              </div>
              <Field label="Key Features"><input value={features} onChange={e => setFeatures(e.target.value)} placeholder="e.g. Handwoven, Pure Zari, Dry-clean safe" className={inputCls} /></Field>
              <Field label="Customer Benefits"><input value={benefits} onChange={e => setBenefits(e.target.value)} placeholder="e.g. Looks stunning in photos, easy to drape" className={inputCls} /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Price"><input value={price} onChange={e => setPrice(e.target.value)} placeholder="e.g. ₹2,499" className={inputCls} /></Field>
                <Field label="Special Offer"><input value={specialOffers} onChange={e => setSpecialOffers(e.target.value)} placeholder="e.g. 20% off today" className={inputCls} /></Field>
              </div>
              <Field label="Campaign Goal">
                <select value={campaignGoal} onChange={e => setCampaignGoal(e.target.value)} className={selectCls}>
                  <option value="">General awareness</option>
                  {["Drive sales now","Product launch","Festival promotion","Build brand trust","Get user comments","Showcase testimonials"].map(g => <option key={g}>{g}</option>)}
                </select>
              </Field>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button onClick={submit} disabled={loading || (!niche.trim() && !productName.trim())}
        className="w-full bg-white text-black py-3.5 rounded-2xl font-bold text-base flex items-center justify-center gap-2 hover:bg-zinc-100 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed">
        {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Generating…</> : <><Sparkles className="w-4 h-4" />Generate Captions</>}
      </button>
    </div>
  );
}

function CaptionsOutput({ items }: { items: StreamItem[] }) {
  return (
    <div className="space-y-4">
      {items.map((item, i) => (
        <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
          className="bg-zinc-900/60 border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-colors">
          <div className="flex items-start justify-between gap-3 mb-3">
            <span className="text-xs font-bold text-pink-400 bg-pink-500/10 px-2.5 py-1 rounded-full">#{i + 1}</span>
            <CopyBtn text={`${item.hook}\n\n${item.caption}\n\n${Array.isArray(item.hashtags) ? item.hashtags.join(" ") : item.hashtags}`} />
          </div>
          <p className="font-bold text-base italic mb-2">"{item.hook}"</p>
          <p className="text-zinc-400 text-sm mb-3">{item.caption as string}</p>
          <div className="flex flex-wrap gap-1.5">
            {(Array.isArray(item.hashtags) ? item.hashtags : [item.hashtags]).map((tag, j) => (
              <span key={j} className="text-xs text-zinc-500 bg-white/5 px-2 py-0.5 rounded-full">{tag as string}</span>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  );
}

// ─── YOUTUBE ──────────────────────────────────────────────────────────────────
function YoutubeForm({ onRun, loading }: { onRun: (i: Record<string, string>) => void; loading: boolean }) {
  const [topic, setTopic] = useState("");
  const [style, setStyle] = useState("educational");
  const [duration, setDuration] = useState("10");
  const submit = () => { if (topic.trim()) onRun({ topic, style, duration }); };
  return (
    <div className="space-y-4">
      <Field label="Video Topic *"><input value={topic} onChange={e => setTopic(e.target.value)} onKeyDown={e => e.key === "Enter" && submit()} placeholder="e.g. 5 Morning Habits That Changed My Life" className={inputCls} /></Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Style"><select value={style} onChange={e => setStyle(e.target.value)} className={selectCls}>{["educational","entertaining","storytelling","motivational","tutorial","documentary"].map(s => <option key={s}>{s}</option>)}</select></Field>
        <Field label="Duration (min)"><select value={duration} onChange={e => setDuration(e.target.value)} className={selectCls}>{["5","8","10","15","20"].map(d => <option key={d}>{d}</option>)}</select></Field>
      </div>
      <button onClick={submit} disabled={loading || !topic.trim()} className="w-full bg-white text-black py-3.5 rounded-2xl font-bold text-base flex items-center justify-center gap-2 hover:bg-zinc-100 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed">
        {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Generating…</> : <><Sparkles className="w-4 h-4" />Generate Script</>}
      </button>
    </div>
  );
}

function YoutubeOutput({ items }: { items: StreamItem[] }) {
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
          className="bg-zinc-900/60 border border-white/5 rounded-2xl overflow-hidden hover:border-white/10 transition-colors">
          <div className="flex items-center justify-between p-4 cursor-pointer" onClick={() => setExpanded(e => ({ ...e, [i]: !e[i] }))}>
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-red-400 bg-red-500/10 px-2.5 py-1 rounded-full">{item.timerange as string}</span>
              <span className="font-bold text-sm">{item.section as string}</span>
            </div>
            <div className="flex items-center gap-2">
              <CopyBtn text={`${item.section}\n\n${item.content}`} />
              {expanded[i] ? <ChevronUp className="w-4 h-4 text-zinc-500" /> : <ChevronDown className="w-4 h-4 text-zinc-500" />}
            </div>
          </div>
          <AnimatePresence>
            {expanded[i] && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
                <div className="px-4 pb-4 border-t border-white/5 pt-3">
                  <p className="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap">{item.content as string}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      ))}
    </div>
  );
}

// ─── SEO BLOG ─────────────────────────────────────────────────────────────────
function SeoBlogForm({ onRun, loading }: { onRun: (i: Record<string, string>) => void; loading: boolean }) {
  const [keyword, setKeyword] = useState("");
  const [audience, setAudience] = useState("");
  const [length, setLength] = useState("medium");
  const submit = () => { if (keyword.trim()) onRun({ keyword, audience, length }); };
  return (
    <div className="space-y-4">
      <Field label="Primary Keyword *"><input value={keyword} onChange={e => setKeyword(e.target.value)} onKeyDown={e => e.key === "Enter" && submit()} placeholder="e.g. how to lose weight fast" className={inputCls} /></Field>
      <Field label="Target Audience"><input value={audience} onChange={e => setAudience(e.target.value)} placeholder="e.g. busy working parents, beginner entrepreneurs" className={inputCls} /></Field>
      <Field label="Article Length"><select value={length} onChange={e => setLength(e.target.value)} className={selectCls}><option value="short">Short (700-900 words)</option><option value="medium">Medium (1200-1500 words)</option><option value="long">Long (2000-2500 words)</option></select></Field>
      <button onClick={submit} disabled={loading || !keyword.trim()} className="w-full bg-white text-black py-3.5 rounded-2xl font-bold text-base flex items-center justify-center gap-2 hover:bg-zinc-100 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed">
        {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Generating…</> : <><Sparkles className="w-4 h-4" />Generate Blog Post</>}
      </button>
    </div>
  );
}

function SeoBlogOutput({ items }: { items: StreamItem[] }) {
  const fullText = items.map(item => `## ${item.section}\n\n${item.content}`).join("\n\n---\n\n");
  return (
    <div className="space-y-4">
      {items.length > 1 && (
        <div className="flex justify-end"><CopyBtn text={fullText} /></div>
      )}
      {items.map((item, i) => {
        const isTitle = (item.section as string).toLowerCase().includes("title");
        const isMeta = (item.section as string).toLowerCase().includes("meta");
        return (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className={`border rounded-2xl p-5 ${isTitle ? "bg-green-500/5 border-green-500/20" : isMeta ? "bg-blue-500/5 border-blue-500/20" : "bg-zinc-900/60 border-white/5"}`}>
            <div className="flex items-center justify-between mb-3">
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${isTitle ? "text-green-400 bg-green-500/10" : isMeta ? "text-blue-400 bg-blue-500/10" : "text-zinc-400 bg-white/5"}`}>{item.section as string}</span>
              <CopyBtn text={item.content as string} />
            </div>
            <p className={`text-sm leading-relaxed whitespace-pre-wrap ${isTitle ? "font-bold text-lg text-white" : isMeta ? "text-zinc-300 italic" : "text-zinc-300"}`}>{item.content as string}</p>
          </motion.div>
        );
      })}
    </div>
  );
}

// ─── CONTENT CALENDAR ─────────────────────────────────────────────────────────
function CalendarForm({ onRun, loading }: { onRun: (i: Record<string, string>) => void; loading: boolean }) {
  const [niche, setNiche] = useState("");
  const [platform, setPlatform] = useState("Instagram");
  const [month, setMonth] = useState("next month");
  const submit = () => { if (niche.trim()) onRun({ niche, platform, month }); };
  return (
    <div className="space-y-4">
      <Field label="Business Niche *"><input value={niche} onChange={e => setNiche(e.target.value)} onKeyDown={e => e.key === "Enter" && submit()} placeholder="e.g. Personal Finance, Food Blog, E-commerce" className={inputCls} /></Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Platform"><select value={platform} onChange={e => setPlatform(e.target.value)} className={selectCls}>{["Instagram","TikTok","LinkedIn","YouTube","Twitter / X","Facebook"].map(p => <option key={p}>{p}</option>)}</select></Field>
        <Field label="Month"><input value={month} onChange={e => setMonth(e.target.value)} placeholder="e.g. January 2025" className={inputCls} /></Field>
      </div>
      <button onClick={submit} disabled={loading || !niche.trim()} className="w-full bg-white text-black py-3.5 rounded-2xl font-bold text-base flex items-center justify-center gap-2 hover:bg-zinc-100 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed">
        {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Generating…</> : <><Sparkles className="w-4 h-4" />Generate Calendar</>}
      </button>
    </div>
  );
}

const TYPE_COLORS: Record<string, string> = {
  Hook: "bg-yellow-500/10 text-yellow-400",
  Tutorial: "bg-green-500/10 text-green-400",
  Story: "bg-blue-500/10 text-blue-400",
  CTA: "bg-red-500/10 text-red-400",
  Testimonial: "bg-pink-500/10 text-pink-400",
  Educational: "bg-purple-500/10 text-purple-400",
  "Behind-the-Scenes": "bg-orange-500/10 text-orange-400",
  "Q&A": "bg-cyan-500/10 text-cyan-400",
  Promotional: "bg-indigo-500/10 text-indigo-400",
  Trending: "bg-rose-500/10 text-rose-400",
};

function CalendarOutput({ items }: { items: StreamItem[] }) {
  return (
    <div className="space-y-2">
      {items.map((item, i) => {
        const typeKey = item.type as string;
        const colorCls = TYPE_COLORS[typeKey] ?? "bg-zinc-500/10 text-zinc-400";
        return (
          <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.02 }}
            className="bg-zinc-900/60 border border-white/5 rounded-xl p-4 flex items-start gap-4 hover:border-white/10 transition-colors">
            <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center flex-shrink-0 font-black text-sm text-zinc-400">
              {String(item.day).padStart(2, "0")}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-xs text-zinc-600 font-medium">{item.dayOfWeek as string}</span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${colorCls}`}>{item.type as string}</span>
                <span className="text-xs text-zinc-600">{item.bestTime as string}</span>
              </div>
              <p className="text-sm font-semibold text-white mb-0.5">{item.idea as string}</p>
              <p className="text-xs text-zinc-500 truncate">{item.caption as string}</p>
            </div>
            <CopyBtn text={`Day ${item.day} — ${item.type}\n${item.idea}\n${item.caption}`} />
          </motion.div>
        );
      })}
    </div>
  );
}

// ─── BRAND VOICE ─────────────────────────────────────────────────────────────
const BRAND_VOICE_KEY = "cf_brand_voice";

function BrandVoiceForm({ onRun, loading }: { onRun: (i: Record<string, string>) => void; loading: boolean }) {
  const [brand, setBrand] = useState("");
  const [industry, setIndustry] = useState("");
  const [values, setValues] = useState("");
  const [audience, setAudience] = useState("");
  const submit = () => { if (brand.trim() && industry.trim()) onRun({ brand, industry, values, audience }); };
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Brand Name *"><input value={brand} onChange={e => setBrand(e.target.value)} placeholder="e.g. FitLife Pro" className={inputCls} /></Field>
        <Field label="Industry *"><input value={industry} onChange={e => setIndustry(e.target.value)} placeholder="e.g. Health & Wellness" className={inputCls} /></Field>
      </div>
      <Field label="Core Values"><input value={values} onChange={e => setValues(e.target.value)} placeholder="e.g. authenticity, empowerment, simplicity" className={inputCls} /></Field>
      <Field label="Target Audience"><input value={audience} onChange={e => setAudience(e.target.value)} placeholder="e.g. women 25-40 interested in fitness" className={inputCls} /></Field>
      <button onClick={submit} disabled={loading || !brand.trim() || !industry.trim()} className="w-full bg-white text-black py-3.5 rounded-2xl font-bold text-base flex items-center justify-center gap-2 hover:bg-zinc-100 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed">
        {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Building brand voice…</> : <><Sparkles className="w-4 h-4" />Generate Brand Voice Guide</>}
      </button>
    </div>
  );
}

function BrandVoiceOutput({ items, onSave }: { items: StreamItem[]; onSave: () => void }) {
  const isExample = (s: string) => s.toLowerCase().includes("example") || s.toLowerCase().includes("subject");
  return (
    <div className="space-y-4">
      {items.length > 0 && (
        <button onClick={onSave} className="flex items-center gap-2 text-xs font-bold text-violet-400 bg-violet-500/10 border border-violet-500/20 px-3 py-1.5 rounded-full hover:bg-violet-500/20 transition-colors">
          <Download className="w-3 h-3" />Save to Profile
        </button>
      )}
      {items.map((item, i) => (
        <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
          className={`border rounded-2xl p-5 ${isExample(item.section as string) ? "bg-violet-500/5 border-violet-500/20" : "bg-zinc-900/60 border-white/5"}`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-violet-400 bg-violet-500/10 px-2.5 py-1 rounded-full">{item.section as string}</span>
            <CopyBtn text={item.content as string} />
          </div>
          <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">{item.content as string}</p>
        </motion.div>
      ))}
    </div>
  );
}

// ─── HASHTAGS ─────────────────────────────────────────────────────────────────
function HashtagsForm({ onRun, loading }: { onRun: (i: Record<string, string>) => void; loading: boolean }) {
  const [niche, setNiche] = useState("");
  const [platform, setPlatform] = useState("Instagram");
  const [count, setCount] = useState("50");
  const submit = () => { if (niche.trim()) onRun({ niche, platform, count }); };
  return (
    <div className="space-y-4">
      <Field label="Niche / Topic *"><input value={niche} onChange={e => setNiche(e.target.value)} onKeyDown={e => e.key === "Enter" && submit()} placeholder="e.g. Vegan Cooking, Crypto Trading, Travel" className={inputCls} /></Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Platform"><select value={platform} onChange={e => setPlatform(e.target.value)} className={selectCls}>{["Instagram","TikTok","LinkedIn","Twitter / X","YouTube"].map(p => <option key={p}>{p}</option>)}</select></Field>
        <Field label="Total Count"><select value={count} onChange={e => setCount(e.target.value)} className={selectCls}>{["30","50","80","100"].map(c => <option key={c}>{c}</option>)}</select></Field>
      </div>
      <button onClick={submit} disabled={loading || !niche.trim()} className="w-full bg-white text-black py-3.5 rounded-2xl font-bold text-base flex items-center justify-center gap-2 hover:bg-zinc-100 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed">
        {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Researching…</> : <><Sparkles className="w-4 h-4" />Generate Hashtags</>}
      </button>
    </div>
  );
}

const CAT_COLORS: Record<string, string> = {
  "Mega": "bg-red-500/10 text-red-400 border-red-500/20",
  "Large": "bg-orange-500/10 text-orange-400 border-orange-500/20",
  "Medium": "bg-amber-500/10 text-amber-400 border-amber-500/20",
  "Small": "bg-green-500/10 text-green-400 border-green-500/20",
  "Micro": "bg-blue-500/10 text-blue-400 border-blue-500/20",
  "Community": "bg-violet-500/10 text-violet-400 border-violet-500/20",
};

function HashtagsOutput({ items }: { items: StreamItem[] }) {
  return (
    <div className="space-y-5">
      {items.map((item, i) => {
        const cat = (item.category as string) ?? "";
        const key = Object.keys(CAT_COLORS).find(k => cat.startsWith(k)) ?? "Community";
        const cls = CAT_COLORS[key];
        const tags = Array.isArray(item.hashtags) ? item.hashtags as string[] : [];
        const allTags = tags.join(" ");
        return (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="bg-zinc-900/60 border border-white/5 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-1">
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${cls}`}>{cat}</span>
              <CopyBtn text={allTags} />
            </div>
            <p className="text-xs text-zinc-600 mb-3">{item.description as string}</p>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag, j) => (
                <button key={j} onClick={() => navigator.clipboard.writeText(tag)}
                  className="text-xs bg-white/5 hover:bg-white/10 border border-white/10 px-2.5 py-1 rounded-full text-zinc-300 font-medium transition-colors">
                  {tag}
                </button>
              ))}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

// ─── REPURPOSE ────────────────────────────────────────────────────────────────
const PLATFORM_COLORS: Record<string, string> = {
  Instagram: "text-pink-400 bg-pink-500/10 border-pink-500/20",
  LinkedIn: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  TikTok: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
  "X (Twitter)": "text-zinc-300 bg-white/5 border-white/10",
};

function RepurposeForm({ onRun, loading }: { onRun: (i: Record<string, string>) => void; loading: boolean }) {
  const [content, setContent] = useState("");
  const [contentType, setContentType] = useState("blog post");
  const [platforms, setPlatforms] = useState(["Instagram", "LinkedIn", "TikTok", "X (Twitter)"]);
  const toggle = (p: string) => setPlatforms(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]);
  const submit = () => { if (content.trim() && platforms.length) onRun({ content, contentType, platforms: platforms.join(",") }); };
  return (
    <div className="space-y-4">
      <Field label="Content Type"><select value={contentType} onChange={e => setContentType(e.target.value)} className={selectCls}>{["blog post","video transcript","podcast notes","tweet / post","email newsletter"].map(t => <option key={t}>{t}</option>)}</select></Field>
      <Field label="Paste Your Content *">
        <textarea value={content} onChange={e => setContent(e.target.value)} rows={6} placeholder="Paste your blog post, video transcript, or any content here…" className={inputCls + " resize-none"} />
      </Field>
      <Field label="Target Platforms">
        <div className="flex flex-wrap gap-2 mt-1">
          {["Instagram", "LinkedIn", "TikTok", "X (Twitter)"].map(p => (
            <button key={p} onClick={() => toggle(p)} type="button"
              className={`text-xs font-bold px-3 py-1.5 rounded-full border transition-all ${platforms.includes(p) ? "bg-white text-black border-white" : "bg-transparent text-zinc-400 border-white/20 hover:border-white/40"}`}>
              {p}
            </button>
          ))}
        </div>
      </Field>
      <button onClick={submit} disabled={loading || !content.trim() || platforms.length === 0} className="w-full bg-white text-black py-3.5 rounded-2xl font-bold text-base flex items-center justify-center gap-2 hover:bg-zinc-100 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed">
        {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Repurposing…</> : <><Repeat className="w-4 h-4" />Repurpose Content</>}
      </button>
    </div>
  );
}

function RepurposeOutput({ items }: { items: StreamItem[] }) {
  return (
    <div className="space-y-4">
      {items.map((item, i) => {
        const p = item.platform as string;
        const key = Object.keys(PLATFORM_COLORS).find(k => p.includes(k)) ?? "Instagram";
        const cls = PLATFORM_COLORS[key];
        return (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="bg-zinc-900/60 border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-colors">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${cls}`}>{p}</span>
                <span className="text-xs text-zinc-600">{item.format as string}</span>
              </div>
              <CopyBtn text={item.content as string} />
            </div>
            <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">{item.content as string}</p>
            {item.tips && <p className="text-xs text-zinc-600 mt-3 pt-3 border-t border-white/5">💡 {item.tips as string}</p>}
          </motion.div>
        );
      })}
    </div>
  );
}

// ─── Image Caption Tool ───────────────────────────────────────────────────────
const IMG_CAP_TYPE_COLS: Record<string, string> = {
  "Main Caption":   "text-pink-400 bg-pink-500/10 border-pink-500/20",
  "Curiosity Hook": "text-amber-400 bg-amber-500/10 border-amber-500/20",
  "Story-Driven":   "text-blue-400 bg-blue-500/10 border-blue-500/20",
  "Sales CTA":      "text-green-400 bg-green-500/10 border-green-500/20",
};

function ImageCaptionForm({ onRun, loading }: { onRun: (i: Record<string, string>) => void; loading: boolean }) {
  const [imageData, setImageData] = useState<string>("");
  const [preview, setPreview] = useState<string>("");
  const [platform, setPlatform] = useState("Instagram");
  const [tone, setTone] = useState("engaging and authentic");
  const [productHint, setProductHint] = useState("");

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) { alert("Image must be under 8 MB"); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const data = ev.target?.result as string;
      setImageData(data);
      setPreview(data);
    };
    reader.readAsDataURL(file);
  };

  const submit = () => { if (imageData) onRun({ imageData, platform, tone, productHint }); };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs text-zinc-500 uppercase tracking-widest font-semibold mb-1.5">
          Upload Product / Post Image *
        </label>
        {preview ? (
          <div className="relative rounded-xl overflow-hidden border border-white/10">
            <img src={preview} alt="Preview" className="w-full h-44 object-cover" />
            <button onClick={() => { setImageData(""); setPreview(""); }}
              className="absolute top-2 right-2 w-7 h-7 bg-black/80 rounded-lg flex items-center justify-center hover:bg-black transition-colors">
              <X className="w-3.5 h-3.5" />
            </button>
            <span className="absolute bottom-2 left-2 bg-black/70 text-xs text-green-400 font-semibold px-2.5 py-1 rounded-full">
              Image ready ✓
            </span>
          </div>
        ) : (
          <label className="block w-full border-2 border-dashed border-white/10 rounded-xl p-7 text-center cursor-pointer hover:border-white/20 hover:bg-white/[0.02] transition-all">
            <Camera className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
            <p className="text-sm text-zinc-400 font-semibold mb-1">Click to upload your image</p>
            <p className="text-xs text-zinc-600">JPG, PNG, WebP · max 8 MB</p>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleFile} className="hidden" />
          </label>
        )}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Platform"><select value={platform} onChange={e => setPlatform(e.target.value)} className={selectCls}>{["Instagram","TikTok","LinkedIn","Twitter / X","Facebook","YouTube"].map(p => <option key={p}>{p}</option>)}</select></Field>
        <Field label="Tone"><select value={tone} onChange={e => setTone(e.target.value)} className={selectCls}>{["engaging and authentic","professional","fun and casual","inspirational","humorous","luxury & elegant","bold and punchy"].map(t => <option key={t}>{t}</option>)}</select></Field>
      </div>
      <Field label="Product Hint (optional)">
        <input value={productHint} onChange={e => setProductHint(e.target.value)} placeholder="e.g. Red silk kurta for weddings, ₹2,499" className={inputCls} />
      </Field>
      <button onClick={submit} disabled={loading || !imageData}
        className="w-full bg-white text-black py-3.5 rounded-2xl font-bold text-base flex items-center justify-center gap-2 hover:bg-zinc-100 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed">
        {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Analyzing image…</> : <><Camera className="w-4 h-4" />Generate Captions from Image</>}
      </button>
    </div>
  );
}

function ImageCaptionOutput({ items }: { items: StreamItem[] }) {
  return (
    <div className="space-y-4">
      {items.map((item, i) => {
        const type = item.type as string;
        const cls = IMG_CAP_TYPE_COLS[type] ?? "text-zinc-400 bg-white/5 border-white/10";
        const hashtags = Array.isArray(item.hashtags) ? item.hashtags as string[] : [];
        return (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="bg-zinc-900/60 border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-colors">
            <div className="flex items-start justify-between gap-3 mb-3">
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${cls}`}>{type}</span>
              <CopyBtn text={`${item.caption as string}\n\n${hashtags.join(" ")}\n\n${(item.cta as string) ?? ""}`} />
            </div>
            <p className="text-sm text-zinc-200 leading-relaxed mb-3">{item.caption as string}</p>
            {item.cta && <p className="text-xs font-bold text-violet-400 mb-3">{item.cta as string}</p>}
            <div className="flex flex-wrap gap-1.5">
              {hashtags.map((tag, j) => (
                <span key={j} className="text-xs text-zinc-500 bg-white/5 px-2 py-0.5 rounded-full">{tag}</span>
              ))}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

// ─── Tool Form/Output map ─────────────────────────────────────────────────────
function ToolForm({ toolId, onRun, loading, profile }: { toolId: ToolId; onRun: (i: Record<string, string>) => void; loading: boolean; profile?: BusinessProfile | null }) {
  switch (toolId) {
    case "captions":      return <CaptionsFormFixed onRun={onRun} loading={loading} profile={profile} />;
    case "youtube":       return <YoutubeForm onRun={onRun} loading={loading} />;
    case "seo-blog":      return <SeoBlogForm onRun={onRun} loading={loading} />;
    case "calendar":      return <CalendarForm onRun={onRun} loading={loading} />;
    case "brand-voice":   return <BrandVoiceForm onRun={onRun} loading={loading} />;
    case "hashtags":      return <HashtagsForm onRun={onRun} loading={loading} />;
    case "repurpose":     return <RepurposeForm onRun={onRun} loading={loading} />;
    case "image-caption": return <ImageCaptionForm onRun={onRun} loading={loading} />;
  }
}

function ToolOutput({ toolId, items, onSaveBrandVoice }: { toolId: ToolId; items: StreamItem[]; onSaveBrandVoice: () => void }) {
  switch (toolId) {
    case "captions":      return <CaptionsOutput items={items} />;
    case "youtube":       return <YoutubeOutput items={items} />;
    case "seo-blog":      return <SeoBlogOutput items={items} />;
    case "calendar":      return <CalendarOutput items={items} />;
    case "brand-voice":   return <BrandVoiceOutput items={items} onSave={onSaveBrandVoice} />;
    case "hashtags":      return <HashtagsOutput items={items} />;
    case "repurpose":     return <RepurposeOutput items={items} />;
    case "image-caption": return <ImageCaptionOutput items={items} />;
  }
}

// ─── Credits progress bar (sidebar) ──────────────────────────────────────────
function CreditsBar({ plan, used, limit, isUnlimited }: { plan: PlanId; used: number; limit: number; isUnlimited: boolean }) {
  const cols = PLAN_COLORS[plan];
  const pct = isUnlimited ? 10 : Math.min(100, (used / Math.max(limit, 1)) * 100);
  const barColor = pct >= 90 ? "bg-red-500" : pct >= 70 ? "bg-amber-400" : "bg-green-400";
  return (
    <div className={`mb-3 px-3 py-3 rounded-xl border ${cols.bg} ${cols.border}`}>
      <div className="flex items-center justify-between mb-1.5">
        <span className={`text-xs font-bold ${cols.text} flex items-center gap-1.5`}>
          <Shield className="w-3 h-3" />Subscription Active
        </span>
        <span className={`text-xs font-bold ${cols.text}`}>{PLAN_LABELS[plan]}</span>
      </div>
      {!isUnlimited ? (
        <>
          <div className="h-1.5 bg-black/30 rounded-full overflow-hidden mb-1">
            <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${pct}%` }} />
          </div>
          <div className="flex justify-between text-zinc-500 text-xs">
            <span>{used} used</span>
            <span>{limit - used} left</span>
          </div>
        </>
      ) : (
        <div className="text-zinc-500 text-xs">Unlimited generations</div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Tools() {
  const [, setLocation] = useLocation();
  const params = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
  const initialTab = (params.get("tab") as ToolId) ?? "captions";
  const validTab = TOOLS.find(t => t.id === initialTab) ? initialTab : "captions";

  const [activeTab, setActiveTab] = useState<ToolId>(validTab);
  const { items, loading, done, error, run, reset } = useStream();
  const { user } = useUser();
  const { profile, saving, save } = useProfile(user?.id);

  // ── Subscription & plan state ───────────────────────────────────────────────
  const [sub, setSub] = useState<Subscription | null>(() => getSubscription());
  const effectivePlan: PlanId = (sub?.plan ?? "free") as PlanId;
  const isUnlimited = effectivePlan === "agency";
  const planLimit = isUnlimited ? Infinity : (PLAN_LIMITS[effectivePlan] ?? 1);

  const [usageCount, setUsageCount] = useState(() => getUsage(effectivePlan).count);
  const remaining = isUnlimited ? Infinity : Math.max(0, planLimit - usageCount);

  const [showUpgradePopup, setShowUpgradePopup] = useState(false);

  // Refresh sub on tab change
  useEffect(() => {
    const s = getSubscription();
    setSub(s);
    const p: PlanId = (s?.plan ?? "free") as PlanId;
    setUsageCount(getUsage(p).count);
  }, [activeTab]);

  const activeTool = TOOLS.find(t => t.id === activeTab)!;
  const toolUnlocked = canAccessTool(effectivePlan, activeTab);

  useEffect(() => { reset(); }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleTabChange = (id: ToolId) => {
    setActiveTab(id);
    window.history.replaceState(null, "", `?tab=${id}`);
  };

  // ── Gated generate ──────────────────────────────────────────────────────────
  const handleRun = (inputs: Record<string, string>) => {
    if (!hasGenerationsLeft(effectivePlan)) {
      setShowUpgradePopup(true);
      return;
    }
    // Enrich with business profile for personalised AI output
    const enriched: Record<string, string> = { ...inputs };
    if (profile) {
      if (profile.businessName && !enriched.businessName)       enriched.businessName     = profile.businessName;
      if (profile.industry && !enriched.industry)               enriched.industry         = profile.industry;
      if (profile.targetAudience && !enriched.targetAudience)   enriched.targetAudience   = profile.targetAudience;
      if (profile.brandVoice && !enriched.brandVoice)           enriched.brandVoice       = profile.brandVoice;
      if (profile.productType && !enriched.productType)         enriched.productType      = profile.productType;
      if (!enriched.niche && profile.industry)                  enriched.niche            = profile.industry;
    }
    run(activeTab, enriched);
    const updated = incrementUsage(effectivePlan);
    setUsageCount(updated.count);
  };

  const handleSaveBrandVoice = () => {
    if (items.length) {
      localStorage.setItem(BRAND_VOICE_KEY, JSON.stringify({ items, savedAt: new Date().toISOString() }));
    }
  };

  const copyAll = () => {
    const text = items.map(item =>
      Object.entries(item).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`).join("\n")
    ).join("\n\n---\n\n");
    navigator.clipboard.writeText(text);
  };

  const canExportPdf = PLAN_PDF[effectivePlan];

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      {/* Upgrade popup */}
      <AnimatePresence>
        {showUpgradePopup && (
          <UpgradePopup
            plan={effectivePlan}
            used={usageCount}
            limit={planLimit}
            onClose={() => setShowUpgradePopup(false)}
            onUpgrade={() => { setShowUpgradePopup(false); setLocation("/pricing"); }}
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="flex items-center justify-between px-6 py-5 border-b border-white/10 flex-shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => setLocation("/")} className="w-9 h-9 rounded-xl bg-zinc-900 border border-white/10 flex items-center justify-center hover:bg-zinc-800 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-white rounded-lg flex items-center justify-center">
              <Zap className="text-black w-3.5 h-3.5" />
            </div>
            <span className="font-extrabold">ContentForge AI</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Credits / plan badge */}
          <SubBadge plan={effectivePlan} remaining={remaining === Infinity ? 0 : remaining} isUnlimited={isUnlimited} />

          {items.length > 0 && !loading && toolUnlocked && (
            <button onClick={copyAll} className="flex items-center gap-1.5 text-xs font-semibold border border-white/10 px-3 py-1.5 rounded-lg hover:bg-white/5 transition-colors">
              <Copy className="w-3.5 h-3.5" />Copy All
            </button>
          )}
          {!sub && (
            <button onClick={() => setLocation("/pricing")} className="hidden sm:flex items-center gap-1.5 text-xs font-bold bg-violet-600 hover:bg-violet-500 px-3 py-1.5 rounded-lg transition-colors">
              <Crown className="w-3.5 h-3.5" />Upgrade
            </button>
          )}
          <AuthNav size="sm" />
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar — desktop */}
        <aside className="hidden md:flex flex-col w-60 border-r border-white/10 p-4 flex-shrink-0 gap-1">
          {/* Credits bar (active subscribers) */}
          {sub && (
            <CreditsBar
              plan={effectivePlan}
              used={usageCount}
              limit={planLimit === Infinity ? 0 : planLimit}
              isUnlimited={isUnlimited}
            />
          )}

          {/* Free plan usage indicator */}
          {!sub && (
            <div className="mb-3 px-3 py-3 rounded-xl border border-zinc-800 bg-zinc-900/50">
              <div className="flex justify-between mb-1.5">
                <span className="text-xs font-bold text-zinc-500">Free Plan</span>
                <span className="text-xs font-bold text-zinc-400">{usageCount}/1 used</span>
              </div>
              <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden mb-1">
                <div className={`h-full rounded-full transition-all ${usageCount >= 1 ? "bg-red-500" : "bg-green-400"}`}
                  style={{ width: usageCount >= 1 ? "100%" : "0%" }} />
              </div>
              <button onClick={() => setLocation("/pricing")}
                className="mt-2 w-full text-xs font-bold text-violet-400 hover:text-violet-300 transition-colors text-center">
                Upgrade for more →
              </button>
            </div>
          )}

          {TOOLS.map(tool => {
            const Icon = tool.icon;
            const active = activeTab === tool.id;
            const unlocked = canAccessTool(effectivePlan, tool.id);
            return (
              <button key={tool.id} onClick={() => handleTabChange(tool.id)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-left transition-all relative ${
                  active
                    ? `${tool.bg} ${tool.color} ring-1 ${tool.ring}`
                    : unlocked
                      ? "text-zinc-400 hover:text-white hover:bg-white/5"
                      : "text-zinc-600 hover:bg-white/5"
                }`}>
                <Icon className={`w-4 h-4 flex-shrink-0 ${active ? tool.color : unlocked ? "" : "opacity-40"}`} />
                <span className={unlocked ? "" : "opacity-50"}>{tool.label}</span>
                {!unlocked && <Lock className="w-3 h-3 text-zinc-600 ml-auto flex-shrink-0" />}
                {unlocked && sub && <span className="w-1.5 h-1.5 rounded-full bg-green-400 ml-auto flex-shrink-0" />}
              </button>
            );
          })}

          {!sub && (
            <button onClick={() => setLocation("/pricing")}
              className="mt-3 flex items-center justify-center gap-1.5 text-xs font-bold bg-violet-600 hover:bg-violet-500 px-3 py-2.5 rounded-xl transition-colors">
              <Crown className="w-3.5 h-3.5" />Unlock All Tools
            </button>
          )}
        </aside>

        {/* Mobile tabs */}
        <div className="md:hidden flex border-b border-white/10 px-4 overflow-x-auto scrollbar-none flex-shrink-0 absolute top-[61px] left-0 right-0 bg-black z-10">
          {TOOLS.map(tool => {
            const Icon = tool.icon;
            const active = activeTab === tool.id;
            const unlocked = canAccessTool(effectivePlan, tool.id);
            return (
              <button key={tool.id} onClick={() => handleTabChange(tool.id)}
                className={`flex items-center gap-1.5 px-3 py-3 text-xs font-bold whitespace-nowrap border-b-2 transition-colors flex-shrink-0 ${active ? `${tool.color} border-current` : unlocked ? "text-zinc-500 border-transparent hover:text-zinc-300" : "text-zinc-700 border-transparent"}`}>
                <Icon className="w-3.5 h-3.5" />
                {tool.label}
                {!unlocked && <Lock className="w-3 h-3 ml-0.5" />}
              </button>
            );
          })}
        </div>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto md:mt-0 mt-12">
          <div className="max-w-4xl mx-auto px-6 py-8">

            {/* Locked paywall — shown instead of tool form */}
            <AnimatePresence mode="wait">
              {!toolUnlocked ? (
                <LockedPaywall key={activeTab + "-wall"} toolId={activeTab} sub={sub} onUpgrade={() => setLocation("/pricing")} />
              ) : (
                <motion.div key={activeTab + "-tool"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {/* Tool header */}
                  <div className="flex items-center gap-3 mb-6">
                    <div className={`w-10 h-10 ${activeTool.bg} rounded-xl flex items-center justify-center`}>
                      {(() => { const Icon = activeTool.icon; return <Icon className={`w-5 h-5 ${activeTool.color}`} />; })()}
                    </div>
                    <div>
                      <h1 className="text-xl font-extrabold">{activeTool.label}</h1>
                      <p className="text-xs text-zinc-500">Powered by AI</p>
                    </div>
                    <div className="ml-auto flex items-center gap-2">
                      {/* Credits chip */}
                      {!isUnlimited && (
                        <div className={`text-xs font-bold px-2.5 py-1 rounded-full border ${remaining <= 3 ? "bg-red-500/10 border-red-500/20 text-red-400" : remaining <= 10 ? "bg-amber-500/10 border-amber-500/20 text-amber-400" : "bg-zinc-800 border-white/10 text-zinc-400"}`}>
                          {remaining === 0 ? "No credits left" : `${remaining} gen left`}
                        </div>
                      )}
                      {items.length > 0 && (
                        <button onClick={reset} className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-white border border-white/10 px-3 py-1.5 rounded-lg transition-colors">
                          <RefreshCw className="w-3 h-3" />Reset
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Business profile banner */}
                  {user && (
                    <ProfileSetupBanner
                      clerkUserId={user.id}
                      profile={profile}
                      saving={saving}
                      onSave={save}
                    />
                  )}

                  {/* Two-column layout on desktop when results exist */}
                  <div className={`${items.length > 0 ? "md:grid md:grid-cols-[340px_1fr] md:gap-6" : ""}`}>
                    {/* Form */}
                    <div className="bg-zinc-950 border border-white/10 rounded-3xl p-6 mb-6 md:mb-0 md:self-start md:sticky md:top-4">
                      <AnimatePresence mode="wait">
                        <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
                          <ToolForm toolId={activeTab} onRun={handleRun} loading={loading} profile={profile} />
                        </motion.div>
                      </AnimatePresence>
                      {remaining === 0 && !isUnlimited && (
                        <button onClick={() => setShowUpgradePopup(true)}
                          className="mt-3 w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 text-white py-2.5 rounded-xl font-bold text-sm transition-colors">
                          <Crown className="w-4 h-4" />Upgrade to Generate More
                        </button>
                      )}
                    </div>

                    {/* Output */}
                    <div>
                      {error && (() => {
                        if (error.startsWith("limit_exceeded:")) {
                          const [, plan, used, limit] = error.split(":");
                          return (
                            <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl px-5 py-4 mb-4">
                              <div className="flex items-center gap-2 mb-2">
                                <Crown className="w-4 h-4 text-amber-400 flex-shrink-0" />
                                <span className="text-amber-400 font-bold text-sm">Monthly Limit Reached</span>
                              </div>
                              <p className="text-zinc-400 text-sm mb-3">
                                You've used <strong className="text-white">{used}/{limit}</strong> generations this month on the <strong className="text-white capitalize">{plan}</strong> plan.
                              </p>
                              <button onClick={() => setLocation("/pricing")}
                                className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black py-2.5 px-4 rounded-xl font-bold text-sm transition-colors">
                                <Crown className="w-4 h-4" />Upgrade Plan →
                              </button>
                            </div>
                          );
                        }
                        if (error === "subscription_expired") {
                          return (
                            <div className="bg-red-500/10 border border-red-500/20 rounded-2xl px-5 py-4 mb-4">
                              <div className="flex items-center gap-2 mb-2">
                                <Clock className="w-4 h-4 text-red-400 flex-shrink-0" />
                                <span className="text-red-400 font-bold text-sm">Subscription Expired</span>
                              </div>
                              <p className="text-zinc-400 text-sm mb-3">Your subscription has expired. Renew to continue generating content.</p>
                              <button onClick={() => setLocation("/pricing")}
                                className="flex items-center gap-2 bg-white hover:bg-zinc-100 text-black py-2.5 px-4 rounded-xl font-bold text-sm transition-colors">
                                Renew Subscription →
                              </button>
                            </div>
                          );
                        }
                        return <ErrorBanner msg={error} />;
                      })()}

                      {loading && items.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-20 text-zinc-600">
                          <Loader2 className="w-10 h-10 animate-spin mb-4" />
                          <p className="font-medium">AI is generating…</p>
                        </div>
                      )}

                      {!loading && items.length === 0 && !error && <EmptyState tool={activeTool} />}

                      {items.length > 0 && (
                        <div>
                          {/* Free watermark banner */}
                          {effectivePlan === "free" && (
                            <div className="bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 mb-4 flex items-center justify-between gap-3">
                              <div className="flex items-center gap-2 text-xs text-zinc-500">
                                <Zap className="w-3.5 h-3.5 flex-shrink-0" />
                                Generated with ContentForge AI Free Plan
                              </div>
                              <button onClick={() => setLocation("/pricing")} className="text-xs font-bold text-violet-400 hover:text-violet-300 transition-colors whitespace-nowrap flex-shrink-0">
                                Remove watermark →
                              </button>
                            </div>
                          )}

                          <div className="flex items-center justify-between mb-4">
                            <p className="text-sm text-zinc-500">
                              {loading ? `Generating… ${items.length} items` : `${items.length} items generated`}
                            </p>
                            <div className="flex items-center gap-2">
                              {done && <span className="text-xs text-green-400 bg-green-400/10 border border-green-400/20 px-2.5 py-1 rounded-full font-semibold">Complete</span>}
                              {/* PDF export for Pro/Agency */}
                              {canExportPdf && done && items.length > 0 && (
                                <button onClick={() => window.print()}
                                  className="flex items-center gap-1.5 text-xs font-bold border border-white/10 px-2.5 py-1 rounded-lg hover:bg-white/5 transition-colors">
                                  <Download className="w-3 h-3" />Export PDF
                                </button>
                              )}
                            </div>
                          </div>
                          {loading && (
                            <div className="h-0.5 bg-zinc-900 rounded-full mb-4 overflow-hidden">
                              <motion.div className="h-full bg-white rounded-full" animate={{ width: "80%" }} transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }} />
                            </div>
                          )}
                          <AnimatePresence mode="wait">
                            <motion.div key={activeTab} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                              <ToolOutput toolId={activeTab} items={items} onSaveBrandVoice={handleSaveBrandVoice} />
                            </motion.div>
                          </AnimatePresence>

                          {/* Post-output upgrade nudge for free plan */}
                          {effectivePlan === "free" && done && (
                            <div className="mt-6 bg-gradient-to-r from-violet-500/10 to-blue-500/10 border border-violet-500/20 rounded-2xl p-5 text-center">
                              <p className="font-bold mb-1">Want more content?</p>
                              <p className="text-zinc-500 text-sm mb-3">You've used your free generation. Upgrade to get 30–unlimited generations per month.</p>
                              <button onClick={() => setLocation("/pricing")}
                                className="bg-violet-600 hover:bg-violet-500 text-white px-6 py-2.5 rounded-xl font-bold text-sm transition-colors">
                                See Plans from ₹199/month
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
