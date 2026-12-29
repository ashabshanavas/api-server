
"use client";

import Link from "next/link";
import Navbar from "./components/header";
import { useState, useEffect } from "react";

function TypewriterText({ words }: { words: string[] }) {
  const [index, setIndex] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    const currentWord = words[index];

    if (!isDeleting && displayText === currentWord) {
      timer = setTimeout(() => setIsDeleting(true), 1800);
    } else if (isDeleting && displayText === "") {
      setIsDeleting(false);
      setIndex((prev) => (prev + 1) % words.length);
    } else {
      const speed = isDeleting ? 30 : 60;

      timer = setTimeout(() => {
        setDisplayText((prev) =>
          isDeleting
            ? currentWord.substring(0, prev.length - 1)
            : currentWord.substring(0, prev.length + 1)
        );
      }, speed);
    }

    return () => clearTimeout(timer);
  }, [displayText, isDeleting, index, words]);

  return (
    <span>
      {displayText}
      <span className="animate-pulse font-normal text-blue-400">|</span>
    </span>
  );
}

// Icons
function SmartphoneIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
      />
    </svg>
  );
}

const HERO_FEATURES = [
  {
    id: "lists",
    icon: "📋",
    label: "Shopping Lists",
    tagline: "Build custom grocery lists",
    detail:
      "Save deals directly to your personal list and organize savings by store before stepping out.",
  },
  {
    id: "compare",
    icon: "⚡",
    label: "Price Comparison",
    tagline: "Compare prices live",
    detail:
      "Search any item (rice, milk, electronics) and see which Qatar supermarket offers the best price.",
  },
  {
    id: "alerts",
    icon: "🔔",
    label: "Price Drop Alerts",
    tagline: "Instant deal notifications",
    detail:
      "Get real-time alerts when your favorite store drops new weekend specials or clearance sales.",
  },
  {
    id: "catalogs",
    icon: "🛒",
    label: "Smart Catalogs",
    tagline: "Interactive flyer engine",
    detail:
      "Browse high-resolution weekly leaflets from LuLu, Carrefour, Safari, and Al Meera in one place.",
  },
];

export default function HomeClient() {
  const [activeFeature, setActiveFeature] = useState<string | null>(null);

  const dynamicWords = [
    "Qatar's best deals.",
    "supermarket offers.",
    "daily savings.",
    "hypermarket flyers.",
  ];

  // Universal Touch & Click Handler for Pills
  const toggleFeature = (id: string, e: React.SyntheticEvent) => {
    e.preventDefault();
    setActiveFeature((prev) => (prev === id ? null : id));
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-between bg-zinc-950 font-sans text-zinc-100 selection:bg-white selection:text-black antialiased overflow-hidden">
      {/* Ambient Blue Background Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[550px] w-full max-w-5xl bg-gradient-to-b from-blue-600/20 via-sky-500/10 to-transparent blur-3xl opacity-80"
      />

      {/* Radial Grid Pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20"
      />

      {/* Navigation */}
      <Navbar />

      {/* Main Hero Section */}
      <main className="z-10 flex flex-1 flex-col items-center justify-center px-4 sm:px-6 text-center max-w-5xl my-auto pt-24 pb-16 relative">
        {/* Headline */}
        <h1 className="text-3xl sm:text-6xl font-semibold tracking-tight sm:leading-[1.15] text-white max-w-3xl">
          Find hyper-local savings on <br />
          <span className="bg-gradient-to-r from-blue-400 via-sky-200 to-zinc-400 bg-clip-text text-transparent">
            <TypewriterText words={dynamicWords} />
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mt-5 max-w-xl text-sm sm:text-lg leading-relaxed text-zinc-400">
          Compare daily discounts and weekly flyers from LuLu, Carrefour,
          Monoprix, Safari, and local markets in Qatar before you shop.
        </p>

        {/* Feature Pills */}
        <div className="mt-8 w-full max-w-2xl flex flex-col items-center">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
            {HERO_FEATURES.map((feat) => {
              const isActive = activeFeature === feat.id;

              return (
                <button
                  key={feat.id}
                  type="button"
                  onPointerDown={(e) => toggleFeature(feat.id, e)}
                  onMouseEnter={() => setActiveFeature(feat.id)}
                  onMouseLeave={() => setActiveFeature(null)}
                  className="relative group cursor-pointer select-none touch-manipulation outline-none"
                >
                  {/* Shimmer Pill Border Container */}
                  <div
                    className={`relative overflow-hidden rounded-full p-[1px] transition-all duration-200 ${
                      isActive
                        ? "scale-105 shadow-lg shadow-blue-500/25"
                        : ""
                    }`}
                  >
                    {/* Animated Gradient Shimmer Background */}
                    <span className="absolute inset-0 bg-[linear-gradient(110deg,#1e293b,45%,#38bdf8,55%,#1e293b)] bg-[length:200%_100%] animate-[shimmer_3s_infinite]" />

                    {/* Pill Interior */}
                    <div
                      className={`relative inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs font-medium backdrop-blur-xl transition-all ${
                        isActive
                          ? "bg-blue-950/90 text-white border border-blue-400/60"
                          : "bg-zinc-950 text-zinc-200 hover:bg-zinc-900 hover:text-white"
                      }`}
                    >
                      <span>{feat.icon}</span>
                      <span>{feat.label}</span>

                      <svg
                        className={`w-3 h-3 text-zinc-500 transition-transform duration-200 ${
                          isActive ? "rotate-180 text-blue-400" : ""
                        }`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Dynamic Explanation Drawer */}
          <div className="min-h-[52px] mt-3 flex items-center justify-center w-full px-2">
            {activeFeature ? (
              <div className="relative flex items-center justify-between gap-3 rounded-xl border border-blue-500/40 bg-blue-950/60 px-4 py-2.5 text-xs text-blue-200 backdrop-blur-md animate-in fade-in zoom-in-95 duration-150 max-w-md shadow-xl text-left">
                <div>
                  <span className="font-semibold text-white mr-1.5">
                    {
                      HERO_FEATURES.find((f) => f.id === activeFeature)
                        ?.tagline
                    }
                    :
                  </span>
                  {
                    HERO_FEATURES.find((f) => f.id === activeFeature)
                      ?.detail
                  }
                </div>

                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    setActiveFeature(null);
                  }}
                  className="rounded-full p-1 text-zinc-400 hover:text-white shrink-0"
                >
                  ✕
                </button>
              </div>
            ) : (
              <p className="text-[11px] text-zinc-500 font-mono italic">
                Tap or hover over any feature pill above to learn more
              </p>
            )}
          </div>
        </div>

        {/* Dual Call to Actions */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto relative">
          {/* CTA 1: Get Mobile App - Direct Navigation */}
          <Link
            href="/app"
            className="group relative flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-blue-600 px-8 text-sm font-semibold text-white transition-all hover:bg-blue-500 active:scale-95 border border-blue-400/40 shadow-xl shadow-blue-500/25"
          >
            <SmartphoneIcon className="w-4 h-4 text-blue-100 transition-transform group-hover:scale-110" />
            <span>Get the Mobile App</span>
          </Link>

          {/* CTA 2: Web Browsing */}
          <Link
            className="group relative flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-blue-500/40 bg-gradient-to-r from-blue-950/40 via-zinc-900/80 to-zinc-900/60 px-8 text-sm font-semibold text-white transition-all hover:border-blue-400 hover:bg-zinc-800/90 active:scale-95 backdrop-blur-sm shadow-lg shadow-blue-950/40"
            href="/deals"
          >
            <span>Explore Deals on Web</span>
            <svg
              className="w-4 h-4 text-blue-300 transition-transform group-hover:translate-x-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M14 5l7 7m0 0l-7 7m7-7H3"
              />
            </svg>
          </Link>
        </div>

        {/* Featured Store Tags */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-500 max-w-lg">
          <span className="text-zinc-600">Covering:</span>
          {[
            "LuLu Hypermarket",
            "Carrefour",
            "Safari Mall",
            "Monoprix",
            "Ansar Gallery",
            "Al Meera",
          ].map((store) => (
            <span
              key={store}
              className="rounded-md border border-zinc-800/80 bg-zinc-900/40 px-2.5 py-1 text-zinc-400"
            >
              {store}
            </span>
          ))}
        </div>

        {/* Key Metrics Grid */}
        <div className="mt-14 grid grid-cols-3 gap-8 border-t border-zinc-900 pt-8 text-center w-full max-w-md">
          <div>
            <p className="text-xl font-medium text-white sm:text-2xl">
              500+
            </p>
            <p className="mt-1 text-xs text-zinc-500">Daily Deals</p>
          </div>

          <div>
            <p className="text-xl font-medium text-white sm:text-2xl">100%</p>
            <p className="mt-1 text-xs text-zinc-500">Free to Use</p>
          </div>

          <div>
            <p className="text-xl font-medium text-white sm:text-2xl">
              All Qatar
            </p>
            <p className="mt-1 text-xs text-zinc-500">Supermarkets</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="z-10 w-full py-8 text-xs text-zinc-500">
        <div className="flex flex-col items-center gap-5">

          <p className="text-zinc-400 font-medium">
            Follow Big Dealz
          </p>

          <div className="flex items-center gap-5">

            {/* Instagram */}
            <a
              href="https://www.instagram.com/bigdealzorg/?hl=en"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow Big Dealz on Instagram"
              className="flex items-center gap-2 transition-colors hover:text-pink-400"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <rect x="3" y="3" width="18" height="18" rx="5" strokeWidth="1.8" />
                <circle cx="12" cy="12" r="4" strokeWidth="1.8" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
              </svg>
              Instagram
            </a>

            {/* Facebook */}
            <a
              href="https://www.facebook.com/bigdealzqa/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow Big Dealz on Facebook"
              className="flex items-center gap-2 transition-colors hover:text-blue-400"
            >
              <svg
                className="h-5 w-5"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.7V3.7c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2H7.3V13h2.8v8h3.4z" />
              </svg>
              Facebook
            </a>

          </div>

          <p className="text-zinc-600">
            &copy; {new Date().getFullYear()} QUANTLOGIC SOLUTIONS LLP. All rights reserved.
          </p>

          <p className="text-zinc-700">
            Made for smarter shopping in Qatar.
          </p>

        </div>
      </footer>
    </div>
  );
}
