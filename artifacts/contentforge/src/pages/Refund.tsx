import { useLocation } from "wouter";
import { ArrowLeft, Zap, CheckCircle2, XCircle, MessageCircle } from "lucide-react";
import { Footer } from "../components/Footer";

const CONTACT_EMAIL = "support@contentforgeai.com";
const WHATSAPP = "919760231977";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold text-white mb-4">{title}</h2>
      <div className="text-zinc-400 leading-relaxed space-y-3 text-[15px]">{children}</div>
    </section>
  );
}

export default function Refund() {
  const [, setLocation] = useLocation();
  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <div className="max-w-3xl mx-auto px-6 py-10 flex-1 w-full">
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

        <div className="mb-10">
          <h1 className="text-4xl font-extrabold tracking-tight mb-3">Refund Policy</h1>
          <p className="text-zinc-500 text-sm">Last updated: June 2025</p>
        </div>

        <div className="bg-zinc-950 border border-white/8 rounded-2xl p-6 mb-8 text-sm text-zinc-400">
          ContentForge AI is a digital subscription service. Because you receive immediate access to AI tools upon activation, our refund policy is necessarily limited. We are committed to being fair and resolving genuine issues promptly.
        </div>

        {/* Quick reference */}
        <div className="grid sm:grid-cols-2 gap-4 mb-10">
          <div className="bg-green-500/5 border border-green-500/20 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-5 h-5 text-green-400" />
              <span className="font-bold text-green-400">Eligible for Refund</span>
            </div>
            <ul className="text-zinc-400 text-sm space-y-1.5">
              <li>• Account not activated within 24 hours (our fault)</li>
              <li>• Technical failure preventing access to paid features</li>
              <li>• Duplicate payment charged in error</li>
              <li>• Request within 48 hours of payment, no tools used</li>
            </ul>
          </div>
          <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <XCircle className="w-5 h-5 text-red-400" />
              <span className="font-bold text-red-400">Not Eligible</span>
            </div>
            <ul className="text-zinc-400 text-sm space-y-1.5">
              <li>• Change of mind after activation</li>
              <li>• Dissatisfaction with AI output quality</li>
              <li>• Account banned for Terms violations</li>
              <li>• Requests made after 48 hours of activation</li>
            </ul>
          </div>
        </div>

        <Section title="1. General Policy">
          <p>ContentForge AI subscriptions are digital services delivered electronically. Once your account is activated and you have access to AI generation tools, the subscription is considered consumed and is generally non-refundable under Section 69 of the Consumer Protection Act 2019 (applicable to digital services).</p>
        </Section>

        <Section title="2. Refund Window">
          <p>We offer a <strong className="text-white">48-hour refund window</strong> from the time of payment for accounts that were not yet activated or where you have not used any AI generation tool. After 48 hours or after your first generation, refunds are not available except in cases of technical failure on our end.</p>
        </Section>

        <Section title="3. Technical Failures">
          <p>If a technical error on our platform causes you to lose a paid generation (e.g., server crash mid-generation), or prevents you from accessing features you're entitled to, we will:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Restore the lost generation to your account, or</li>
            <li>Issue a full or partial refund, at our discretion</li>
          </ul>
          <p>Please report technical issues within 7 days of occurrence with details (screenshot, date/time).</p>
        </Section>

        <Section title="4. How to Request a Refund">
          <p>Contact us within the applicable window via:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>WhatsApp: +91 97602 31977 (fastest response)</li>
            <li>Email: <a href={`mailto:${CONTACT_EMAIL}`} className="text-violet-400 hover:text-violet-300">{CONTACT_EMAIL}</a></li>
          </ul>
          <p>Include: your name, registered email, UPI transaction ID, the plan purchased, and a brief explanation. We aim to process valid refund requests within 3–5 business days.</p>
          <p><strong className="text-white">Refund method:</strong> Refunds are issued to your original UPI ID or bank account.</p>
        </Section>

        <Section title="5. Plan Cancellation">
          <p>ContentForge AI plans do not auto-renew — each month requires a new payment. There is nothing to "cancel". If you don't renew, your account simply reverts to the free tier at the end of your billing period.</p>
        </Section>

        <Section title="6. Contact">
          <p>For any refund or billing questions, we're here to help:</p>
        </Section>

        <a href={`https://wa.me/${WHATSAPP}?text=Hi! I have a refund request for my ContentForge AI subscription.`}
          target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-3 bg-[#25D366]/10 border border-[#25D366]/20 hover:bg-[#25D366]/20 rounded-2xl p-5 transition-colors mb-6">
          <MessageCircle className="w-6 h-6 text-[#25D366] flex-shrink-0" />
          <div>
            <p className="font-bold text-white">WhatsApp Support</p>
            <p className="text-sm text-zinc-400">+91 97602 31977 · Fastest response, usually under 3 minutes</p>
          </div>
        </a>
      </div>
      <Footer />
    </div>
  );
}
