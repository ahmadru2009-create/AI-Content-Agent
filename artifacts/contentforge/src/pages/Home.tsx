import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import {
  Wand2, MessageSquare, Youtube, FileText, CalendarDays, Mic2, Hash, Repeat,
  ArrowRight, Sparkles, Zap, QrCode,
} from "lucide-react";
import { QRPaymentModal, type Plan } from "../components/QRPaymentModal";

// Map feature names → /tools tab id (or /generate for the main one)
const features = [
  { name: "AI Content Generation", icon: Wand2,         route: "/generate",          color: "text-white",        bg: "bg-white/10"          },
  { name: "Social Media Captions", icon: MessageSquare,  route: "/tools?tab=captions",color: "text-pink-400",     bg: "bg-pink-500/10"       },
  { name: "YouTube Scripts",       icon: Youtube,        route: "/tools?tab=youtube", color: "text-red-400",      bg: "bg-red-500/10"        },
  { name: "SEO Blog Writer",       icon: FileText,       route: "/tools?tab=seo-blog",color: "text-green-400",    bg: "bg-green-500/10"      },
  { name: "Content Calendar",      icon: CalendarDays,   route: "/tools?tab=calendar",color: "text-blue-400",     bg: "bg-blue-500/10"       },
  { name: "Brand Voice System",    icon: Mic2,           route: "/tools?tab=brand-voice", color: "text-violet-400", bg: "bg-violet-500/10"  },
  { name: "Hashtag Generator",     icon: Hash,           route: "/tools?tab=hashtags",color: "text-amber-400",    bg: "bg-amber-500/10"      },
  { name: "Repurposing Engine",    icon: Repeat,         route: "/tools?tab=repurpose", color: "text-cyan-400",   bg: "bg-cyan-500/10"      },
];

const workflow = [
  "Client enters business details",
  "AI analyzes audience & goals",
  "Agent creates content strategy",
  "Content generated automatically",
  "Posts scheduled for publishing",
];

const PLANS: Plan[] = [
  { id: "starter", name: "Starter", price: "₹999",   period: "/month" },
  { id: "pro",     name: "Pro",     price: "₹1,999", period: "/month" },
  { id: "agency",  name: "Agency",  price: "₹2,999", period: "/month" },
];

const fadeIn    = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6 } } };
const staggered = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08 } } };

export default function Home() {
  const [, setLocation] = useLocation();
  const pricingRef = useRef<HTMLElement>(null);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);

  const scrollToPricing = () => pricingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const navigate = (route: string) => {
    // For routes with search params, use window.location since wouter doesn't handle ?tab=
    if (route.includes("?")) {
      window.location.href = route;
    } else {
      setLocation(route);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white selection:bg-white selection:text-black">
      <div className="max-w-7xl mx-auto px-6 font-sans">

        {/* Header */}
        <header className="flex justify-between items-center py-8 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
              <Zap className="text-black w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">ContentForge AI</h1>
              <p className="text-zinc-500 text-xs font-medium uppercase tracking-wider mt-0.5">AI-Powered Content Automation Agent</p>
            </div>
          </div>
          <motion.button onClick={scrollToPricing} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
            className="flex bg-white text-black px-5 py-2.5 rounded-full font-bold text-sm shadow-[0_0_20px_rgba(255,255,255,0.2)]">
            Launch Dashboard
          </motion.button>
        </header>

        {/* Hero */}
        <section className="grid lg:grid-cols-2 gap-16 py-24 items-center">
          <motion.div initial="hidden" animate="visible" variants={staggered}>
            <motion.h2 variants={fadeIn} className="text-6xl sm:text-7xl font-extrabold leading-[1.1] tracking-tight">
              Build Viral Content
              <span className="block text-zinc-500 mt-2">Automatically With AI</span>
            </motion.h2>
            <motion.p variants={fadeIn} className="text-zinc-400 text-xl mt-8 leading-relaxed max-w-lg font-medium">
              Generate captions, blogs, hooks, scripts, emails, SEO articles, and social media content instantly using one intelligent AI system.
            </motion.p>
            <motion.div variants={fadeIn} className="flex flex-wrap gap-4 mt-10">
              <motion.button onClick={() => setLocation("/generate")} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
                className="bg-white text-black px-8 py-4 rounded-2xl font-bold text-lg flex items-center gap-2 shadow-[0_0_30px_rgba(255,255,255,0.15)]">
                Start Free <ArrowRight className="w-5 h-5" />
              </motion.button>
              <motion.button onClick={scrollToPricing} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
                className="border border-white/20 px-8 py-4 rounded-2xl font-bold text-lg flex items-center gap-2 hover:bg-white/5 transition-colors">
                View Pricing
              </motion.button>
            </motion.div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.2, type: "spring", stiffness: 100 }}>
            <div className="relative bg-zinc-950/80 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-2xl">
              <div className="flex items-center gap-3 mb-8">
                <div className="flex space-x-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/80" /><div className="w-3 h-3 rounded-full bg-yellow-500/80" /><div className="w-3 h-3 rounded-full bg-green-500/80" />
                </div>
                <div className="text-xs font-mono text-zinc-500 bg-white/5 px-2 py-1 rounded-md">agent_session_active</div>
              </div>
              <div className="space-y-4">
                <div className="bg-zinc-900/50 p-5 rounded-2xl border border-white/5">
                  <p className="text-xs text-zinc-500 uppercase tracking-widest font-semibold mb-1">Business Niche</p>
                  <p className="font-semibold text-lg">Fitness Coaching</p>
                </div>
                <div className="bg-zinc-900/50 p-5 rounded-2xl border border-white/5">
                  <p className="text-xs text-zinc-500 uppercase tracking-widest font-semibold mb-1">Target Platform</p>
                  <p className="font-semibold text-lg">Instagram + TikTok</p>
                </div>
                <div className="bg-gradient-to-r from-zinc-900 to-zinc-800/50 p-5 rounded-2xl border border-zinc-700 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-3"><Sparkles className="w-5 h-5 text-yellow-500/50" /></div>
                  <p className="text-xs text-zinc-400 uppercase tracking-widest font-semibold mb-2">AI Generated Hook</p>
                  <p className="font-bold text-xl italic">"Nobody talks about this fat-loss mistake…"</p>
                </div>
                <motion.button onClick={() => setLocation("/generate")} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  className="w-full bg-white text-black mt-2 py-4 rounded-2xl font-bold text-lg shadow-lg group">
                  <span className="flex items-center justify-center gap-2">
                    <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />Generate 30 Days Of Content
                  </span>
                </motion.button>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Core Features — all 8 are now clickable */}
        <section className="py-24">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={staggered}>
            <motion.div variants={fadeIn} className="flex items-end justify-between mb-12">
              <h3 className="text-4xl md:text-5xl font-extrabold tracking-tight">Core Features</h3>
              <button onClick={() => setLocation("/tools")} className="hidden sm:flex items-center gap-2 text-sm font-semibold text-zinc-400 hover:text-white border border-white/10 px-4 py-2 rounded-xl transition-colors">
                Open All Tools <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <motion.button
                    key={index}
                    variants={fadeIn}
                    onClick={() => navigate(feature.route)}
                    whileHover={{ y: -4, scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="group bg-zinc-950 border border-white/5 rounded-3xl p-8 hover:border-white/20 hover:bg-zinc-900 transition-all duration-300 relative overflow-hidden text-left"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-white/3 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative">
                      <div className={`w-12 h-12 ${feature.bg} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                        <Icon className={`w-6 h-6 ${feature.color}`} />
                      </div>
                      <h4 className="font-bold text-xl mb-1">{feature.name}</h4>
                      <div className="flex items-center gap-1 text-xs text-zinc-600 group-hover:text-zinc-400 transition-colors font-medium mt-2">
                        Try it <ArrowRight className="w-3 h-3" />
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </section>

        {/* Workflow */}
        <section className="py-24">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={staggered}>
            <motion.h3 variants={fadeIn} className="text-4xl md:text-5xl font-extrabold mb-12 tracking-tight">How The AI Agent Works</motion.h3>
            <div className="grid md:grid-cols-5 gap-6">
              {workflow.map((step, index) => (
                <motion.div key={index} variants={fadeIn} whileHover={{ y: -4 }}
                  className="bg-zinc-950 rounded-3xl border border-white/5 hover:border-white/10 p-8 text-center relative group transition-all">
                  <div className="text-7xl font-black text-zinc-800/50 mb-6 group-hover:text-zinc-700 transition-colors">0{index + 1}</div>
                  <p className="text-zinc-300 font-medium text-lg">{step}</p>
                  {index < workflow.length - 1 && (
                    <div className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 z-10 text-zinc-700">
                      <ArrowRight className="w-6 h-6" />
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* Pricing CTA */}
        <section ref={pricingRef} id="pricing" className="py-24 scroll-mt-8">
          <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}
            className="bg-gradient-to-br from-zinc-900 to-black rounded-[3rem] p-10 md:p-16 border border-white/10 relative overflow-hidden">
            <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-white/5 blur-3xl rounded-full" />
            <div className="grid lg:grid-cols-2 gap-12 items-center relative z-10">
              <div>
                <h3 className="text-5xl md:text-6xl font-extrabold leading-tight tracking-tight">Ready To Sell This?</h3>
                <p className="text-zinc-400 mt-6 text-xl leading-relaxed max-w-md font-medium">
                  Use this AI system for agencies, creators, startups, coaches, and businesses that need content at scale.
                </p>
                <motion.button onClick={() => setLocation("/pricing")} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
                  className="mt-10 bg-white text-black px-8 py-4 rounded-2xl font-bold text-lg">
                  View Full Pricing
                </motion.button>
              </div>
              <div className="space-y-4">
                {PLANS.map((plan) => (
                  <motion.button key={plan.id} onClick={() => setSelectedPlan(plan)} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    className="w-full bg-black/60 p-7 rounded-3xl border border-white/10 hover:border-white/30 transition-colors flex items-center justify-between group text-left">
                    <div>
                      <p className="text-zinc-400 font-medium uppercase tracking-wider text-xs mb-1">{plan.name} Package</p>
                      <h4 className="text-3xl font-extrabold">{plan.price}<span className="text-base text-zinc-500 font-medium">{plan.period}</span></h4>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white group-hover:text-black transition-all duration-200">
                      <QrCode className="w-4 h-4" />
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        </section>

        <footer className="py-12 border-t border-white/10 text-zinc-600 text-center font-medium">
          Built with AI Automation • ContentForge AI
        </footer>
      </div>

      <QRPaymentModal plan={selectedPlan} onClose={() => setSelectedPlan(null)} navigate={setLocation} />
    </div>
  );
}
