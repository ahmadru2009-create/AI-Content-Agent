import { useState } from "react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import {
  Zap, ArrowLeft, Check, X, Sparkles, Crown, Rocket, Building2, Infinity as InfinityIcon,
} from "lucide-react";
import { QRPaymentModal, type Plan } from "../components/QRPaymentModal";
import { AuthNav } from "../components/AuthNav";
import { Footer } from "../components/Footer";

const WHATSAPP_NUMBER = "919760231977";
const WHATSAPP_MESSAGE = "Hi! I'm interested in ContentForge AI. Can you help me get started?";

const plans = [
  {
    id: "starter",
    name: "Starter",
    price: "₹199",
    period: "/month",
    description: "For solo creators just getting started.",
    icon: Rocket,
    color: "from-blue-500/10 to-transparent",
    border: "border-white/10",
    badge: null as string | null,
    badgeClass: "",
    buttonClass: "bg-white text-black hover:bg-zinc-100",
    highlight: false,
    features: [
      "30 generations/month",
      "Social Media Captions",
      "Hashtag Generator",
      "Basic Content Calendar",
      "Image Caption Tool (AI Vision)",
      "Email support",
    ],
    notIncluded: [
      "YouTube Scripts",
      "SEO Blog Writer",
      "Brand Voice System",
      "Repurposing Engine",
      "PDF Export",
      "Priority support",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: "₹499",
    period: "/month",
    description: "The most popular plan for serious creators.",
    icon: Crown,
    color: "from-violet-500/15 via-violet-500/5 to-transparent",
    border: "border-violet-500/50",
    badge: "Most Popular" as string | null,
    badgeClass: "bg-violet-600 text-white",
    buttonClass: "bg-gradient-to-r from-violet-600 to-violet-700 hover:from-violet-500 hover:to-violet-600 text-white shadow-[0_0_30px_rgba(139,92,246,0.4)]",
    highlight: true,
    features: [
      "200 generations/month",
      "Social Media Captions",
      "Hashtag Generator",
      "Content Calendar",
      "Image Caption Tool (AI Vision)",
      "YouTube Scripts",
      "Brand Voice System",
      "Repurposing Engine",
      "PDF Export",
      "Priority WhatsApp support",
    ],
    notIncluded: [
      "SEO Blog Writer",
    ],
  },
  {
    id: "agency",
    name: "Agency",
    price: "₹999",
    period: "/month",
    description: "For agencies managing content at scale.",
    icon: Building2,
    color: "from-amber-500/10 to-transparent",
    border: "border-amber-500/20",
    badge: "Best Value" as string | null,
    badgeClass: "bg-amber-500 text-black",
    buttonClass: "bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black shadow-[0_0_25px_rgba(245,158,11,0.3)]",
    highlight: false,
    features: [
      "Unlimited generations",
      "All 7 AI Tools unlocked",
      "Social Media Captions",
      "Hashtag Generator",
      "Content Calendar",
      "YouTube Scripts",
      "SEO Blog Writer",
      "Brand Voice System",
      "Repurposing Engine",
      "PDF Export",
      "Dedicated WhatsApp support",
    ],
    notIncluded: [] as string[],
  },
];

const comparisonFeatures = [
  { label: "Monthly generations",  free: "1 (total)",  starter: "30/month",  pro: "200/month",  agency: "Unlimited" },
  { label: "Social Captions",      free: true,          starter: true,         pro: true,          agency: true         },
  { label: "Hashtag Generator",    free: false,         starter: true,         pro: true,          agency: true         },
  { label: "Content Calendar",     free: false,         starter: "Basic",      pro: true,          agency: true         },
  { label: "Image Caption Tool",   free: false,         starter: true,         pro: true,          agency: true         },
  { label: "YouTube Scripts",      free: false,         starter: false,        pro: true,          agency: true         },
  { label: "Brand Voice System",   free: false,         starter: false,        pro: true,          agency: true         },
  { label: "Repurposing Engine",   free: false,         starter: false,        pro: true,          agency: true         },
  { label: "SEO Blog Writer",      free: false,         starter: false,        pro: false,         agency: true         },
  { label: "PDF Export",           free: false,         starter: false,        pro: true,          agency: true         },
  { label: "Watermark-free output",free: false,         starter: true,         pro: true,          agency: true         },
  { label: "Support",              free: "Community",   starter: "Email",      pro: "WhatsApp",    agency: "Dedicated"  },
];

function ComparisonCell({ value }: { value: boolean | string }) {
  if (typeof value === "string") {
    return <span className="text-sm font-semibold text-white">{value}</span>;
  }
  return value ? (
    <div className="w-6 h-6 rounded-full bg-green-500/15 flex items-center justify-center mx-auto">
      <Check className="w-3.5 h-3.5 text-green-400" />
    </div>
  ) : (
    <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center mx-auto">
      <X className="w-3 h-3 text-zinc-600" />
    </div>
  );
}

export default function Pricing() {
  const [, setLocation] = useLocation();
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);

  const openModal = (plan: (typeof plans)[0]) => {
    setSelectedPlan({ id: plan.id, name: plan.name, price: plan.price, period: plan.period });
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-6xl mx-auto px-6 py-8">

        {/* Header */}
        <header className="flex items-center justify-between gap-4 mb-16">
          <div className="flex items-center gap-4">
            <button onClick={() => setLocation("/")} data-testid="back-btn"
              className="w-10 h-10 rounded-xl bg-zinc-900 border border-white/10 flex items-center justify-center hover:bg-zinc-800 transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                <Zap className="text-black w-4 h-4" />
              </div>
              <span className="font-extrabold text-lg">ContentForge AI</span>
            </div>
          </div>
          <AuthNav />
        </header>

        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}
          className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 px-4 py-2 rounded-full text-sm font-semibold text-violet-300 mb-6">
            <Sparkles className="w-4 h-4" />
            Simple, transparent pricing
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-5 leading-tight">Choose Your Plan</h1>
          <p className="text-zinc-400 text-xl max-w-xl mx-auto leading-relaxed">
            Pay via PhonePe UPI. We activate your account on WhatsApp within minutes.
          </p>
        </motion.div>

        {/* Free plan banner */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05, duration: 0.4 }}
          className="bg-zinc-950 border border-white/10 rounded-2xl p-5 flex items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-zinc-800 rounded-xl flex items-center justify-center flex-shrink-0">
              <Zap className="w-5 h-5 text-zinc-400" />
            </div>
            <div>
              <p className="font-bold text-white">Free Plan — No credit card needed</p>
              <p className="text-zinc-500 text-sm">1 lifetime generation · Social Captions only · Watermarked output</p>
            </div>
          </div>
          <button onClick={() => setLocation("/tools")}
            className="flex-shrink-0 border border-white/10 hover:bg-white/5 px-4 py-2 rounded-xl text-sm font-bold transition-colors">
            Try Free →
          </button>
        </motion.div>

        {/* Plan Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-20">
          {plans.map((plan, i) => {
            const Icon = plan.icon;
            return (
              <motion.div key={plan.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 + 0.1, duration: 0.5 }}
                data-testid={`plan-card-${plan.id}`}
                className={`relative rounded-3xl border flex flex-col overflow-hidden ${plan.border} ${plan.highlight ? "shadow-[0_0_60px_rgba(139,92,246,0.2)] ring-1 ring-violet-500/30" : ""}`}>
                <div className={`absolute inset-0 bg-gradient-to-b ${plan.color} pointer-events-none`} />

                {plan.badge && (
                  <div className="absolute -top-px left-1/2 -translate-x-1/2">
                    <div className={`px-4 py-1.5 text-xs font-bold uppercase tracking-wider rounded-b-xl ${plan.badgeClass}`}>
                      {plan.badge}
                    </div>
                  </div>
                )}

                <div className="relative p-7 flex flex-col flex-1">
                  <div className="flex items-center gap-3 mb-5 mt-2">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${plan.id === "pro" ? "bg-violet-500/20" : plan.id === "agency" ? "bg-amber-500/20" : "bg-blue-500/20"}`}>
                      <Icon className={`w-5 h-5 ${plan.id === "pro" ? "text-violet-400" : plan.id === "agency" ? "text-amber-400" : "text-blue-400"}`} />
                    </div>
                    <p className="text-xs text-zinc-500 uppercase tracking-widest font-semibold">{plan.name}</p>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-end gap-1">
                      <span className="text-5xl font-extrabold tracking-tight">{plan.price}</span>
                      <span className="text-zinc-500 font-medium pb-1.5">{plan.period}</span>
                    </div>
                    <p className="text-zinc-500 text-sm mt-1.5">{plan.description}</p>
                  </div>

                  {/* Generation limit chip */}
                  <div className={`flex items-center gap-2 rounded-xl px-3 py-2 mb-5 text-sm font-semibold border ${plan.id === "agency" ? "bg-amber-500/10 border-amber-500/20 text-amber-400" : plan.id === "pro" ? "bg-violet-500/10 border-violet-500/20 text-violet-400" : "bg-blue-500/10 border-blue-500/20 text-blue-400"}`}>
                    {plan.id === "agency" ? <InfinityIcon className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                    {plan.id === "starter" ? "30 gen/month" : plan.id === "pro" ? "200 gen/month" : "Unlimited gen"}
                  </div>

                  <ul className="space-y-2.5 mb-6 flex-1">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-3 text-sm text-zinc-200">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${plan.id === "pro" ? "bg-violet-500/20" : plan.id === "agency" ? "bg-amber-500/20" : "bg-white/10"}`}>
                          <Check className={`w-3 h-3 ${plan.id === "pro" ? "text-violet-400" : plan.id === "agency" ? "text-amber-400" : "text-white"}`} />
                        </div>
                        {feat}
                      </li>
                    ))}
                    {plan.notIncluded.map((feat) => (
                      <li key={feat} className="flex items-center gap-3 text-sm text-zinc-600">
                        <div className="w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center flex-shrink-0">
                          <X className="w-3 h-3 text-zinc-600" />
                        </div>
                        {feat}
                      </li>
                    ))}
                  </ul>

                  <button onClick={() => openModal(plan)} data-testid={`pay-btn-${plan.id}`}
                    className={`w-full py-4 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${plan.buttonClass}`}>
                    <Icon className="w-4 h-4" />
                    Get {plan.name} — {plan.price}/mo
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Feature Comparison */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.55 }} className="mb-20">
          <h2 className="text-3xl font-extrabold text-center mb-10">Full Feature Comparison</h2>
          <div className="overflow-x-auto rounded-3xl border border-white/10">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left p-5 text-zinc-500 font-semibold text-sm w-[35%]">Feature</th>
                  <th className="p-4 text-center">
                    <div className="text-sm font-bold text-zinc-400">Free</div>
                    <div className="text-xs font-semibold mt-0.5 text-zinc-600">₹0</div>
                  </th>
                  {plans.map((p) => (
                    <th key={p.id} className="p-4 text-center">
                      <div className="text-sm font-bold text-white">{p.name}</div>
                      <div className={`text-xs font-semibold mt-0.5 ${p.id === "pro" ? "text-violet-400" : p.id === "agency" ? "text-amber-400" : "text-blue-400"}`}>{p.price}/mo</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparisonFeatures.map((row, i) => (
                  <tr key={row.label} className={`border-b border-white/5 ${i % 2 === 0 ? "bg-zinc-950/50" : ""}`}>
                    <td className="p-5 text-sm text-zinc-300 font-medium">{row.label}</td>
                    <td className="p-4 text-center"><ComparisonCell value={row.free} /></td>
                    <td className="p-4 text-center"><ComparisonCell value={row.starter} /></td>
                    <td className="p-4 text-center bg-violet-500/5"><ComparisonCell value={row.pro} /></td>
                    <td className="p-4 text-center"><ComparisonCell value={row.agency} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* How it works */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="bg-zinc-950 border border-white/10 rounded-3xl p-8 mb-16">
          <h2 className="text-2xl font-extrabold mb-8 text-center">How to Get Started</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { step: "01", title: "Choose a plan", desc: "Pick the plan that fits your content needs and budget." },
              { step: "02", title: "Scan & Pay", desc: "Scan the UPI QR code and complete payment instantly." },
              { step: "03", title: "Get Activated", desc: "Send your transaction ID. Account active within minutes." },
            ].map(({ step, title, desc }) => (
              <div key={step} className="flex flex-col items-center text-center gap-3">
                <span className="text-6xl font-black text-zinc-800">{step}</span>
                <h3 className="font-bold text-lg -mt-2">{title}</h3>
                <p className="text-zinc-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* WhatsApp CTA */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="bg-gradient-to-r from-[#25D366]/10 to-[#128C7E]/10 border border-[#25D366]/20 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 mb-10">
          <div>
            <h3 className="text-2xl font-extrabold mb-2">Have questions first?</h3>
            <p className="text-zinc-400">Chat with us directly. We typically reply within minutes.</p>
          </div>
          <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`}
            target="_blank" rel="noopener noreferrer" data-testid="whatsapp-cta-btn"
            className="flex-shrink-0 flex items-center gap-3 bg-[#25D366] hover:bg-[#20bd5a] text-white px-6 py-3.5 rounded-2xl font-bold transition-colors">
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white flex-shrink-0">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            Chat on WhatsApp
          </a>
        </motion.div>

      </div>

      <Footer />
      <QRPaymentModal plan={selectedPlan} onClose={() => setSelectedPlan(null)} navigate={setLocation} />
    </div>
  );
}
