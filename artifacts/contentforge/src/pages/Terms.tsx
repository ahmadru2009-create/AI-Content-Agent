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

export default function Terms() {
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
          <h1 className="text-4xl font-extrabold tracking-tight mb-3">Terms of Service</h1>
          <p className="text-zinc-500 text-sm">Last updated: {LAST_UPDATED}</p>
        </div>

        <div className="bg-zinc-950 border border-white/8 rounded-2xl p-6 mb-8 text-sm text-zinc-400">
          Please read these Terms of Service carefully before using ContentForge AI. By accessing or using our service, you agree to be bound by these terms. If you disagree with any part, please do not use our service.
        </div>

        <Section title="1. Acceptance of Terms">
          <p>These Terms of Service ("Terms") govern your access to and use of ContentForge AI ("Service"), operated by ContentForge AI ("we", "us", "our"). By creating an account, making a payment, or using the Service in any way, you agree to these Terms.</p>
          <p>You must be at least 18 years old to use this Service. By using it, you represent that you meet this requirement.</p>
        </Section>

        <Section title="2. Description of Service">
          <p>ContentForge AI is an AI-powered content generation platform that helps creators, marketers, and agencies generate social media captions, YouTube scripts, SEO blog posts, hashtags, content calendars, brand voice guides, and repurposed content.</p>
          <p>The AI tools are powered by OpenAI's language models. Generated content is provided as-is and may require review and editing before publication.</p>
        </Section>

        <Section title="3. User Accounts">
          <p>You may sign up using email/password or Google OAuth. You are responsible for maintaining the confidentiality of your account credentials and for all activities under your account.</p>
          <p>You agree to provide accurate, current, and complete information and to update it as necessary. We reserve the right to suspend or terminate accounts that provide false information or violate these Terms.</p>
        </Section>

        <Section title="4. Acceptable Use">
          <p>You agree not to use ContentForge AI to:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Generate content that is illegal, harmful, hateful, defamatory, or violates third-party rights</li>
            <li>Attempt to circumvent plan limits, access tokens, or payment verification</li>
            <li>Reverse engineer, copy, or create derivative works of the platform</li>
            <li>Use the Service for spam, phishing, or mass automated content distribution</li>
            <li>Share your account or access token with unauthorized third parties</li>
            <li>Interfere with the security or integrity of the Service</li>
          </ul>
          <p>Violations may result in immediate account termination without refund.</p>
        </Section>

        <Section title="5. Payment & Subscriptions">
          <p>ContentForge AI offers monthly subscription plans paid via UPI. Current prices are ₹199/month (Starter), ₹499/month (Pro), and ₹999/month (Agency), plus a free tier with limited access.</p>
          <p><strong className="text-white">Payment process:</strong> You pay via PhonePe/GPay/Paytm UPI, submit your transaction ID and/or screenshot, and we activate your account within hours after manual verification.</p>
          <p><strong className="text-white">Renewal:</strong> Subscriptions do not auto-renew. Each month requires a new payment. You'll receive WhatsApp reminders before expiry.</p>
          <p><strong className="text-white">Plan limits:</strong> Each plan includes a monthly generation limit (Starter: 30, Pro: 200, Agency: unlimited). Limits reset on the 1st of each month. Unused generations do not roll over.</p>
        </Section>

        <Section title="6. Refunds">
          <p>Please review our <button onClick={() => setLocation("/refund")} className="text-violet-400 hover:text-violet-300 underline">Refund Policy</button> for complete details. In brief:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Digital services are generally non-refundable after activation</li>
            <li>Refunds may be granted within 48 hours of payment if your account was not activated due to our error</li>
            <li>Technical failures on our end are always eligible for refund or credit</li>
          </ul>
        </Section>

        <Section title="7. Intellectual Property">
          <p><strong className="text-white">Your content:</strong> You own the AI-generated content you create with ContentForge AI. We claim no intellectual property rights over your outputs.</p>
          <p><strong className="text-white">Our platform:</strong> ContentForge AI, its design, codebase, branding, and proprietary systems are owned by us. You may not copy or reverse-engineer them.</p>
          <p><strong className="text-white">Third-party content:</strong> AI outputs may include references to public information. You are responsible for ensuring your use of generated content does not infringe third-party rights.</p>
        </Section>

        <Section title="8. Disclaimer of Warranties">
          <p>ContentForge AI is provided "as is" without warranties of any kind. We do not guarantee that the Service will be uninterrupted, error-free, or that AI-generated content will be accurate, original, or suitable for your specific purpose.</p>
          <p>AI outputs should be reviewed and edited before publication. We are not liable for content you publish that was generated by our platform.</p>
        </Section>

        <Section title="9. Limitation of Liability">
          <p>To the maximum extent permitted by Indian law, ContentForge AI shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of data, revenue, or business opportunities, arising from your use of the Service.</p>
          <p>Our total liability for any claim is limited to the amount you paid for the Service in the 30 days preceding the claim.</p>
        </Section>

        <Section title="10. Termination">
          <p>We may suspend or terminate your account immediately if you violate these Terms, engage in fraudulent activity, or misuse the platform. Termination does not entitle you to a refund unless expressly provided by our Refund Policy.</p>
          <p>You may cancel your account at any time by contacting us via WhatsApp or email. Cancellation takes effect at the end of the current billing period.</p>
        </Section>

        <Section title="11. Governing Law">
          <p>These Terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of courts in Maharashtra, India. We encourage resolving disputes amicably before any legal action.</p>
        </Section>

        <Section title="12. Changes to Terms">
          <p>We reserve the right to modify these Terms at any time. Significant changes will be communicated via email or a notice on the platform. Continued use after changes constitutes acceptance of the updated Terms.</p>
        </Section>

        <Section title="13. Contact">
          <p>Questions about these Terms?</p>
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
