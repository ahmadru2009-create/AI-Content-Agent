import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  Zap, ArrowLeft, User, Phone, Mail, Hash, CheckCircle2,
  Loader2, MessageCircle, Rocket, Crown, Building2, Copy, Check,
} from "lucide-react";

const WHATSAPP_NUMBER = "919760231977";

const PLANS = [
  { id: "starter", label: "Starter",  price: "₹999",   icon: Rocket,   color: "text-blue-400",   bg: "bg-blue-500/10",   border: "border-blue-500/20"   },
  { id: "pro",     label: "Pro",       price: "₹1,999", icon: Crown,    color: "text-violet-400", bg: "bg-violet-500/10", border: "border-violet-500/20" },
  { id: "agency",  label: "Agency",    price: "₹2,999", icon: Building2,color: "text-amber-400",  bg: "bg-amber-500/10",  border: "border-amber-500/20"  },
];

interface FormData {
  name: string;
  whatsapp: string;
  email: string;
  txnId: string;
  plan: string;
}

interface FieldError {
  name?: string;
  whatsapp?: string;
  email?: string;
  txnId?: string;
  plan?: string;
}

function validate(data: FormData): FieldError {
  const errors: FieldError = {};
  if (!data.name.trim()) errors.name = "Name is required";
  if (!data.whatsapp.trim()) errors.whatsapp = "WhatsApp number is required";
  else if (!/^\+?[0-9]{10,15}$/.test(data.whatsapp.replace(/\s/g, ""))) errors.whatsapp = "Enter a valid phone number";
  if (!data.email.trim()) errors.email = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = "Enter a valid email";
  if (!data.txnId.trim()) errors.txnId = "UPI Transaction ID is required";
  if (!data.plan) errors.plan = "Please select a plan";
  return errors;
}

function buildWhatsAppMessage(data: FormData, submissionId: string): string {
  const plan = PLANS.find((p) => p.id === data.plan);
  return [
    "Hi! I just completed payment for ContentForge AI 🎉",
    "",
    `*Name:* ${data.name}`,
    `*WhatsApp:* ${data.whatsapp}`,
    `*Email:* ${data.email}`,
    `*Plan:* ${plan?.label ?? data.plan} (${plan?.price ?? ""}/month)`,
    `*UPI Transaction ID:* ${data.txnId}`,
    `*Submission ID:* ${submissionId}`,
    "",
    "Please activate my account. Thank you!",
  ].join("\n");
}

function InputField({
  label, icon: Icon, value, onChange, placeholder, type = "text", error, testId,
}: {
  label: string; icon: React.ElementType; value: string;
  onChange: (v: string) => void; placeholder: string;
  type?: string; error?: string; testId: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">{label}</label>
      <div className="relative">
        <Icon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} data-testid={testId}
          className={`w-full bg-zinc-900 border rounded-2xl pl-11 pr-4 py-4 text-white placeholder:text-zinc-600 focus:outline-none transition-colors font-medium ${error ? "border-red-500/50 focus:border-red-500" : "border-white/10 focus:border-white/30"}`} />
      </div>
      <AnimatePresence>
        {error && (
          <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
            className="text-red-400 text-xs font-medium pl-1">{error}</motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function SuccessScreen({ data, submissionId }: { data: FormData; submissionId: string }) {
  const [copiedId, setCopiedId] = useState(false);
  const plan = PLANS.find((p) => p.id === data.plan);
  const waMsg = buildWhatsAppMessage(data, submissionId);
  const copyId = async () => { await navigator.clipboard.writeText(submissionId); setCopiedId(true); setTimeout(() => setCopiedId(false), 2000); };

  return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 20 }}
      className="flex flex-col items-center text-center px-4 py-8" data-testid="success-screen">
      <div className="relative mb-8">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
          className="w-24 h-24 rounded-full bg-green-500/10 border-2 border-green-500/30 flex items-center justify-center">
          <motion.div initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.3, type: "spring", stiffness: 300 }}>
            <CheckCircle2 className="w-12 h-12 text-green-400" />
          </motion.div>
        </motion.div>
        <motion.div animate={{ scale: [1, 1.5], opacity: [0.4, 0] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.5 }}
          className="absolute inset-0 rounded-full border-2 border-green-500/20" />
      </div>

      <motion.h2 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="text-3xl font-extrabold mb-2">
        Payment Submitted!
      </motion.h2>
      <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
        className="text-zinc-400 text-base mb-6 max-w-xs leading-relaxed">
        Thank you, <span className="text-white font-semibold">{data.name}</span>! We'll activate your account within minutes.
      </motion.p>

      {/* Submission ID */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
        className="w-full max-w-sm bg-violet-500/10 border border-violet-500/20 rounded-2xl p-4 mb-4 text-left">
        <p className="text-xs text-zinc-500 uppercase tracking-widest font-semibold mb-2">Your Submission ID (save this)</p>
        <div className="flex items-center justify-between gap-3">
          <code className="text-violet-300 font-mono text-sm break-all">{submissionId}</code>
          <button onClick={copyId} className="flex-shrink-0 flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition-colors">
            {copiedId ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedId ? "Copied" : "Copy"}
          </button>
        </div>
      </motion.div>

      {/* Summary */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
        className="w-full max-w-sm bg-zinc-900 border border-white/10 rounded-2xl p-5 text-left mb-6 space-y-3">
        {[
          { label: "Plan", value: `${plan?.label} — ${plan?.price}/mo` },
          { label: "Transaction ID", value: data.txnId },
          { label: "Email", value: data.email },
        ].map(({ label, value }) => (
          <div key={label} className="flex justify-between gap-4">
            <span className="text-zinc-500 text-sm font-medium shrink-0">{label}</span>
            <span className="text-white text-sm font-semibold text-right break-all">{value}</span>
          </div>
        ))}
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="w-full max-w-sm space-y-3">
        <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMsg)}`} target="_blank" rel="noopener noreferrer"
          className="flex items-center justify-center gap-3 w-full bg-[#25D366] hover:bg-[#20bd5a] text-white py-4 rounded-2xl font-bold text-lg transition-colors">
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-white">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
          Send Payment Proof on WhatsApp
        </a>
        <p className="text-zinc-600 text-xs">After sending, check your subscription status at <strong className="text-zinc-400">/dashboard</strong></p>
      </motion.div>
    </motion.div>
  );
}

export default function Confirm() {
  const [location, setLocation] = useLocation();
  const params = new URLSearchParams(location.split("?")[1] ?? "");
  const defaultPlan = params.get("plan") ?? "";

  const [form, setForm] = useState<FormData>({
    name: "", whatsapp: "", email: "", txnId: "",
    plan: PLANS.find((p) => p.id === defaultPlan) ? defaultPlan : "",
  });
  const [errors, setErrors] = useState<FieldError>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormData, boolean>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submissionId, setSubmissionId] = useState("");
  const [apiError, setApiError] = useState("");

  const set = (key: keyof FormData) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (touched[key]) setErrors((e) => ({ ...e, [key]: validate({ ...form, [key]: value })[key] }));
  };

  const touch = (key: keyof FormData) => () => setTouched((t) => ({ ...t, [key]: true }));

  const handleSubmit = async () => {
    const allTouched = Object.fromEntries(
      (Object.keys(form) as (keyof FormData)[]).map((k) => [k, true])
    ) as Partial<Record<keyof FormData, boolean>>;
    setTouched(allTouched);
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    setApiError("");
    try {
      const res = await fetch("/api/payments/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          whatsapp: form.whatsapp.trim(),
          plan: form.plan,
          txnId: form.txnId.trim(),
        }),
      });
      const data = await res.json() as { id?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Submission failed");
      setSubmissionId(data.id!);
    } catch (e) {
      setApiError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedPlan = PLANS.find((p) => p.id === form.plan);

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-lg mx-auto px-5 py-8">
        <header className="flex items-center gap-4 mb-10">
          <button onClick={() => setLocation("/pricing")} data-testid="back-btn"
            className="w-10 h-10 rounded-xl bg-zinc-900 border border-white/10 flex items-center justify-center hover:bg-zinc-800 transition-colors shrink-0">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shrink-0">
              <Zap className="text-black w-4 h-4" />
            </div>
            <span className="font-extrabold text-lg">ContentForge AI</span>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {submissionId ? (
            <SuccessScreen key="success" data={form} submissionId={submissionId} />
          ) : (
            <motion.div key="form" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.3 }}>
              <div className="mb-8">
                <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/20 text-green-400 px-3 py-1.5 rounded-full text-sm font-semibold mb-4">
                  <MessageCircle className="w-3.5 h-3.5" />Payment Confirmation
                </div>
                <h1 className="text-3xl font-extrabold tracking-tight leading-tight">Submit Your Transaction</h1>
                <p className="text-zinc-400 mt-2 text-base leading-relaxed">
                  Enter your details and we'll activate your account within minutes.
                </p>
              </div>

              {/* Plan selector */}
              <div className="mb-6">
                <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-3">Select Your Plan</label>
                <div className="grid grid-cols-3 gap-3">
                  {PLANS.map((p) => {
                    const Icon = p.icon;
                    const active = form.plan === p.id;
                    return (
                      <button key={p.id} onClick={() => set("plan")(p.id)}
                        className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border transition-all ${active ? `${p.bg} ${p.border} ring-1 ring-current/20` : "border-white/10 hover:border-white/20"}`}>
                        <Icon className={`w-5 h-5 ${active ? p.color : "text-zinc-500"}`} />
                        <span className={`text-xs font-bold ${active ? "text-white" : "text-zinc-500"}`}>{p.label}</span>
                        <span className={`text-xs font-medium ${active ? p.color : "text-zinc-600"}`}>{p.price}</span>
                      </button>
                    );
                  })}
                </div>
                <AnimatePresence>
                  {touched.plan && errors.plan && (
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-red-400 text-xs font-medium mt-1.5 pl-1">{errors.plan}</motion.p>
                  )}
                </AnimatePresence>
                {/* Plan preview */}
                <AnimatePresence>
                  {selectedPlan && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mt-3">
                      <div className={`rounded-xl px-4 py-3 border flex items-center justify-between ${selectedPlan.bg} ${selectedPlan.border}`}>
                        <div className="flex items-center gap-2">
                          <selectedPlan.icon className={`w-4 h-4 ${selectedPlan.color}`} />
                          <span className={`font-bold text-sm ${selectedPlan.color}`}>{selectedPlan.label} Plan</span>
                        </div>
                        <span className="font-extrabold text-white">{selectedPlan.price}<span className="text-zinc-500 text-xs">/mo</span></span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="space-y-5">
                <InputField label="Full Name" icon={User} value={form.name} onChange={set("name")} placeholder="Your name" error={touched.name ? errors.name : undefined} testId="input-name" />
                <InputField label="WhatsApp Number" icon={Phone} value={form.whatsapp} onChange={set("whatsapp")} placeholder="+91 98765 43210" type="tel" error={touched.whatsapp ? errors.whatsapp : undefined} testId="input-whatsapp" />
                <InputField label="Email Address" icon={Mail} value={form.email} onChange={set("email")} placeholder="you@example.com" type="email" error={touched.email ? errors.email : undefined} testId="input-email" />
                <InputField label="UPI Transaction ID" icon={Hash} value={form.txnId} onChange={set("txnId")} placeholder="e.g. 426831729384" error={touched.txnId ? errors.txnId : undefined} testId="input-txn-id" />

                {apiError && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl px-4 py-3 text-sm font-medium">{apiError}</div>
                )}

                <button onClick={handleSubmit} disabled={submitting} data-testid="submit-btn"
                  className="w-full bg-white text-black py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 hover:bg-zinc-100 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed mt-2">
                  {submitting ? <><Loader2 className="w-5 h-5 animate-spin" />Submitting…</> : <><CheckCircle2 className="w-5 h-5" />Confirm Payment</>}
                </button>
                <p className="text-zinc-600 text-xs text-center pb-4">Your submission is stored securely. We'll verify and activate within minutes.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
