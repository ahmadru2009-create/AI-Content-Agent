import { useRef, useState, useEffect } from "react";
import { useUser, useClerk } from "@clerk/react";
import { useLocation } from "wouter";
import { LogOut, LayoutDashboard, ChevronDown, Loader2 } from "lucide-react";
import { clearSubscription, clearAccessToken } from "../lib/subscription";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

/**
 * Compact auth control for page headers.
 * - Signed out → [Log In]  [Sign Up →]
 * - Signed in  → [avatar initials dropdown]  with Dashboard + Sign Out
 */
export function AuthNav({ size = "md" }: { size?: "sm" | "md" }) {
  const { isLoaded, isSignedIn, user } = useUser();
  const { signOut } = useClerk();
  const [, setLocation] = useLocation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  if (!isLoaded) {
    return <Loader2 className="w-4 h-4 animate-spin text-zinc-600" />;
  }

  const btnSm = size === "sm"
    ? "text-xs px-3 py-1.5 rounded-lg"
    : "text-sm px-4 py-2 rounded-xl";

  if (!isSignedIn) {
    return (
      <div className="flex items-center gap-2">
        <button
          onClick={() => setLocation("/sign-in")}
          className={`font-semibold border border-white/10 hover:border-white/20 text-zinc-300 hover:text-white transition-colors ${btnSm}`}
        >
          Log In
        </button>
        <button
          onClick={() => setLocation("/sign-up")}
          className={`font-bold bg-white text-black hover:bg-zinc-100 transition-colors flex items-center gap-1.5 ${btnSm}`}
        >
          Sign Up
          <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 8h10M9 4l4 4-4 4"/>
          </svg>
        </button>
      </div>
    );
  }

  const name      = user.fullName ?? user.firstName ?? "";
  const email     = user.primaryEmailAddress?.emailAddress ?? "";
  const initials  = name
    ? name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()
    : email.slice(0, 2).toUpperCase();

  const handleSignOut = async () => {
    setOpen(false);
    clearSubscription();
    clearAccessToken();
    await signOut({ redirectUrl: basePath || "/" });
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 border border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/8 transition-colors rounded-xl px-2.5 py-1.5"
      >
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-600 to-violet-800 flex items-center justify-center text-white text-xs font-extrabold flex-shrink-0">
          {initials}
        </div>
        <span className="text-sm font-semibold text-white max-w-[100px] truncate hidden sm:block">
          {name || email.split("@")[0]}
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-zinc-400 transition-transform flex-shrink-0 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-56 bg-zinc-950 border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden">
          {/* User info */}
          <div className="px-4 py-3 border-b border-white/10">
            <p className="text-sm font-bold text-white truncate">{name || "User"}</p>
            <p className="text-xs text-zinc-500 truncate">{email}</p>
          </div>

          {/* Actions */}
          <div className="p-1.5">
            <button
              onClick={() => { setOpen(false); setLocation("/dashboard"); }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-white hover:bg-white/5 transition-colors text-left"
            >
              <LayoutDashboard className="w-4 h-4 text-violet-400 flex-shrink-0" />
              Dashboard
            </button>
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-zinc-400 hover:text-white hover:bg-white/5 transition-colors text-left"
            >
              <LogOut className="w-4 h-4 flex-shrink-0" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
