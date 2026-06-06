import { useLocation } from "wouter";
import { Zap, MessageCircle, Mail } from "lucide-react";

const WHATSAPP = "919760231977";
const SUPPORT_EMAIL = "support@contentforgeai.com";
const YEAR = new Date().getFullYear();

const product = [
  { label: "AI Tools",   path: "/tools"   },
  { label: "Pricing",    path: "/pricing"  },
  { label: "Try Free",   path: "/generate" },
  { label: "Dashboard",  path: "/dashboard"},
];

const legal = [
  { label: "Privacy Policy",  path: "/privacy" },
  { label: "Terms of Service",path: "/terms"   },
  { label: "Refund Policy",   path: "/refund"  },
  { label: "Contact Us",      path: "/contact" },
];

export function Footer() {
  const [, setLocation] = useLocation();
  return (
    <footer className="border-t border-white/8 bg-black mt-auto">
      <div className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <button onClick={() => setLocation("/")} className="flex items-center gap-3 mb-4 group">
              <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform">
                <Zap className="w-5 h-5 text-black" />
              </div>
              <span className="font-extrabold text-lg text-white">ContentForge AI</span>
            </button>
            <p className="text-zinc-500 text-sm leading-relaxed max-w-xs">
              AI-powered content generation for Indian creators, agencies, and solopreneurs. Generate captions, scripts, blogs, and more in seconds.
            </p>
            <div className="flex items-center gap-3 mt-6">
              <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 bg-[#25D366]/10 border border-[#25D366]/20 hover:bg-[#25D366]/20 text-[#25D366] px-4 py-2 rounded-xl text-sm font-semibold transition-colors">
                <MessageCircle className="w-4 h-4" />WhatsApp Support
              </a>
              <a href={`mailto:${SUPPORT_EMAIL}`}
                className="flex items-center gap-2 border border-white/10 hover:border-white/20 text-zinc-400 hover:text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors">
                <Mail className="w-4 h-4" />Email
              </a>
            </div>
          </div>

          {/* Product */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-zinc-600 mb-5">Product</p>
            <ul className="space-y-3">
              {product.map(({ label, path }) => (
                <li key={path}>
                  <button onClick={() => setLocation(path)}
                    className="text-zinc-500 hover:text-white text-sm font-medium transition-colors">
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-zinc-600 mb-5">Legal & Support</p>
            <ul className="space-y-3">
              {legal.map(({ label, path }) => (
                <li key={path}>
                  <button onClick={() => setLocation(path)}
                    className="text-zinc-500 hover:text-white text-sm font-medium transition-colors">
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-zinc-700 text-sm">© {YEAR} ContentForge AI. All rights reserved.</p>
          <p className="text-zinc-700 text-sm">Made with ❤️ in India · UPI Payments Accepted</p>
        </div>
      </div>
    </footer>
  );
}
