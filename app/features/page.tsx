"use client";

import Link from "next/link";
import Navbar from "../components/header";// Adjust path if page is in app/features/

// Google Play Icon
function GooglePlayIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M3.609 1.814L13.792 12 3.61 22.186a1.99 1.99 0 01-.61-1.42V3.234c0-.543.22-1.034.61-1.42zM15.206 13.414l2.768 2.768-12.012 6.935 9.244-9.703zM19.336 10.58l2.298 1.328c.522.302.522 1.082 0 1.384l-2.298 1.328-2.83-2.83 2.83-2.21zM5.962 1.483l12.012 6.935-2.768 2.768-9.244-9.703z" />
    </svg>
  );
}

// Apple Icon
function AppleIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.85c.66-.8 1.11-1.92.99-3.04-.96.04-2.12.64-2.8 1.44-.61.71-1.14 1.86-1 2.97 1.08.08 2.16-.57 2.81-1.37z" />
    </svg>
  );
}

const FEATURES = [
  {
    icon: (
      <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
      </svg>
    ),
    title: "All Supermarket Flyers in One Place",
    description: "Browse daily and weekly leaflets from LuLu, Carrefour, Safari, Monoprix, Ansar Gallery, Al Meera, and more without carrying physical paper catalogs.",
  },
  {
    icon: (
      <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    ),
    title: "Instant Price & Product Comparison",
    description: "Search for specific items like rice, milk, electronics, or fresh produce and compare prices across multiple Qatar supermarkets before stepping out.",
  },
  {
    icon: (
      <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
      </svg>
    ),
    title: "Smart Grocery Shopping Lists",
    description: "Add active deal items straight into your custom shopping list. Keep track of estimated savings and organize items by store or category.",
  },
  {
    icon: (
      <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>
    ),
    title: "Instant Price Drop & Deal Alerts",
    description: "Never miss a bargain. Get real-time notifications when your favorite hypermarkets drop new promotions, weekend specials, or clearance sales.",
  },
  {
    icon: (
      <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    title: "Hyper-Local Store Discovery",
    description: "Locate nearby supermarket branches in Doha and across Qatar. View valid promotion dates so you always arrive when offers are active.",
  },
  {
    icon: (
      <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: "Interactive Fullscreen Catalog Viewer",
    description: "Smooth multi-page flyer viewer with gesture swipe, zoom capabilities, page thumbnails, and one-tap store switching.",
  },
];

export default function FeaturesPage() {
  const googlePlayUrl = "https://play.google.com/store/apps/details?id=com.bigdealz.app&hl=en_IN";

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-between bg-zinc-950 font-sans text-zinc-100 selection:bg-white selection:text-black antialiased overflow-hidden">
      {/* Background Ambient Blue Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[450px] w-full max-w-5xl bg-gradient-to-b from-blue-600/15 via-sky-500/10 to-transparent blur-3xl opacity-80"
      />

      <Navbar />

      <main className="z-10 w-full max-w-6xl px-4 sm:px-6 pt-28 pb-16">
        {/* Compact Hero Section */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto border-b border-zinc-900 pb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1 text-xs font-medium text-blue-400 mb-4">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            Everything You Need to Save Daily
          </div>

          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-white">
            Designed for Smart Shoppers in Qatar
          </h1>

          <p className="mt-4 text-sm sm:text-base text-zinc-400 leading-relaxed max-w-2xl">
            Big Dealz aggregates every major supermarket offer, catalog flyer, and daily promotion in Qatar into one powerful, 100% free app.
          </p>

          {/* Download App Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            <a
              href={googlePlayUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 w-full sm:w-auto items-center justify-center gap-2.5 rounded-full bg-blue-600 px-6 text-xs font-medium text-white transition-all hover:bg-blue-500 active:scale-95 shadow-lg shadow-blue-500/20 border border-blue-400/30"
            >
              <GooglePlayIcon className="w-4 h-4" />
              <span>Get on Google Play</span>
            </a>

            <a
              href="https://apps.apple.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 w-full sm:w-auto items-center justify-center gap-2.5 rounded-full border border-zinc-800 bg-zinc-900/60 px-6 text-xs font-medium text-zinc-300 transition-all hover:bg-zinc-800 hover:text-white active:scale-95"
            >
              <AppleIcon className="w-4 h-4" />
              <span>Download on App Store</span>
            </a>
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feature, idx) => (
            <div
              key={idx}
              className="group relative flex flex-col justify-between rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-6 backdrop-blur-sm transition-all duration-200 hover:border-zinc-700 hover:bg-zinc-900/80"
            >
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/10 mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-base font-semibold text-white group-hover:text-blue-300 transition-colors">
                  {feature.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Banner Widget */}
        <div className="mt-16 rounded-2xl border border-zinc-800 bg-gradient-to-r from-blue-950/30 via-zinc-900/50 to-zinc-900/30 p-6 sm:p-8 text-center flex flex-col items-center">
          <h2 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
            Start Saving on Every Grocery Trip
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-zinc-400 max-w-xl">
            Join thousands of active shoppers in Qatar comparing prices, tracking deals, and building smart shopping lists every day.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
            <a
              href={googlePlayUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 items-center justify-center gap-2 rounded-full bg-blue-600 px-6 text-xs font-medium text-white transition-all hover:bg-blue-500 active:scale-95 shadow-md shadow-blue-500/20"
            >
              <GooglePlayIcon className="w-4 h-4" />
              <span>Download Free Android App</span>
            </a>
            <Link
              href="/deals"
              className="flex h-11 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900/60 px-6 text-xs font-medium text-zinc-300 transition-all hover:bg-zinc-800 hover:text-white"
            >
              Browse Deals on Web
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="z-10 py-6 text-xs text-zinc-600">
        &copy; {new Date().getFullYear()} Quant Logic LLP. All rights reserved.
      </footer>
    </div>
  );
}