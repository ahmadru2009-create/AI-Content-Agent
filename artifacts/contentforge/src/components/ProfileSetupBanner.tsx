import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, ChevronDown, ChevronUp, Check, Loader2, Sparkles } from "lucide-react";
import type { BusinessProfile } from "../hooks/useProfile";

const INDUSTRIES = [
  "Fashion & Apparel", "Food & Restaurant", "Beauty & Skincare", "Fitness & Wellness",
  "Real Estate", "E-commerce", "Digital Marketing", "Education & Coaching",
  "Technology / SaaS", "Travel & Hospitality", "Finance & Investment",
  "Photography & Creative", "Health & Ayurveda", "Jewellery & Accessories", "Other",
];

const BRAND_VOICES = [
  "Professional & Trustworthy", "Friendly & Approachable", "Luxury & Aspirational",
  "Casual & Fun", "Bold & Edgy", "Educational & Authoritative", "Inspirational & Motivating",
];

const PLATFORMS = ["Instagram", "YouTube", "LinkedIn", "TikTok", "Twitter / X", "Facebook"];

const inp = "w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet-500/50 text-sm transition-colors";
const sel = inp + " appearance-none cursor-pointer";

interface Props {
  clerkUserId: string;
  profile: BusinessProfile | null;
  saving: boolean;
  onSave: (data: Partial<BusinessProfile>) => Promise<boolean>;
}

export function ProfileSetupBanner({ profile, saving, onSave }: Props) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    businessName:      profile?.businessName      ?? "",
    industry:          profile?.industry          ?? "",
    productType:       profile?.productType       ?? "",
    targetAudience:    profile?.targetAudience    ?? "",
    brandVoice:        profile?.brandVoice        ?? "",
    website:           profile?.website           ?? "",
    instagramHandle:   profile?.instagramHandle   ?? "",
    preferredPlatform: profile?.preferredPlatform ?? "Instagram",
    preferredStyle:    profile?.preferredStyle    ?? "Engaging & Authentic",
  });
  const [saved, setSaved] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    const ok = await onSave(form);
    if (ok) { setSaved(true); setTimeout(() => { setSaved(false); setOpen(false); }, 1500); }
  };

  const hasProfile = Boolean(profile?.businessName || profile?.industry);

  return (
    <div className={`mb-5 rounded-2xl border overflow-hidden transition-colors ${hasProfile ? "border-violet-500/20 bg-violet-500/5" : "border-amber-500/20 bg-amber-500/5"}`}>
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 text-left">
        <div className="flex items-center gap-3">
          <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${hasProfile ? "bg-violet-500/15" : "bg-amber-500/15"}`}>
            {hasProfile ? <Sparkles className="w-3.5 h-3.5 text-violet-400" /> : <User className="w-3.5 h-3.5 text-amber-400" />}
          </div>
          <div>
            {hasProfile ? (
              <p className="text-sm font-bold text-white">
                Personalized for <span className="text-violet-400">{profile?.businessName ?? profile?.industry}</span>
              </p>
            ) : (
              <p className="text-sm font-bold text-amber-300">Complete your profile for AI-personalized content</p>
            )}
            <p className="text-xs text-zinc-500">
              {hasProfile
                ? `${profile?.industry ?? ""}${profile?.targetAudience ? " · " + profile.targetAudience : ""}`
                : "Takes 30 seconds. AI will use your business info in every generation."}
            </p>
          </div>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-zinc-500 flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-zinc-500 flex-shrink-0" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="px-4 pb-4 border-t border-white/8 pt-4 space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-500 uppercase tracking-widest font-semibold block mb-1.5">Business Name</label>
                  <input value={form.businessName} onChange={set("businessName")} placeholder="e.g. Sharma Footwear" className={inp} />
                </div>
                <div>
                  <label className="text-xs text-zinc-500 uppercase tracking-widest font-semibold block mb-1.5">Industry</label>
                  <select value={form.industry} onChange={set("industry")} className={sel}>
                    <option value="">Select industry…</option>
                    {INDUSTRIES.map(i => <option key={i}>{i}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs text-zinc-500 uppercase tracking-widest font-semibold block mb-1.5">Products / Services</label>
                <input value={form.productType} onChange={set("productType")} placeholder="e.g. Handmade leather sandals, budget to premium range" className={inp} />
              </div>
              <div>
                <label className="text-xs text-zinc-500 uppercase tracking-widest font-semibold block mb-1.5">Target Audience</label>
                <input value={form.targetAudience} onChange={set("targetAudience")} placeholder="e.g. College students in India, 18-25, budget-conscious" className={inp} />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-500 uppercase tracking-widest font-semibold block mb-1.5">Brand Voice</label>
                  <select value={form.brandVoice} onChange={set("brandVoice")} className={sel}>
                    <option value="">Select voice…</option>
                    {BRAND_VOICES.map(v => <option key={v}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-zinc-500 uppercase tracking-widest font-semibold block mb-1.5">Primary Platform</label>
                  <select value={form.preferredPlatform} onChange={set("preferredPlatform")} className={sel}>
                    {PLATFORMS.map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-500 uppercase tracking-widest font-semibold block mb-1.5">Instagram Handle</label>
                  <input value={form.instagramHandle} onChange={set("instagramHandle")} placeholder="@yourbrand" className={inp} />
                </div>
                <div>
                  <label className="text-xs text-zinc-500 uppercase tracking-widest font-semibold block mb-1.5">Website (optional)</label>
                  <input value={form.website} onChange={set("website")} placeholder="https://yourbrand.com" className={inp} />
                </div>
              </div>
              <button onClick={() => void submit()} disabled={saving || saved}
                className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 text-white py-3 rounded-xl font-bold text-sm transition-colors disabled:opacity-60">
                {saving ? <><Loader2 className="w-4 h-4 animate-spin" />Saving…</>
                  : saved ? <><Check className="w-4 h-4 text-green-400" />Saved! AI is now personalized.</>
                  : <><Sparkles className="w-4 h-4" />Save Business Profile</>}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
