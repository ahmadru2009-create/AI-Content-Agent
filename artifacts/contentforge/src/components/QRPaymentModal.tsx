import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, CheckCircle2, Copy, Check, Rocket, Crown, Building2,
  Loader2, Zap, CreditCard, Smartphone,
} from "lucide-react";
import QRCode from "react-qr-code";
import { setSubscription, setAccessToken } from "../lib/subscription";
import type { PaidPlanId } from "../lib/subscription";

export interface Plan {
  id: string;
  name: string;
  price: string;
  period: string;
}

const WHATSAPP_NUMBER = "919760231977";
const WHATSAPP_MESSAGE = "Hi! I'm interested in ContentForge AI. Can you help me get started?";

const PLAN_AMOUNTS: Record<string, number> = {
  starter: 199,
  pro:     499,
  agency:  999,
};

const PLAN_ICONS: Record<string, React.ReactNode> = {
  starter: <Rocket className="w-4 h-4" />,
  pro:     <Crown className="w-4 h-4" />,
  agency:  <Building2 className="w-4 h-4" />,
};

const PLAN_COLORS: Record<string, string> = {
  starter: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  pro:     "text-violet-400 bg-violet-500/10 border-violet-500/20",
  agency:  "text-amber-400 bg-amber-500/10 border-amber-500/20",
};

const WA_ICON = (
  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white flex-shrink-0">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

// ─── Razorpay types ───────────────────────────────────────────────────────────
declare global {
  interface Window {
    Razorpay: new (options: RzpOptions) => { open(): void };
  }
}
interface RzpOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; email: string; contact: string };
  theme: { color: string };
  handler: (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => void;
  modal?: { ondismiss?: () => void };
}

function loadRazorpayScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window.Razorpay !== "undefined") { resolve(); return; }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load payment gateway"));
    document.head.appendChild(script);
  });
}

// ─── Helper components ────────────────────────────────────────────────────────
function CopyBtn({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={copy} className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition-colors">
      {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
      {copied ? "Copied!" : label}
    </button>
  );
}

function UpiQRCode({ planId, amount }: { planId: string; amount: number }) {
  const upiId = import.meta.env["VITE_UPI_ID"] as string | undefined;
  const planNote = `ContentForge AI ${planId.charAt(0).toUpperCase() + planId.slice(1)} Plan`;

  if (upiId) {
    const upiUrl = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent("ContentForge AI")}&am=${amount}.00&cu=INR&tn=${encodeURIComponent(planNote)}`;
    return (
      <div className="flex flex-col items-center gap-3">
        <div className="p-3 bg-white rounded-2xl shadow-[0_0_50px_rgba(139,92,246,0.3)]">
          <QRCode value={upiUrl} size={192} bgColor="#ffffff" fgColor="#000000" level="M" />
        </div>
        <CopyBtn text={upiId} label={`UPI: ${upiId}`} />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="p-3 bg-white rounded-2xl shadow-[0_0_50px_rgba(139,92,246,0.3)]">
        <img
          src="/phonepe-qr.jpeg"
          alt="PhonePe QR Code"
          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          className="w-48 h-48 object-contain rounded-xl"
        />
      </div>
      <p className="text-xs text-zinc-600 text-center">Scan with PhonePe, GPay, or any UPI app</p>
    </div>
  );
}

// ─── Razorpay checkout section ────────────────────────────────────────────────
function RazorpaySection({
  plan,
  amount,
  onSuccess,
}: {
  plan: Plan;
  amount: number;
  onSuccess: (data: { accessToken: string; name: string; expiresAt: string; submissionId: string }) => void;
}) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", whatsapp: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePay = async () => {
    if (!form.name.trim() || !form.email.trim() || !form.whatsapp.trim()) {
      setError("Please fill in all fields.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      // 1. Create Razorpay order
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: plan.id, name: form.name, email: form.email, whatsapp: form.whatsapp }),
      });
      const orderData = await orderRes.json() as { orderId?: string; amount?: number; keyId?: string; error?: string; code?: string };

      if (!orderRes.ok) {
        if (orderData.code === "RAZORPAY_NOT_CONFIGURED") {
          setError("Online payment is not set up yet. Please use the manual UPI transfer below.");
        } else {
          setError(orderData.error ?? "Failed to create order");
        }
        setLoading(false);
        return;
      }

      // 2. Load Razorpay script
      await loadRazorpayScript();

      // 3. Open Razorpay checkout
      const rzp = new window.Razorpay({
        key: orderData.keyId!,
        amount: orderData.amount!,
        currency: "INR",
        name: "ContentForge AI",
        description: `${plan.name} Plan — ₹${amount}/month`,
        order_id: orderData.orderId!,
        prefill: { name: form.name, email: form.email, contact: form.whatsapp },
        theme: { color: "#7c3aed" },
        handler: async (response) => {
          // 4. Verify payment server-side and auto-activate
          try {
            const verifyRes = await fetch("/api/payments/razorpay-verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                plan: plan.id,
                name: form.name,
                email: form.email,
                whatsapp: form.whatsapp,
              }),
            });
            const verifyData = await verifyRes.json() as {
              status?: string; accessToken?: string; expiresAt?: string;
              activatedAt?: string; name?: string; submissionId?: string; error?: string;
            };

            if (!verifyRes.ok || !verifyData.accessToken) {
              setError(verifyData.error ?? "Verification failed. Contact support.");
              setLoading(false);
              return;
            }

            // 5. Store subscription + token immediately (no manual approval needed)
            setSubscription({
              plan: plan.id as PaidPlanId,
              email: form.email,
              expiresAt: verifyData.expiresAt!,
              activatedAt: verifyData.activatedAt ?? new Date().toISOString(),
              name: form.name,
              submissionId: verifyData.submissionId!,
            });
            setAccessToken(verifyData.accessToken);

            onSuccess({
              accessToken: verifyData.accessToken,
              name: form.name,
              expiresAt: verifyData.expiresAt!,
              submissionId: verifyData.submissionId!,
            });
          } catch {
            setError("Payment made but activation failed. Contact support with your payment ID.");
            setLoading(false);
          }
        },
        modal: { ondismiss: () => setLoading(false) },
      });
      rzp.open();
    } catch (err) {
      setError((err as Error).message ?? "Payment failed. Please try again.");
      setLoading(false);
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 text-white py-3.5 rounded-2xl font-bold text-sm transition-colors"
      >
        <CreditCard className="w-4 h-4" />
        Pay Instantly — Card / UPI / Netbanking
      </button>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
      <div className="flex items-center gap-2 mb-1">
        <Zap className="w-4 h-4 text-violet-400" />
        <span className="text-sm font-bold text-white">Quick checkout</span>
        <button onClick={() => setOpen(false)} className="ml-auto text-zinc-600 hover:text-zinc-400 text-xs">Cancel</button>
      </div>
      <input
        value={form.name}
        onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
        placeholder="Your name"
        className="w-full bg-zinc-900 border border-white/10 focus:border-violet-500/50 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none transition-colors"
      />
      <input
        type="email"
        value={form.email}
        onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
        placeholder="Email address"
        className="w-full bg-zinc-900 border border-white/10 focus:border-violet-500/50 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none transition-colors"
      />
      <input
        type="tel"
        value={form.whatsapp}
        onChange={e => setForm(f => ({ ...f, whatsapp: e.target.value }))}
        placeholder="WhatsApp number (10 digits)"
        className="w-full bg-zinc-900 border border-white/10 focus:border-violet-500/50 rounded-xl px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none transition-colors"
      />
      {error && <p className="text-red-400 text-xs font-medium">{error}</p>}
      <button
        onClick={handlePay}
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white py-3.5 rounded-2xl font-bold text-sm transition-colors"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
        {loading ? "Opening payment…" : `Pay ₹${amount.toLocaleString("en-IN")} Now`}
      </button>
      <p className="text-zinc-600 text-xs text-center flex items-center justify-center gap-1">
        <Smartphone className="w-3 h-3" />
        Powered by Razorpay · Supports UPI, Cards, Netbanking, Wallets
      </p>
    </motion.div>
  );
}

// ─── Success overlay ──────────────────────────────────────────────────────────
function SuccessOverlay({ name, plan, navigate }: { name: string; plan: Plan; navigate: (path: string) => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center py-4 space-y-4"
    >
      <div className="w-16 h-16 bg-green-500/10 rounded-2xl flex items-center justify-center mx-auto">
        <CheckCircle2 className="w-8 h-8 text-green-400" />
      </div>
      <div>
        <h3 className="font-extrabold text-xl mb-1">You're all set, {name.split(" ")[0]}!</h3>
        <p className="text-zinc-400 text-sm">
          Your <strong className="text-white">{plan.name} plan</strong> is now active. Start generating content instantly.
        </p>
      </div>
      <button
        onClick={() => navigate("/tools")}
        className="w-full flex items-center justify-center gap-2 bg-white text-black py-4 rounded-2xl font-bold text-base hover:bg-zinc-100 transition-all"
      >
        <Zap className="w-5 h-5" />
        Go to AI Tools →
      </button>
    </motion.div>
  );
}

// ─── Main modal ───────────────────────────────────────────────────────────────
export function QRPaymentModal({
  plan,
  onClose,
  navigate,
}: {
  plan: Plan | null;
  onClose: () => void;
  navigate: (path: string) => void;
}) {
  const [activated, setActivated] = useState<{ name: string } | null>(null);

  const handleConfirm = () => {
    onClose();
    setTimeout(() => navigate(`/confirm?plan=${plan?.id}`), 120);
  };

  const handleRazorpaySuccess = (data: { name: string }) => {
    setActivated({ name: data.name });
  };

  const amount = plan ? (PLAN_AMOUNTS[plan.id] ?? 0) : 0;
  const colorCls = plan ? (PLAN_COLORS[plan.id] ?? PLAN_COLORS["pro"]) : "";

  return (
    <AnimatePresence mode="wait">
      {plan && (
        <motion.div
          key="qr-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={activated ? undefined : onClose}
        >
          <motion.div
            key="qr-panel"
            initial={{ y: 60, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 60, opacity: 0, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-zinc-950 border border-white/10 rounded-t-3xl sm:rounded-3xl p-6 sm:p-8 w-full sm:max-w-sm relative mx-0 sm:mx-4 max-h-[90vh] overflow-y-auto"
            data-testid="qr-modal"
          >
            <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-5 sm:hidden" />

            {!activated && (
              <button
                onClick={onClose}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {activated ? (
              <SuccessOverlay name={activated.name} plan={plan} navigate={navigate} />
            ) : (
              <>
                {/* Plan badge */}
                <div className="text-center mb-5">
                  <div className={`inline-flex items-center gap-2 border px-3 py-1.5 rounded-full text-sm font-bold mb-3 ${colorCls}`}>
                    {PLAN_ICONS[plan.id]}
                    {plan.name} Plan
                  </div>
                  <div className="text-4xl font-black mb-1">
                    {plan.price}
                    <span className="text-lg text-zinc-500 font-medium">{plan.period}</span>
                  </div>
                  <p className="text-zinc-500 text-sm">Instant activation · 30 days access</p>
                </div>

                {/* ── Razorpay instant pay ── */}
                <div className="mb-5">
                  <RazorpaySection plan={plan} amount={amount} onSuccess={handleRazorpaySuccess} />
                </div>

                {/* Divider */}
                <div className="flex items-center gap-3 mb-5">
                  <div className="flex-1 h-px bg-white/10" />
                  <span className="text-xs text-zinc-600 font-medium">or pay via UPI QR</span>
                  <div className="flex-1 h-px bg-white/10" />
                </div>

                {/* QR Code */}
                <motion.div
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
                  className="flex justify-center mb-5"
                >
                  <UpiQRCode planId={plan.id} amount={amount} />
                </motion.div>

                {/* Amount chip */}
                <div className="flex justify-center mb-4">
                  <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-full px-4 py-2">
                    <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-green-400 font-bold text-sm">
                      ₹{amount.toLocaleString("en-IN")} auto-fills on scan
                    </span>
                  </div>
                </div>

                {/* App icons */}
                <div className="flex justify-center gap-2 mb-5">
                  {["PhonePe", "GPay", "Paytm", "BHIM"].map((app) => (
                    <span key={app} className="text-xs bg-white/5 border border-white/10 px-2 py-1 rounded-full text-zinc-400 font-medium">
                      {app}
                    </span>
                  ))}
                </div>

                <div className="border-t border-white/10 pt-4 space-y-3">
                  <p className="text-xs text-zinc-500 text-center">After paying via QR, submit your transaction ID for manual verification.</p>
                  <button
                    onClick={handleConfirm}
                    data-testid="confirm-payment-btn"
                    className="flex items-center justify-center gap-2 w-full bg-white/10 hover:bg-white/20 text-white py-3 rounded-2xl font-bold text-sm transition-all border border-white/10"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    I've Paid via QR — Submit Transaction ID
                  </button>
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full bg-[#25D366] hover:bg-[#20bd5a] text-white py-3.5 rounded-2xl font-bold text-base transition-colors"
                  >
                    {WA_ICON}
                    Need Help? Chat on WhatsApp
                  </a>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
