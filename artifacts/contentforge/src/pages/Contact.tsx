import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Zap, MessageCircle, Mail, Send, CheckCircle2, Loader2, Clock } from "lucide-react";
import { Footer } from "../components/Footer";

const WHATSAPP = "919760231977";
const CONTACT_EMAIL = "support@contentforgeai.com";

const SUBJECTS = [
  "General Inquiry",
  "Technical Support",
  "Billing / Payment",
  "Refund Request",
  "Feature Request",
  "Account Issue",
  "Other",
];

export default function Contact() {
  const [, setLocation] = useLocation();
  const [form, setForm] = useState({ name: "", email: "", subject: SUBJECTS[0]!, message: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Please fill in all fields."); return;
    }
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json() as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Failed to send");
      setSuccess(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full bg-zinc-900 border border-white/10 focus:border-violet-500/50 rounded-xl px-4 py-3 text-white text-sm placeholder:text-zinc-600 focus:outline-none transition-colors";

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <div className="max-w-4xl mx-auto px-6 py-10 flex-1 w-full">
        <header className="flex items-center gap-4 mb-12">
          <button onClick={() => setLocation("/")} className="w-10 h-10 rounded-xl bg-zinc-900 border border-white/10 flex items-center justify-center hover:bg-zinc-800 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <Zap className="text-black w-4 h-4" />
            </div>
            <span className="font-extrabold text-lg">ContentForge AI</span>
          </div>
        </header>

        <div className="mb-10 text-center">
          <h1 className="text-4xl font-extrabold tracking-tight mb-3">We're here to help</h1>
          <p className="text-zinc-400 text-lg max-w-lg mx-auto">Reach us via WhatsApp for the fastest response, or fill out the form below.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-10">
          {/* WhatsApp — primary */}
          <a href={`https://wa.me/${WHATSAPP}?text=Hi! I need help with ContentForge AI.`}
            target="_blank" rel="noopener noreferrer"
            className="flex items-start gap-4 bg-[#25D366]/8 border border-[#25D366]/25 hover:bg-[#25D366]/15 rounded-2xl p-6 transition-colors group">
            <div className="w-12 h-12 bg-[#25D366]/15 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:bg-[#25D366]/25 transition-colors">
              <MessageCircle className="w-6 h-6 text-[#25D366]" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-white">WhatsApp Support</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#25D366]/15 text-[#25D366] border border-[#25D366]/20">FASTEST</span>
              </div>
              <p className="text-zinc-400 text-sm">+91 97602 31977</p>
              <div className="flex items-center gap-1.5 mt-2">
                <Clock className="w-3.5 h-3.5 text-zinc-600" />
                <span className="text-xs text-zinc-600">Usually responds in under 3 minutes, 9am–9pm IST</span>
              </div>
            </div>
          </a>

          {/* Email */}
          <a href={`mailto:${CONTACT_EMAIL}`}
            className="flex items-start gap-4 bg-white/3 border border-white/10 hover:border-white/20 rounded-2xl p-6 transition-colors group">
            <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:bg-white/10 transition-colors">
              <Mail className="w-6 h-6 text-zinc-300" />
            </div>
            <div>
              <span className="font-bold text-white block mb-1">Email Support</span>
              <p className="text-zinc-400 text-sm">{CONTACT_EMAIL}</p>
              <div className="flex items-center gap-1.5 mt-2">
                <Clock className="w-3.5 h-3.5 text-zinc-600" />
                <span className="text-xs text-zinc-600">Response within 24 hours on business days</span>
              </div>
            </div>
          </a>
        </div>

        {/* Contact form */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-950 border border-white/10 rounded-3xl p-8">
          <h2 className="text-xl font-extrabold mb-6">Send us a message</h2>

          {success ? (
            <div className="flex flex-col items-center justify-center py-10 text-center gap-4">
              <div className="w-16 h-16 bg-green-500/10 border border-green-500/20 rounded-2xl flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-green-400" />
              </div>
              <h3 className="font-extrabold text-xl">Message sent!</h3>
              <p className="text-zinc-400 max-w-sm">We've received your message and will reply to {form.email} within 24 hours. For urgent help, WhatsApp us.</p>
              <button onClick={() => setLocation("/")}
                className="mt-2 bg-white text-black px-6 py-3 rounded-xl font-bold text-sm hover:bg-zinc-100 transition-colors">
                Back to Home
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => void submit(e)} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block mb-2">Your Name *</label>
                  <input value={form.name} onChange={set("name")} type="text" placeholder="Priya Sharma" className={inputClass} required />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block mb-2">Email Address *</label>
                  <input value={form.email} onChange={set("email")} type="email" placeholder="you@example.com" className={inputClass} required />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block mb-2">Subject</label>
                <select value={form.subject} onChange={set("subject")}
                  className={`${inputClass} cursor-pointer`}>
                  {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block mb-2">Message *</label>
                <textarea value={form.message} onChange={set("message")} rows={5}
                  placeholder="Describe how we can help you…"
                  className={`${inputClass} resize-none`} required />
              </div>

              {error && <p className="text-red-400 text-sm font-medium">{error}</p>}

              <button type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 text-white py-3.5 rounded-xl font-bold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Sending…</> : <><Send className="w-4 h-4" />Send Message</>}
              </button>
            </form>
          )}
        </motion.div>
      </div>
      <Footer />
    </div>
  );
}
