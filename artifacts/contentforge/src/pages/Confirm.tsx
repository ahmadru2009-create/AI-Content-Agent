import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  Zap, ArrowLeft, User, Phone, Mail, Hash, CheckCircle2,
  Loader2, MessageCircle, Rocket, Crown, Building2, Copy, Check,
  ImagePlus, X, Upload,
} from "lucide-react";

const WHATSAPP_NUMBER = "919760231977";

const PLANS = [
  { id: "starter", label: "Starter",  price: "₹199",  icon: Rocket,    color: "text-blue-400",   bg: "bg-blue-500/10",   border: "border-blue-500/20"   },
  { id: "pro",     label: "Pro",       price: "₹499",  icon: Crown,     color: "text-violet-400", bg: "bg-violet-500/10", border: "border-violet-500/20" },
  { id: "agency",  label: "Agency",    price: "₹999",  icon: Building2, color: "text-amber-400",  bg: "bg-amber-500/10",  border: "border-amber-500/20"  },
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
  proof?: string;
}

// Compress image client-side before sending (max 1200px wide, 70% JPEG quality)
function compressImage(file: File, maxWidth = 1200, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Failed to read image")); };
    img.src = url;
  });
}

function validate(data: FormData, screenshotData: string): FieldError {
  const errors: FieldError = {};
  if (!data.name.trim()) errors.name = "Name is required";
  if (!data.whatsapp.trim()) errors.whatsapp = "WhatsApp number is required";
  else if (!/^\+?[0-9]{10,15}$/.test(data.whatsapp.replace(/\s/g, ""))) errors.whatsapp = "Enter a valid phone number";
  if (!data.email.trim()) errors.email = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = "Enter a valid email";
  if (!data.plan) errors.plan = "Please select a plan";
  // At least one proof required
  if (!data.txnId.trim() && !screenshotData) {
    errors.proof = "Provide a Transaction ID or upload a payment screenshot.";
  }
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
    ...(data.txnId ? [`*UPI Transaction ID:* ${data.txnId}`] : ["*Proof:* Screenshot uploaded"]),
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

function SuccessScreen({ data, submissionId, hasScreenshot, onDashboard }: { data: FormData; submissionId: string; hasScreenshot: boolean; onDashboard: () => void }) {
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
        Thank you, <span className="text-white font-semibold">{data.name}</span>! We'll verify and activate your account shortly.
      </motion.p>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
        className="w-full max-w-sm bg-violet-500/10 border border-violet-500/20 rounded-2xl p-4 mb-4 text-left">
        <p className="text-xs text-zinc-500 uppercase tracking-widest font-semibold mb-2">Submission ID — save this</p>
        <div className="flex items-center justify-between gap-3">
          <code className="text-violet-300 font-mono text-sm break-all">{submissionId}</code>
          <button onClick={copyId} className="flex-shrink-0 flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition-colors">
            {copiedId ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedId ? "Copied" : "Copy"}
          </button>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
        className="w-full max-w-sm bg-zinc-900 border border-white/10 rounded-2xl p-5 text-left mb-6 space-y-3">
        {[
          { label: "Plan", value: `${plan?.label} — ${plan?.price}/mo` },
          { label: "Proof", value: data.txnId ? `UTR: ${data.txnId}` : hasScreenshot ? "Screenshot uploaded" : "—" },
          { label: "Email", value: data.email },
        ].map(({ label, value }) => (
          <div key={label} className="flex justify-between gap-4">
            <span className="text-zinc-500 text-sm font-medium shrink-0">{label}</span>
            <span className="text-white text-sm font-semibold text-right break-all">{value}</span>
          </div>
        ))}
      </motion.div>

      {/* Status tracker */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.62 }}
        className="w-full max-w-sm bg-zinc-950 border border-white/5 rounded-2xl p-4 mb-5 text-left">
        <p className="text-xs text-zinc-500 uppercase tracking-widest font-semibold mb-3">Status</p>
        <div className="space-y-3">
          {[
            { label: "Payment submitted", done: true },
            { label: "Admin verifying payment", done: false, active: true },
            { label: "Plan activated", done: false },
          ].map(({ label, done, active }) => (
            <div key={label} className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${done ? "bg-green-500" : active ? "bg-amber-500/20 border border-amber-500/40" : "bg-zinc-800"}`}>
                {done ? <Check className="w-3 h-3 text-black" /> : active ? <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" /> : null}
              </div>
              <span className={`text-sm ${done ? "text-white font-semibold" : active ? "text-amber-400 font-medium" : "text-zinc-600"}`}>{label}</span>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="w-full max-w-sm space-y-3">
        <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMsg)}`} target="_blank" rel="noopener noreferrer"
          className="flex items-center justify-center gap-3 w-full bg-[#25D366] hover:bg-[#20bd5a] text-white py-4 rounded-2xl font-bold text-lg transition-colors">
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-white">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
          Notify on WhatsApp
        </a>
        <button onClick={onDashboard}
          className="w-full border border-white/10 text-zinc-400 hover:text-white hover:border-white/20 py-3.5 rounded-2xl font-bold text-sm transition-colors">
          Check Status on Dashboard →
        </button>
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
  const [touched, setTouched] = useState<Partial<Record<keyof FormData | "proof", boolean>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submissionId, setSubmissionId] = useState("");
  const [apiError, setApiError] = useState("");

  // Screenshot state
  const [screenshotData, setScreenshotData] = useState<string>("");
  const [screenshotName, setScreenshotName] = useState<string>("");
  const [screenshotLoading, setScreenshotLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (key: keyof FormData) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (touched[key]) setErrors((e) => ({ ...e, [key]: validate({ ...form, [key]: value }, screenshotData)[key] }));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrors(er => ({ ...er, proof: "Only image files are supported (JPG, PNG, etc.)" }));
      return;
    }
    setScreenshotLoading(true);
    setErrors(er => ({ ...er, proof: undefined }));
    try {
      const compressed = await compressImage(file);
      setScreenshotData(compressed);
      setScreenshotName(file.name);
    } catch {
      setErrors(er => ({ ...er, proof: "Failed to process image. Please try again." }));
    } finally {
      setScreenshotLoading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const removeScreenshot = () => {
    setScreenshotData("");
    setScreenshotName("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleSubmit = async () => {
    const allTouched = Object.fromEntries(
      ([...Object.keys(form), "proof"] as string[]).map((k) => [k, true])
    ) as Partial<Record<keyof FormData | "proof", boolean>>;
    setTouched(allTouched);
    const errs = validate(form, screenshotData);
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
          txnId: form.txnId.trim() || undefined,
          screenshotData: screenshotData || undefined,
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
            <SuccessScreen key="success" data={form} submissionId={submissionId} hasScreenshot={!!screenshotData} onDashboard={() => setLocation("/dashboard")} />
          ) : (
            <motion.div key="form" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.3 }}>
              <div className="mb-8">
                <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/20 text-green-400 px-3 py-1.5 rounded-full text-sm font-semibold mb-4">
                  <MessageCircle className="w-3.5 h-3.5" />Payment Confirmation
                </div>
                <h1 className="text-3xl font-extrabold tracking-tight leading-tight">Submit Payment Proof</h1>
                <p className="text-zinc-400 mt-2 text-base leading-relaxed">
                  Fill in your details and provide your transaction ID or a screenshot. We'll verify and activate within minutes.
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

                {/* Payment proof section */}
                <div className="space-y-3">
                  <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500">
                    Payment Proof <span className="text-zinc-600 normal-case font-normal">(transaction ID or screenshot)</span>
                  </label>

                  {/* Transaction ID */}
                  <div className="relative">
                    <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
                    <input
                      type="text"
                      value={form.txnId}
                      onChange={(e) => set("txnId")(e.target.value)}
                      placeholder="UTR / Transaction ID (e.g. 426831729384)"
                      data-testid="input-txn-id"
                      className={`w-full bg-zinc-900 border rounded-2xl pl-11 pr-4 py-4 text-white placeholder:text-zinc-600 focus:outline-none transition-colors font-medium ${(touched.proof ?? touched.txnId) && errors.proof ? "border-red-500/50" : "border-white/10 focus:border-white/30"}`}
                    />
                  </div>

                  {/* OR divider */}
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-px bg-white/10" />
                    <span className="text-xs text-zinc-600 font-semibold">OR</span>
                    <div className="flex-1 h-px bg-white/10" />
                  </div>

                  {/* Screenshot upload */}
                  {screenshotData ? (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative rounded-2xl overflow-hidden border border-green-500/20 bg-green-500/5">
                      <img src={screenshotData} alt="Payment screenshot" className="w-full max-h-48 object-contain" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-3">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                          <span className="text-green-400 text-xs font-semibold truncate">{screenshotName}</span>
                        </div>
                        <button onClick={removeScreenshot} className="w-7 h-7 rounded-full bg-black/60 flex items-center justify-center flex-shrink-0 hover:bg-black/80 transition-colors">
                          <X className="w-3.5 h-3.5 text-white" />
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      disabled={screenshotLoading}
                      className="w-full flex flex-col items-center justify-center gap-2 py-6 rounded-2xl border border-dashed border-white/20 hover:border-white/40 hover:bg-white/5 transition-all text-zinc-500 hover:text-zinc-300"
                    >
                      {screenshotLoading
                        ? <><Loader2 className="w-6 h-6 animate-spin" /><span className="text-sm font-medium">Processing…</span></>
                        : <><div className="flex items-center gap-2"><ImagePlus className="w-5 h-5" /><Upload className="w-4 h-4" /></div><span className="text-sm font-medium">Upload payment screenshot</span><span className="text-xs text-zinc-600">JPG, PNG, WebP · auto-compressed</span></>
                      }
                    </button>
                  )}
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                    data-testid="input-screenshot"
                  />

                  <AnimatePresence>
                    {(touched.proof) && errors.proof && (
                      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-red-400 text-xs font-medium pl-1">{errors.proof}</motion.p>
                    )}
                  </AnimatePresence>
                </div>

                {apiError && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl px-4 py-3 text-sm font-medium">{apiError}</div>
                )}

                <button onClick={handleSubmit} disabled={submitting} data-testid="submit-btn"
                  className="w-full bg-white text-black py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 hover:bg-zinc-100 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed mt-2">
                  {submitting ? <><Loader2 className="w-5 h-5 animate-spin" />Submitting…</> : <><CheckCircle2 className="w-5 h-5" />Submit Payment Proof</>}
                </button>
                <p className="text-zinc-600 text-xs text-center pb-4">Stored securely. We'll verify and activate within minutes after confirmation.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
