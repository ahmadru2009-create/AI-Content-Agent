import { useLocation } from "wouter";
import { ArrowLeft, Zap } from "lucide-react";
import { Footer } from "../components/Footer";

const LAST_UPDATED = "June 2025";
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

export default function Privacy() {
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
          <h1 className="text-4xl font-extrabold tracking-tight mb-3">Privacy Policy</h1>
          <p className="text-zinc-500 text-sm">Last updated: {LAST_UPDATED}</p>
        </div>

        <div className="bg-zinc-950 border border-white/8 rounded-2xl p-6 mb-8 text-sm text-zinc-400">
          This Privacy Policy describes how ContentForge AI ("we", "us", or "our") collects, uses, and protects your information when you use our service at contentforgeai.com. By using ContentForge AI, you agree to the practices described below.
        </div>

        <Section title="1. Information We Collect">
          <p><strong className="text-white">Account information:</strong> When you sign up, we collect your name, email address, and authentication credentials through Clerk (our auth provider). Google OAuth users share their Google profile with Clerk.</p>
          <p><strong className="text-white">Payment information:</strong> When you purchase a plan, we collect your name, email, WhatsApp number, UPI transaction ID, and an optional payment screenshot. We do not store card numbers or bank credentials.</p>
          <p><strong className="text-white">Usage data:</strong> We track how many AI generations you've used (stored in your browser and our database) to enforce your plan limits. We log tool usage (captions, YouTube, SEO blog, etc.) for service improvement.</p>
          <p><strong className="text-white">Contact form:</strong> If you contact us, we store your name, email, subject, and message.</p>
          <p><strong className="text-white">Technical data:</strong> Server logs may include IP addresses, browser type, and pages visited. These are used only for security and debugging purposes.</p>
        </Section>

        <Section title="2. How We Use Your Information">
          <p>We use your information to:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Provide, operate, and improve ContentForge AI</li>
            <li>Process and verify your UPI payment and activate your subscription</li>
            <li>Enforce your plan's generation limits</li>
            <li>Notify you via WhatsApp when your account is activated</li>
            <li>Respond to your support requests</li>
            <li>Send service-related communications (not marketing spam)</li>
            <li>Detect and prevent abuse or fraudulent activity</li>
          </ul>
        </Section>

        <Section title="3. Data Sharing & Third Parties">
          <p>We do not sell, rent, or trade your personal data. We share data only with these service providers, strictly to operate our service:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong className="text-white">Clerk:</strong> Authentication and session management. Clerk is SOC 2 Type II certified.</li>
            <li><strong className="text-white">OpenAI:</strong> AI content generation. Your input prompts are sent to OpenAI's API. OpenAI's data retention policies apply to API inputs.</li>
            <li><strong className="text-white">Neon/Supabase (PostgreSQL):</strong> Secure database storage for your account and payment records.</li>
            <li><strong className="text-white">Google Analytics:</strong> Anonymized, aggregated usage statistics (if analytics is enabled). No personally identifiable information is shared.</li>
          </ul>
          <p>We may disclose your information if required by Indian law, a court order, or to prevent harm or fraud.</p>
        </Section>

        <Section title="4. Cookies & Local Storage">
          <p>We use browser local storage (not cookies) to track your free-plan usage count. Clerk uses cookies for session management. Google Analytics uses cookies for analytics tracking.</p>
          <p>You can clear local storage in your browser settings at any time, which will reset your free usage counter.</p>
        </Section>

        <Section title="5. Data Security">
          <p>All data is transmitted over HTTPS. Payment screenshots and sensitive data are stored in encrypted PostgreSQL databases. We follow industry-standard security practices and regularly review our security posture.</p>
          <p>We do not store complete UPI credentials or bank account details — only the transaction ID you share with us for verification.</p>
        </Section>

        <Section title="6. Data Retention">
          <p>We retain your account data for as long as your account is active. Payment records are retained for 7 years as required by Indian financial regulations. You may request deletion of your account data by contacting us (subject to legal retention requirements).</p>
        </Section>

        <Section title="7. Your Rights">
          <p>Under the Digital Personal Data Protection Act 2023 (DPDP Act) and applicable Indian law, you have the right to:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Access the personal data we hold about you</li>
            <li>Correct inaccurate personal data</li>
            <li>Request erasure of your personal data (subject to legal obligations)</li>
            <li>Withdraw consent for data processing</li>
            <li>Nominate a representative for data rights in case of death</li>
          </ul>
          <p>To exercise these rights, contact us at <a href={`mailto:${CONTACT_EMAIL}`} className="text-violet-400 hover:text-violet-300">{CONTACT_EMAIL}</a>.</p>
        </Section>

        <Section title="8. Children's Privacy">
          <p>ContentForge AI is not directed at children under 18. We do not knowingly collect personal data from minors. If you believe a minor has provided us with data, please contact us immediately.</p>
        </Section>

        <Section title="9. Changes to This Policy">
          <p>We may update this Privacy Policy from time to time. We'll notify you of significant changes via email or a notice on the website. Continued use after changes means you accept the updated policy.</p>
        </Section>

        <Section title="10. Contact">
          <p>For privacy-related questions:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Email: <a href={`mailto:${CONTACT_EMAIL}`} className="text-violet-400 hover:text-violet-300">{CONTACT_EMAIL}</a></li>
            <li>WhatsApp: <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="text-violet-400 hover:text-violet-300">+91 97602 31977</a></li>
          </ul>
        </Section>
      </div>
      <Footer />
    </div>
  );
}
