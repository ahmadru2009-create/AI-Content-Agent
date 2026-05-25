import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import {
  Zap,
  ArrowLeft,
  Check,
  CheckCircle2,
  MessageCircle,
  QrCode,
  Sparkles,
  ArrowRight,
  X,
} from "lucide-react";

const WHATSAPP_NUMBER = "919760231977"; // Replace with your WhatsApp number (country code + number, no +)
const WHATSAPP_MESSAGE = "Hi! I'm interested in ContentForge AI. Can you help me get started?";

const plans = [
  {
    id: "starter",
    name: "Starter",
    price: "₹5,000",
    period: "/month",
    description: "Perfect for solo creators and coaches getting started with AI content.",
    features: [
      "30 days of AI-generated content",
      "1 business niche",
      "Instagram + TikTok captions",
      "Hashtag suggestions",
      "Hook generator",
      "WhatsApp support",
    ],
    highlight: false,
  },
  {
    id: "agency",
    name: "Agency",
    price: "₹50,000",
    period: "/month",
    description: "For agencies and businesses managing content at scale across multiple clients.",
    features: [
      "Unlimited content generation",
      "Up to 10 client niches",
      "All platforms supported",
      "SEO blog writer",
      "YouTube scripts",
      "Brand voice system",
      "Content calendar",
      "Priority WhatsApp support",
      "Monthly strategy call",
    ],
    highlight: true,
  },
];

function WhatsAppButton({ floating = false }: { floating?: boolean }) {
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

  if (floating) {
    return (
      <motion.a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="whatsapp-floating-btn"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1, type: "spring", stiffness: 200 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-[#25D366] rounded-full flex items-center justify-center shadow-[0_4px_20px_rgba(37,211,102,0.4)] hover:shadow-[0_4px_30px_rgba(37,211,102,0.6)] transition-shadow"
      >
        <svg viewBox="0 0 24 24" className="w-7 h-7 fill-white">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      </motion.a>
    );
  }

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      data-testid="whatsapp-inline-btn"
      className="inline-flex items-center gap-3 bg-[#25D366] hover:bg-[#20bd5a] text-white px-6 py-3.5 rounded-2xl font-bold transition-colors"
    >
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
      </svg>
      Chat on WhatsApp
    </a>
  );
}

function QRModal({ plan, onClose }: { plan: typeof plans[0]; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-zinc-950 border border-white/10 rounded-3xl p-8 max-w-sm w-full relative"
        data-testid="qr-modal"
      >
        <button
          onClick={onClose}
          data-testid="close-modal-btn"
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 bg-[#6c47ff]/10 border border-[#6c47ff]/20 text-[#a78bfa] px-3 py-1.5 rounded-full text-sm font-semibold mb-4">
            <span className="w-2 h-2 rounded-full bg-[#6c47ff] animate-pulse"></span>
            {plan.name} Plan — {plan.price}{plan.period}
          </div>
          <h3 className="text-2xl font-extrabold">Pay via PhonePe</h3>
          <p className="text-zinc-500 text-sm mt-1">Scan the QR code using any UPI app</p>
        </div>

        {/* QR Code */}
        <div className="flex justify-center mb-6">
          <div className="relative p-3 bg-white rounded-2xl shadow-[0_0_40px_rgba(108,71,255,0.2)]">
            <img
              src="/phonepe-qr.jpeg"
              alt="PhonePe QR Code"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/phonepe-qr-placeholder.svg";
              }}
              className="w-52 h-52 object-contain rounded-xl"
              data-testid="phonepe-qr-image"
            />
          </div>
        </div>

        {/* UPI apps */}
        <div className="text-center mb-6">
          <p className="text-xs text-zinc-600 uppercase tracking-widest font-semibold mb-3">Works with all UPI apps</p>
          <div className="flex justify-center gap-3">
            {["PhonePe", "GPay", "Paytm", "BHIM"].map((app) => (
              <span key={app} className="text-xs bg-white/5 border border-white/10 px-2.5 py-1 rounded-full text-zinc-400 font-medium">
                {app}
              </span>
            ))}
          </div>
        </div>

        <div className="border-t border-white/10 pt-5 space-y-3">
          <p className="text-xs text-zinc-500 text-center">Paid? Fill in your details so we can activate your account.</p>
          <a
            href={`/confirm?plan=${plan.id}`}
            onClick={(e) => { e.preventDefault(); onClose(); setTimeout(() => window.location.assign(`/confirm?plan=${plan.id}`), 150); }}
            data-testid="confirm-payment-btn"
            className="flex items-center justify-center gap-2 w-full bg-white text-black py-3.5 rounded-2xl font-bold text-base hover:bg-zinc-100 transition-colors"
          >
            <CheckCircle2 className="w-5 h-5" />
            I've Paid — Confirm Now
          </a>
          <p className="text-xs text-zinc-600 text-center">or</p>
          <WhatsAppButton />
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Pricing() {
  const [, setLocation] = useLocation();
  const [selectedPlan, setSelectedPlan] = useState<typeof plans[0] | null>(null);

  return (
    <div className="min-h-screen bg-black text-white">

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Header */}
        <header className="flex items-center gap-4 mb-16">
          <button
            onClick={() => setLocation("/")}
            data-testid="back-btn"
            className="w-10 h-10 rounded-xl bg-zinc-900 border border-white/10 flex items-center justify-center hover:bg-zinc-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <Zap className="text-black w-4 h-4" />
            </div>
            <span className="font-extrabold text-lg">ContentForge AI</span>
          </div>
        </header>

        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-full text-sm font-semibold text-zinc-400 mb-6">
            <Sparkles className="w-4 h-4 text-yellow-400" />
            Simple, transparent pricing
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-4">
            Ready To Sell This?
          </h1>
          <p className="text-zinc-400 text-xl max-w-xl mx-auto leading-relaxed">
            Pick a plan, scan the QR to pay, and we'll activate your account on WhatsApp within minutes.
          </p>
        </motion.div>

        {/* Plans */}
        <div className="grid md:grid-cols-2 gap-6 mb-16">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              data-testid={`plan-card-${plan.id}`}
              className={`relative rounded-3xl p-8 border flex flex-col ${
                plan.highlight
                  ? "bg-gradient-to-b from-[#6c47ff]/10 to-black border-[#6c47ff]/40"
                  : "bg-zinc-950 border-white/10"
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-[#6c47ff] text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="mb-6">
                <p className="text-zinc-500 font-semibold uppercase tracking-widest text-xs mb-2">
                  {plan.name} Package
                </p>
                <div className="flex items-end gap-1 mb-3">
                  <span className="text-5xl font-extrabold">{plan.price}</span>
                  <span className="text-zinc-500 font-medium pb-1">{plan.period}</span>
                </div>
                <p className="text-zinc-400 text-sm leading-relaxed">{plan.description}</p>
              </div>

              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-center gap-3 text-sm text-zinc-300">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
                      plan.highlight ? "bg-[#6c47ff]/20 text-[#a78bfa]" : "bg-white/10 text-white"
                    }`}>
                      <Check className="w-3 h-3" />
                    </div>
                    {feat}
                  </li>
                ))}
              </ul>

              <button
                onClick={() => setSelectedPlan(plan)}
                data-testid={`pay-btn-${plan.id}`}
                className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] ${
                  plan.highlight
                    ? "bg-[#6c47ff] hover:bg-[#7c5cff] text-white shadow-[0_0_30px_rgba(108,71,255,0.3)]"
                    : "bg-white text-black hover:bg-zinc-100"
                }`}
              >
                <QrCode className="w-5 h-5" />
                Pay with PhonePe
              </button>
            </motion.div>
          ))}
        </div>

        {/* How it works */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-zinc-950 border border-white/10 rounded-3xl p-8 mb-16"
        >
          <h2 className="text-2xl font-extrabold mb-8 text-center">How to Get Started</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { step: "01", title: "Choose a plan", desc: "Pick Starter or Agency based on your needs.", icon: Sparkles },
              { step: "02", title: "Scan & Pay", desc: "Scan the PhonePe QR code and complete UPI payment.", icon: QrCode },
              { step: "03", title: "WhatsApp us", desc: "Send your payment screenshot on WhatsApp. We activate within minutes.", icon: MessageCircle },
            ].map(({ step, title, desc, icon: Icon }) => (
              <div key={step} className="flex flex-col items-center text-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                  <Icon className="w-6 h-6 text-zinc-400" />
                </div>
                <span className="text-5xl font-black text-zinc-800">{step}</span>
                <h3 className="font-bold text-lg -mt-2">{title}</h3>
                <p className="text-zinc-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* WhatsApp CTA banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-gradient-to-r from-[#25D366]/10 to-[#128C7E]/10 border border-[#25D366]/20 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6"
          data-testid="whatsapp-cta-banner"
        >
          <div>
            <h3 className="text-2xl font-extrabold mb-2">Have questions first?</h3>
            <p className="text-zinc-400">Chat with us directly on WhatsApp. We typically reply within minutes.</p>
          </div>
          <div className="flex-shrink-0">
            <WhatsAppButton />
          </div>
        </motion.div>

        <footer className="py-10 text-center text-zinc-700 text-sm font-medium">
          Built with AI Automation • ContentForge AI
        </footer>
      </div>

      {/* QR Modal */}
      <AnimatePresence>
        {selectedPlan && (
          <QRModal plan={selectedPlan} onClose={() => setSelectedPlan(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
