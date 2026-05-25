import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2 } from "lucide-react";

export interface Plan {
  id: string;
  name: string;
  price: string;
  period: string;
}

const WHATSAPP_NUMBER = "919760231977";
const WHATSAPP_MESSAGE = "Hi! I'm interested in ContentForge AI. Can you help me get started?";

const WA_ICON = (
  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white flex-shrink-0">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

export function QRPaymentModal({
  plan,
  onClose,
  navigate,
}: {
  plan: Plan | null;
  onClose: () => void;
  navigate: (path: string) => void;
}) {
  const handleConfirm = () => {
    onClose();
    setTimeout(() => navigate(`/confirm?plan=${plan?.id}`), 120);
  };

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
          onClick={onClose}
        >
          <motion.div
            key="qr-panel"
            initial={{ y: 60, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 60, opacity: 0, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-zinc-950 border border-white/10 rounded-t-3xl sm:rounded-3xl p-6 sm:p-8 w-full sm:max-w-sm relative mx-0 sm:mx-4"
            data-testid="qr-modal"
          >
            <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-5 sm:hidden" />

            <button
              onClick={onClose}
              data-testid="close-modal-btn"
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center mb-5">
              <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 text-violet-300 px-3 py-1.5 rounded-full text-sm font-semibold mb-3">
                <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
                {plan.name} Plan — {plan.price}{plan.period}
              </div>
              <h3 className="text-2xl font-extrabold">Pay via PhonePe</h3>
              <p className="text-zinc-500 text-sm mt-1">Scan with any UPI app</p>
            </div>

            <div className="flex justify-center mb-5">
              <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
                className="p-3 bg-white rounded-2xl shadow-[0_0_50px_rgba(139,92,246,0.3)]"
              >
                <img
                  src="/phonepe-qr.jpeg"
                  alt="PhonePe QR Code"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/phonepe-qr-placeholder.svg";
                  }}
                  className="w-48 h-48 sm:w-52 sm:h-52 object-contain rounded-xl"
                  data-testid="phonepe-qr-image"
                />
              </motion.div>
            </div>

            <div className="flex justify-center gap-2 mb-5">
              {["PhonePe", "GPay", "Paytm", "BHIM"].map((app) => (
                <span key={app} className="text-xs bg-white/5 border border-white/10 px-2 py-1 rounded-full text-zinc-400 font-medium">
                  {app}
                </span>
              ))}
            </div>

            <div className="border-t border-white/10 pt-4 space-y-3">
              <p className="text-xs text-zinc-500 text-center">After paying, confirm your details below.</p>
              <button
                onClick={handleConfirm}
                data-testid="confirm-payment-btn"
                className="flex items-center justify-center gap-2 w-full bg-white text-black py-4 rounded-2xl font-bold text-base hover:bg-zinc-100 active:scale-[0.98] transition-all"
              >
                <CheckCircle2 className="w-5 h-5" />
                I've Paid — Confirm Now
              </button>
              <p className="text-xs text-zinc-600 text-center">or chat with us</p>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="whatsapp-modal-btn"
                className="flex items-center justify-center gap-2 w-full bg-[#25D366] hover:bg-[#20bd5a] text-white py-3.5 rounded-2xl font-bold text-base transition-colors"
              >
                {WA_ICON}
                Chat on WhatsApp
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
