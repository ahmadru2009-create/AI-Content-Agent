import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import {
  Wand2, MessageSquare, Youtube, FileText, CalendarDays, Mic2, Hash, Repeat,
  ArrowRight, Sparkles, Zap, QrCode, Quote, Star, ShieldCheck, Zap as ZapIcon, Headphones,
  ChevronDown, Phone,
} from "lucide-react";
import { QRPaymentModal, type Plan } from "../components/QRPaymentModal";
import { PLAN_PRICES, PLAN_LABELS } from "../lib/subscription";
import { AuthNav } from "../components/AuthNav";
import { Footer } from "../components/Footer";

// ─── Data ─────────────────────────────────────────────────────────────────────
const features = [
  { name: "AI Content Generation", icon: Wand2,         route: "/generate",               color: "text-white",        bg: "bg-white/10"         },
  { name: "Social Media Captions", icon: MessageSquare,  route: "/tools?tab=captions",    color: "text-pink-400",     bg: "bg-pink-500/10"      },
  { name: "YouTube Scripts",       icon: Youtube,        route: "/tools?tab=youtube",     color: "text-red-400",      bg: "bg-red-500/10"       },
  { name: "SEO Blog Writer",       icon: FileText,       route: "/tools?tab=seo-blog",    color: "text-green-400",    bg: "bg-green-500/10"     },
  { name: "Content Calendar",      icon: CalendarDays,   route: "/tools?tab=calendar",    color: "text-blue-400",     bg: "bg-blue-500/10"      },
  { name: "Brand Voice System",    icon: Mic2,           route: "/tools?tab=brand-voice", color: "text-violet-400",   bg: "bg-violet-500/10"    },
  { name: "Hashtag Generator",     icon: Hash,           route: "/tools?tab=hashtags",    color: "text-amber-400",    bg: "bg-amber-500/10"     },
  { name: "Repurposing Engine",    icon: Repeat,         route: "/tools?tab=repurpose",   color: "text-cyan-400",     bg: "bg-cyan-500/10"      },
];

const workflow = [
  "Client enters business details",
  "AI analyzes audience & goals",
  "Agent creates content strategy",
  "Content generated automatically",
  "Posts scheduled for publishing",
];

// Single source of truth — pricing comes from subscription.ts
const PLANS: Plan[] = [
  { id: "starter", name: PLAN_LABELS.starter, price: PLAN_PRICES.starter, period: "/month" },
  { id: "pro",     name: PLAN_LABELS.pro,     price: PLAN_PRICES.pro,     period: "/month" },
  { id: "agency",  name: PLAN_LABELS.agency,  price: PLAN_PRICES.agency,  period: "/month" },
];

const testimonials = [
  {
    name: "Riya Sharma",
    role: "Instagram Creator · 42k followers",
    avatar: "RS",
    color: "from-pink-500/20 to-purple-500/10",
    border: "border-pink-500/20",
    text: "ContentForge AI literally saved my content strategy. I used to spend 4–5 hours writing captions. Now I generate a whole month of content in under 30 minutes. The AI understands my niche perfectly.",
    rating: 5,
    plan: "Pro Plan",
  },
  {
    name: "Arjun Mehta",
    role: "Digital Marketing Agency Owner",
    avatar: "AM",
    color: "from-blue-500/20 to-cyan-500/10",
    border: "border-blue-500/20",
    text: "I run campaigns for 6 clients simultaneously. The Agency plan is insane value at ₹999. I generate SEO blogs, captions, hashtags, and scripts all in one place. Mohammad activated my account within an hour.",
    rating: 5,
    plan: "Agency Plan",
  },
  {
    name: "Sneha Patil",
    role: "Fitness Coach · Mumbai",
    avatar: "SP",
    color: "from-green-500/20 to-emerald-500/10",
    border: "border-green-500/20",
    text: "I was skeptical at first but the free trial convinced me immediately. The captions it generates match my brand voice exactly. Upgraded to Starter same day. Best ₹199 I've ever spent.",
    rating: 5,
    plan: "Starter Plan",
  },
];

const trustBadges = [
  { icon: ZapIcon,      label: "Same-Day Activation",  sub: "Account live within hours"   },
  { icon: ShieldCheck,  label: "Secure UPI Payments",  sub: "PhonePe · 100% safe"         },
  { icon: Headphones,   label: "Dedicated Support",    sub: "WhatsApp response < 3 min"   },
];

const faqs = [
  {
    q: "What is ContentForge AI?",
    a: "ContentForge AI is an AI-powered content generation platform built for Indian creators, marketers, and agencies. It generates social media captions, YouTube scripts, SEO blog posts, content calendars, hashtags, brand voice guides, and repurposed content — all powered by GPT.",
  },
  {
    q: "How does the free plan work?",
    a: "The free plan gives you 1 AI generation of social media captions with no signup required. It's designed so you can experience the quality of our output before deciding to upgrade. Free generations are capped per browser and cannot be bypassed.",
  },
  {
    q: "How do I pay? What payment methods are accepted?",
    a: "We accept payment via PhonePe, GPay, Paytm, and any UPI app. After paying, you submit your UTR/transaction ID (and optionally a screenshot) on our Confirm page. We verify and activate your account on WhatsApp — usually within the hour.",
  },
  {
    q: "How long does account activation take?",
    a: "Most accounts are activated within 1–2 hours of payment submission, between 9 AM and 9 PM IST on all days. If you haven't heard from us after 3 hours, WhatsApp us directly at +91 97602 31977.",
  },
  {
    q: "Which AI tools are included in each plan?",
    a: "Free: Social Captions only (1 generation). Starter (₹199): Captions, Hashtag Generator, Content Calendar. Pro (₹499): Starter tools + YouTube Scripts, Brand Voice, Repurposing Engine. Agency (₹999): All tools including SEO Blog Writer, with unlimited monthly generations.",
  },
  {
    q: "Do I own the content that ContentForge AI generates?",
    a: "Yes — 100%. Any content generated by ContentForge AI belongs to you. You can publish, sell, or use it commercially without attribution. We claim no rights over your outputs.",
  },
  {
    q: "Do subscriptions auto-renew?",
    a: "No. ContentForge AI subscriptions do not auto-renew. Each month you choose whether to renew via UPI. We'll remind you on WhatsApp before your plan expires. There are no surprise charges.",
  },
  {
    q: "Can I get a refund?",
    a: "We offer a 48-hour refund window if your account was never activated or you haven't used any generation. After activation, refunds are generally not available for digital services. Technical failures on our end are always eligible. See our full Refund Policy for details.",
  },
];

const fadeIn    = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6 } } };
const staggered = { hidden: { opacity: 0 },        visible: { opacity: 1, transition: { staggerChildren: 0.1 } } };

// ─── Testimonials ──────────────────────────────────────────────────────────────
function TestimonialsSection() {
  return (
    <section className="py-24">
      <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={staggered}>
        <motion.div variants={fadeIn} className="text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full text-xs font-bold text-zinc-500 uppercase tracking-wider mb-5">
            Customer Stories
          </div>
          <h3 className="text-4xl md:text-5xl font-extrabold tracking-tight">
            Creators Love ContentForge AI
          </h3>
          <p className="text-zinc-500 mt-4 text-lg font-medium max-w-lg mx-auto">
            Real results from real users across India
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <motion.div key={t.name} variants={fadeIn} whileHover={{ y: -4 }}
              className={`relative bg-zinc-950 border ${t.border} rounded-3xl p-7 flex flex-col gap-5 transition-all`}>
              {/* Subtle gradient glow */}
              <div className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${t.color} opacity-30 pointer-events-none`} />

              <div className="relative">
                {/* Stars */}
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>

                {/* Quote */}
                <Quote className="w-5 h-5 text-white/10 mb-3" />
                <p className="text-zinc-300 leading-relaxed text-[15px] font-medium">
                  "{t.text}"
                </p>
              </div>

              {/* Author */}
              <div className="relative flex items-center gap-3 pt-4 border-t border-white/5 mt-auto">
                <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-extrabold text-zinc-400 flex-shrink-0">
                  {t.avatar}
                </div>
                <div>
                  <p className="text-white font-bold text-sm">{t.name}</p>
                  <p className="text-zinc-600 text-xs font-medium">{t.role}</p>
                </div>
                <div className="ml-auto">
                  <span className="text-xs font-bold text-zinc-600 bg-white/5 px-2.5 py-1 rounded-full border border-white/5">{t.plan}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

// ─── FAQ Section ───────────────────────────────────────────────────────────────
function FAQSection() {
  const [open, setOpen] = useState<number | null>(null);
  const [, setLocation] = useLocation();
  return (
    <section className="py-24">
      <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-60px" }} variants={staggered}>
        <motion.div variants={fadeIn} className="text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full text-xs font-bold text-zinc-500 uppercase tracking-wider mb-5">
            FAQ
          </div>
          <h3 className="text-4xl md:text-5xl font-extrabold tracking-tight">Frequently Asked Questions</h3>
          <p className="text-zinc-500 mt-4 text-lg font-medium max-w-lg mx-auto">
            Everything you need to know before getting started.
          </p>
        </motion.div>

        <div className="max-w-2xl mx-auto space-y-3">
          {faqs.map((item, i) => (
            <motion.div key={i} variants={fadeIn}
              className="bg-zinc-950 border border-white/8 rounded-2xl overflow-hidden">
              <button onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between px-6 py-5 text-left gap-4">
                <span className="font-semibold text-white text-[15px]">{item.q}</span>
                <ChevronDown className={`w-5 h-5 text-zinc-500 flex-shrink-0 transition-transform duration-200 ${open === i ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden">
                    <p className="px-6 pb-5 text-zinc-400 text-sm leading-relaxed">{item.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        <motion.div variants={fadeIn} className="text-center mt-10">
          <p className="text-zinc-500 text-sm">Still have questions?{" "}
            <button onClick={() => setLocation("/contact")} className="text-violet-400 hover:text-violet-300 font-semibold underline">
              Contact us
            </button>{" "}or WhatsApp us at{" "}
            <a href="https://wa.me/919760231977" target="_blank" rel="noopener noreferrer" className="text-[#25D366] hover:underline font-semibold">
              +91 97602 31977
            </a>
          </p>
        </motion.div>
      </motion.div>
    </section>
  );
}

// ─── Trust Badges ──────────────────────────────────────────────────────────────
function TrustBadges() {
  return (
    <div className="grid grid-cols-3 gap-3 mb-8">
      {trustBadges.map(({ icon: Icon, label, sub }) => (
        <div key={label} className="flex flex-col items-center gap-2 bg-white/3 border border-white/8 rounded-2xl p-4 text-center">
          <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center">
            <Icon className="w-4 h-4 text-zinc-400" />
          </div>
          <div>
            <p className="text-white text-xs font-bold leading-tight">{label}</p>
            <p className="text-zinc-600 text-[10px] font-medium mt-0.5">{sub}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Team Section ──────────────────────────────────────────────────────────────
const TEAM = [
  {
    name: "Mohammad Ahmad",
    role: "Founder & Creator",
    roleTag: "Founder · Content AI",
    photo: "/founder.jpg",
    photoAlt: "Mohammad Ahmad — Founder, ContentForge AI",
    glowFrom: "from-violet-500/40",
    glowTo: "to-blue-500/20",
    ambientFrom: "from-violet-500/15",
    ambientTo: "to-blue-500/10",
    bio: "Passionate about empowering Indian creators with AI-driven content tools. Built ContentForge AI from the ground up to solve real content bottlenecks faced by agencies and solo creators.",
    quote: "Building AI-powered tools that help creators, agencies, and businesses generate high-quality content faster and more efficiently.",
    phone: "8368376724",
    waLink: `https://wa.me/918368376724?text=${encodeURIComponent("Hi Mohammad! I'd love to learn more about ContentForge AI.")}`,
    waLabel: "Chat with Mohammad",
    stats: [
      { label: "AI Tools Built",  value: "7 tools"           },
      { label: "Response Time",   value: "WhatsApp, < 3 min" },
      { label: "Activation",      value: "Same day"           },
    ],
  },
  {
    name: "ER. Mohd Dawood",
    role: "Technical Co-Founder & Lead Developer",
    roleTag: "Tech Lead · Full Stack AI",
    photo: "/mamu.png",
    photoAlt: "ER. Mohd Dawood — Technical Co-Founder, ContentForge AI",
    glowFrom: "from-blue-500/40",
    glowTo: "to-cyan-500/20",
    ambientFrom: "from-blue-500/15",
    ambientTo: "to-cyan-500/10",
    bio: "Engineering-grade thinker who architects the AI infrastructure behind every ContentForge tool. Brings together full-stack expertise and AI engineering to deliver reliable, scalable systems.",
    quote: "Great software isn't just code — it's a system that silently works harder so the user never has to.",
    waLink: `https://wa.me/919760231977?text=${encodeURIComponent("Hi! I'd like to connect with the ContentForge AI team.")}`,
    waLabel: "Chat with Dawood",
    stats: [
      { label: "Stack",       value: "Full Stack + AI"  },
      { label: "Specialty",   value: "Systems & Scale"  },
      { label: "Background",  value: "Engineering (ER.)" },
    ],
  },
];

const WA_ICON = (
  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white flex-shrink-0">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

function TeamMemberCard({ member, index }: { member: typeof TEAM[0]; index: number }) {
  return (
    <motion.div variants={fadeIn} className="flex flex-col gap-6">
      {/* Profile card */}
      <div className="relative">
        <div className={`absolute inset-0 rounded-[2.5rem] bg-gradient-to-br ${member.ambientFrom} ${member.ambientTo} blur-2xl scale-110 pointer-events-none`} />
        <div className="relative bg-zinc-950 border border-white/10 rounded-[2.5rem] p-8 shadow-2xl">
          {/* Avatar */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className={`absolute -inset-1 rounded-full bg-gradient-to-br ${member.glowFrom} via-white/10 ${member.glowTo} blur-sm`} />
              <div className="relative w-28 h-28 rounded-full overflow-hidden border-2 border-white/15 shadow-[0_8px_40px_rgba(0,0,0,0.6)]">
                <img
                  src={member.photo}
                  alt={member.photoAlt}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="absolute bottom-1 right-1 w-5 h-5 bg-green-400 rounded-full border-2 border-zinc-950 shadow-sm" />
            </div>
          </div>

          {/* Name & role */}
          <div className="text-center mb-6">
            <h4 className="text-xl font-extrabold text-white mb-1">{member.name}</h4>
            <p className="text-zinc-500 text-sm font-medium">{member.roleTag}</p>
            {member.phone && (
              <a
                href={`tel:+91${member.phone}`}
                className="inline-flex items-center gap-1.5 mt-2 text-zinc-400 hover:text-white text-sm font-semibold transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                +91 {member.phone.replace(/(\d{5})(\d{5})/, "$1 $2")}
              </a>
            )}
          </div>

          <div className="h-px bg-white/5 mb-5" />

          {/* Stats */}
          <div className="space-y-3">
            {member.stats.map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between text-sm">
                <span className="text-zinc-600 font-medium">{label}</span>
                <span className="text-zinc-300 font-semibold">{value}</span>
              </div>
            ))}
          </div>

          {/* Availability badge */}
          <div className="mt-5 bg-green-500/10 border border-green-500/20 rounded-2xl px-4 py-3 flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-green-400 flex-shrink-0 animate-pulse" />
            <span className="text-green-400 text-xs font-bold">Currently active</span>
          </div>
        </div>
      </div>

      {/* Text content below card */}
      <div>
        <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-1">{index === 0 ? "Founder" : "Co-Founder"}</p>
        <h3 className="text-2xl font-extrabold tracking-tight leading-tight mb-1">{member.name}</h3>
        <p className="text-zinc-400 text-sm font-bold uppercase tracking-wider mb-4">{member.role}</p>

        <p className="text-zinc-400 text-sm leading-relaxed mb-5">{member.bio}</p>

        {/* Quote */}
        <div className="relative pl-5 border-l-2 border-white/20 mb-6">
          <Quote className="absolute -left-3 -top-1 w-5 h-5 text-white/15" />
          <p className="text-zinc-300 text-sm leading-relaxed font-medium italic">"{member.quote}"</p>
        </div>

        {/* Contact actions */}
        <div className="flex flex-wrap gap-3">
          <motion.a
            href={member.waLink}
            target="_blank" rel="noopener noreferrer"
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-2.5 bg-[#25D366] hover:bg-[#20bd5a] text-white px-5 py-3 rounded-2xl font-bold transition-colors text-sm"
          >
            {WA_ICON}
            {member.waLabel}
          </motion.a>

          {member.phone && (
            <motion.a
              href={`tel:+91${member.phone}`}
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-2 border border-white/15 hover:bg-white/5 text-zinc-300 hover:text-white px-5 py-3 rounded-2xl font-bold transition-colors text-sm"
            >
              <Phone className="w-4 h-4" />
              Call / SMS
            </motion.a>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function FounderSection() {
  return (
    <section className="py-24">
      <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={staggered}>
        {/* Section label */}
        <motion.div variants={fadeIn} className="flex items-center gap-3 mb-4">
          <div className="h-px flex-1 bg-white/10 max-w-[60px]" />
          <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">Behind the product</span>
        </motion.div>
        <motion.div variants={fadeIn} className="mb-12">
          <h3 className="text-4xl md:text-5xl font-extrabold tracking-tight">Meet the Team</h3>
          <p className="text-zinc-500 mt-3 text-lg font-medium">The people building ContentForge AI for Indian creators.</p>
        </motion.div>

        {/* Two equal team cards */}
        <div className="grid md:grid-cols-2 gap-10 lg:gap-14">
          {TEAM.map((member, i) => (
            <TeamMemberCard key={member.name} member={member} index={i} />
          ))}
        </div>
      </motion.div>
    </section>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function Home() {
  const [, setLocation] = useLocation();
  const pricingRef = useRef<HTMLElement>(null);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);

  const scrollToPricing = () => pricingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const navigate = (route: string) => {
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
          <div className="flex items-center gap-3">
            <motion.button onClick={scrollToPricing} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
              className="hidden sm:flex bg-white text-black px-5 py-2.5 rounded-full font-bold text-sm shadow-[0_0_20px_rgba(255,255,255,0.2)]">
              View Pricing
            </motion.button>
            <AuthNav />
          </div>
        </header>

        {/* Hero */}
        <section className="grid lg:grid-cols-2 gap-16 py-24 items-center">
          <motion.div initial="hidden" animate="visible" variants={staggered}>
            <motion.h2 variants={fadeIn} className="text-4xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.1] tracking-tight">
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
                  <div className="w-3 h-3 rounded-full bg-red-500/80" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                  <div className="w-3 h-3 rounded-full bg-green-500/80" />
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

        {/* Core Features */}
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
                  <motion.button key={index} variants={fadeIn} onClick={() => navigate(feature.route)}
                    whileHover={{ y: -4, scale: 1.02 }} whileTap={{ scale: 0.97 }}
                    className="group bg-zinc-950 border border-white/5 rounded-3xl p-8 hover:border-white/20 hover:bg-zinc-900 transition-all duration-300 relative overflow-hidden text-left">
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

        {/* How it works */}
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

        {/* Testimonials */}
        <TestimonialsSection />

        {/* Founder */}
        <FounderSection />

        {/* FAQ */}
        <FAQSection />

        {/* Pricing CTA */}
        <section ref={pricingRef} id="pricing" className="py-24 scroll-mt-8">
          <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}
            className="bg-gradient-to-br from-zinc-900 to-black rounded-[3rem] p-10 md:p-16 border border-white/10 relative overflow-hidden">
            <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-white/5 blur-3xl rounded-full" />
            <div className="grid lg:grid-cols-2 gap-12 items-start relative z-10">
              <div>
                <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full text-xs font-bold text-zinc-400 uppercase tracking-wider mb-6">
                  Simple, transparent pricing
                </div>
                <h3 className="text-5xl md:text-6xl font-extrabold leading-tight tracking-tight mb-6">
                  Choose a Plan,<br />Start Today
                </h3>
                <p className="text-zinc-400 text-lg leading-relaxed max-w-md font-medium mb-10">
                  Pay once via PhonePe UPI. Mohammad activates your account on WhatsApp within minutes.
                </p>

                {/* Trust badges — left side on desktop */}
                <TrustBadges />

                <div className="flex flex-col sm:flex-row gap-3">
                  <motion.button onClick={() => setLocation("/pricing")} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
                    className="bg-white text-black px-8 py-4 rounded-2xl font-bold text-base">
                    See Full Details →
                  </motion.button>
                  <motion.button onClick={() => setLocation("/tools")} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
                    className="border border-white/20 px-8 py-4 rounded-2xl font-bold text-base hover:bg-white/5 transition-colors">
                    Try Free First
                  </motion.button>
                </div>
              </div>

              {/* Plan cards — sourced from subscription.ts */}
              <div className="space-y-4 lg:pt-2">
                {PLANS.map((plan, i) => {
                  const styles = [
                    { border: "border-blue-500/20 hover:border-blue-500/40",    badge: "bg-blue-500/10 text-blue-400 border border-blue-500/20"    },
                    { border: "border-violet-500/30 hover:border-violet-500/50", badge: "bg-violet-500/10 text-violet-400 border border-violet-500/20" },
                    { border: "border-amber-500/20 hover:border-amber-500/40",  badge: "bg-amber-500/10 text-amber-400 border border-amber-500/20"  },
                  ];
                  const limits = ["30 gen/month", "200 gen/month", "Unlimited gen"];
                  const s = styles[i];
                  return (
                    <motion.button key={plan.id} onClick={() => setSelectedPlan(plan)}
                      whileHover={{ scale: 1.015, x: 4 }} whileTap={{ scale: 0.99 }}
                      className={`w-full bg-black/60 p-6 rounded-3xl border transition-all flex items-center justify-between group text-left ${s.border}`}>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-white font-bold text-lg">{plan.name}</p>
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${s.badge}`}>{limits[i]}</span>
                        </div>
                        <p className="text-zinc-500 text-sm font-medium">Tap to pay via UPI →</p>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <span className="text-2xl font-extrabold text-white">{plan.price}<span className="text-zinc-500 text-sm font-medium">/mo</span></span>
                        <div className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white group-hover:text-black transition-all duration-200">
                          <QrCode className="w-4 h-4" />
                        </div>
                      </div>
                    </motion.button>
                  );
                })}

                {/* Free plan note */}
                <div className="flex items-center gap-3 px-2 pt-1">
                  <div className="h-px flex-1 bg-white/5" />
                  <button onClick={() => setLocation("/tools")} className="text-xs text-zinc-600 hover:text-zinc-400 font-medium transition-colors whitespace-nowrap">
                    Or try 1 generation free — no signup →
                  </button>
                  <div className="h-px flex-1 bg-white/5" />
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        <Footer />
      </div>

      <QRPaymentModal plan={selectedPlan} onClose={() => setSelectedPlan(null)} navigate={setLocation} />
    </div>
  );
}
