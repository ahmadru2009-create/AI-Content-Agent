import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import {
  Sparkles,
  Zap,
  ArrowLeft,
  Copy,
  Check,
  Hash,
  ChevronDown,
  ChevronUp,
  Loader2,
} from "lucide-react";

interface ContentItem {
  day: number;
  type: string;
  hook: string;
  caption: string;
  hashtags: string[];
}

const PLATFORMS = [
  "Instagram",
  "TikTok",
  "Instagram + TikTok",
  "LinkedIn",
  "Twitter / X",
  "YouTube",
  "Facebook",
];

const TONES = [
  "engaging and authentic",
  "bold and punchy",
  "professional and authoritative",
  "fun and casual",
  "inspirational",
  "educational",
];

const TYPE_COLORS: Record<string, string> = {
  Hook: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  Story: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Tutorial: "bg-green-500/10 text-green-400 border-green-500/20",
  CTA: "bg-red-500/10 text-red-400 border-red-500/20",
  Motivational: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  "Behind-the-Scenes": "bg-orange-500/10 text-orange-400 border-orange-500/20",
  Question: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  Tip: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  Testimonial: "bg-pink-500/10 text-pink-400 border-pink-500/20",
  Product: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
};

function ContentCard({ item, index }: { item: ContentItem; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const fullText = `${item.hook}\n\n${item.caption}\n\n${item.hashtags.join(" ")}`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const typeColor =
    TYPE_COLORS[item.type] ?? "bg-zinc-500/10 text-zinc-400 border-zinc-500/20";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.03, 0.6) }}
      className="bg-zinc-950 border border-white/5 rounded-2xl overflow-hidden hover:border-white/10 transition-colors"
      data-testid={`content-card-${item.day}`}
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <span className="text-zinc-600 font-black text-2xl tabular-nums w-8">
              {String(item.day).padStart(2, "0")}
            </span>
            <span
              className={`text-xs font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border ${typeColor}`}
            >
              {item.type}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              data-testid={`copy-btn-${item.day}`}
              className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
            >
              {copied ? (
                <Check className="w-4 h-4 text-green-400" />
              ) : (
                <Copy className="w-4 h-4 text-zinc-400" />
              )}
            </button>
            <button
              onClick={() => setExpanded(!expanded)}
              data-testid={`expand-btn-${item.day}`}
              className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
            >
              {expanded ? (
                <ChevronUp className="w-4 h-4 text-zinc-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-zinc-400" />
              )}
            </button>
          </div>
        </div>

        <p className="font-bold text-lg leading-snug italic text-white">
          "{item.hook}"
        </p>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <p className="text-zinc-400 mt-3 text-sm leading-relaxed">
                {item.caption}
              </p>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {item.hashtags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs text-zinc-500 bg-white/5 px-2 py-0.5 rounded-full flex items-center gap-1"
                  >
                    <Hash className="w-2.5 h-2.5" />
                    {tag.replace("#", "")}
                  </span>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export default function Generate() {
  const [, setLocation] = useLocation();
  const [niche, setNiche] = useState("");
  const [platform, setPlatform] = useState("Instagram + TikTok");
  const [tone, setTone] = useState("engaging and authentic");
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<ContentItem[]>([]);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const generate = async () => {
    if (!niche.trim()) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setItems([]);
    setDone(false);
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/openai/generate-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ niche, platform, tone }),
        signal: controller.signal,
      });

      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`);
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No response stream");

      const decoder = new TextDecoder();
      let buf = "";

      while (true) {
        const { done: streamDone, value } = await reader.read();
        if (streamDone) break;

        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6).trim();
          if (!json) continue;
          try {
            const parsed = JSON.parse(json);
            if (parsed.done) {
              setDone(true);
            } else if (parsed.error) {
              setError(parsed.error);
            } else if (parsed.item) {
              setItems((prev) => [...prev, parsed.item as ContentItem]);
            }
          } catch {
            // skip malformed
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCopyAll = async () => {
    const text = items
      .map(
        (item) =>
          `Day ${item.day} — ${item.type}\n"${item.hook}"\n${item.caption}\n${item.hashtags.join(" ")}`
      )
      .join("\n\n---\n\n");
    await navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Header */}
        <header className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setLocation("/")}
              data-testid="back-btn"
              className="w-10 h-10 rounded-xl bg-zinc-900 border border-white/10 flex items-center justify-center hover:bg-zinc-800 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                <Zap className="text-black w-4 h-4" />
              </div>
              <span className="font-extrabold text-lg">ContentForge AI</span>
            </div>
          </div>
          {items.length > 0 && (
            <button
              onClick={handleCopyAll}
              data-testid="copy-all-btn"
              className="flex items-center gap-2 text-sm font-semibold border border-white/10 px-4 py-2 rounded-xl hover:bg-white/5 transition-colors"
            >
              <Copy className="w-4 h-4" />
              Copy All
            </button>
          )}
        </header>

        {/* Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-950 border border-white/10 rounded-3xl p-8 mb-10"
        >
          <h2 className="text-2xl font-extrabold mb-6">
            Generate 30 Days of Content
          </h2>

          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-xs text-zinc-500 uppercase tracking-widest font-semibold mb-2">
                Business Niche *
              </label>
              <input
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && generate()}
                placeholder="e.g. Fitness Coaching, SaaS, Real Estate"
                data-testid="input-niche"
                className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30 transition-colors font-medium"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-500 uppercase tracking-widest font-semibold mb-2">
                Platform
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                data-testid="select-platform"
                className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/30 transition-colors font-medium appearance-none"
              >
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-zinc-500 uppercase tracking-widest font-semibold mb-2">
                Tone
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                data-testid="select-tone"
                className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/30 transition-colors font-medium appearance-none"
              >
                {TONES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={generate}
            disabled={loading || !niche.trim()}
            data-testid="generate-btn"
            className="w-full bg-white text-black py-4 rounded-2xl font-bold text-lg hover:scale-[1.01] active:scale-[0.99] transition-transform duration-150 disabled:opacity-40 disabled:cursor-not-allowed disabled:scale-100 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating content...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate 30 Days of Content
              </>
            )}
          </button>
        </motion.div>

        {/* Error */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl px-6 py-4 mb-6 text-sm font-medium">
            {error}
          </div>
        )}

        {/* Progress */}
        {(loading || items.length > 0) && (
          <div className="mb-6 flex items-center justify-between">
            <p className="text-zinc-400 text-sm font-medium">
              {loading
                ? `Generating... ${items.length}/30 posts ready`
                : `${items.length} posts generated`}
            </p>
            {done && (
              <span className="text-xs text-green-400 font-semibold bg-green-400/10 border border-green-400/20 px-3 py-1 rounded-full">
                Complete
              </span>
            )}
          </div>
        )}

        {/* Progress bar */}
        {loading && items.length > 0 && (
          <div className="h-1 bg-zinc-900 rounded-full mb-8 overflow-hidden">
            <motion.div
              className="h-full bg-white rounded-full"
              animate={{ width: `${(items.length / 30) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        )}

        {/* Content Grid */}
        {items.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((item, i) => (
              <ContentCard key={item.day} item={item} index={i} />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && items.length === 0 && !error && (
          <div className="text-center py-20 text-zinc-700">
            <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="font-medium">
              Enter your niche above and click Generate to get started
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
