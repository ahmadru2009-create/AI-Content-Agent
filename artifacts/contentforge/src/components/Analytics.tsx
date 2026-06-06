import { useEffect } from "react";
import { useLocation } from "wouter";

const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined;

declare global {
  interface Window {
    gtag: (...args: unknown[]) => void;
    dataLayer: unknown[];
  }
}

let gaLoaded = false;

function loadGA(id: string) {
  if (gaLoaded) return;
  gaLoaded = true;

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function (...args: unknown[]) {
    window.dataLayer.push(args);
  };
  window.gtag("js", new Date());
  window.gtag("config", id, { send_page_view: false });
}

/** Call this from anywhere to track custom events */
export function trackEvent(name: string, params?: Record<string, unknown>) {
  if (!GA_ID || typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
}

/** Tracks: signup, login, plan_purchase, payment_submitted, dashboard_view */
export const GA = {
  signup:           () => trackEvent("sign_up"),
  login:            () => trackEvent("login"),
  planPurchase:     (plan: string, amount: number) => trackEvent("purchase", { currency: "INR", value: amount, items: [{ item_name: plan }] }),
  paymentSubmitted: (plan: string) => trackEvent("payment_submitted", { plan }),
  dashboardView:    () => trackEvent("dashboard_view"),
  toolUsed:         (tool: string) => trackEvent("tool_used", { tool }),
  upgradeClicked:   (from: string) => trackEvent("upgrade_clicked", { from }),
};

export function Analytics() {
  const [location] = useLocation();

  useEffect(() => {
    if (!GA_ID) return;
    loadGA(GA_ID);
  }, []);

  useEffect(() => {
    if (!GA_ID || typeof window.gtag !== "function") return;
    window.gtag("event", "page_view", { page_path: location });
  }, [location]);

  return null;
}
