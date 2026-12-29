"use client";

import Link from "next/link";
import Navbar from "../components/header"; // Adjust path to your Navbar component

export default function HowItWorksRetailers() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-between bg-zinc-950 font-sans text-zinc-100 selection:bg-white selection:text-black antialiased">
      {/* Blue Ambient Light Spotlight */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-96 w-full max-w-4xl bg-gradient-to-b from-blue-500/20 via-sky-500/10 to-transparent blur-3xl" />

      {/* Navbar */}
      <Navbar />

      <main className="z-10 w-full max-w-5xl px-6 py-16 space-y-20 my-auto">
        
        {/* Hero Section */}
        <section className="text-center space-y-6 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-medium text-blue-300">
            <span>Seamless Managed Onboarding</span>
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl sm:leading-[1.15]">
            Partnering with <br />
            <span className="bg-gradient-to-r from-blue-400 via-sky-200 to-zinc-400 bg-clip-text text-transparent">
              Big Dealz
            </span>
          </h1>
          <p className="text-base sm:text-lg leading-relaxed text-zinc-400 max-w-2xl mx-auto">
            Reach thousands of active shoppers without lifting a finger. Simply get in touch, send us your latest flyers or catalog details, and our team will handle the setup and publishing for you.
          </p>
        </section>

        {/* Managed Service Steps */}
        <section className="space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
              How It Works
            </h2>
            <p className="text-sm text-zinc-400 max-w-xl mx-auto">
              Zero hassle, zero technical setup required from your end.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/30 p-6 space-y-3 relative">
              <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">Step 1</span>
              <h3 className="text-base font-semibold text-white">Contact Our Team</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Reach out to us directly with your store details and offer preferences.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/30 p-6 space-y-3 relative">
              <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">Step 2</span>
              <h3 className="text-base font-semibold text-white">Share Your Deals</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Send us your PDF flyers, promo lists, or catalog images—we format everything for high engagement.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/30 p-6 space-y-3 relative">
              <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">Step 3</span>
              <h3 className="text-base font-semibold text-white">Go Live Instantly</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                We publish your deals across Big Dealz so local, high-intent shoppers can find and save them.
              </p>
            </div>
          </div>
        </section>

        {/* Dashboard Teaser */}
        <section className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-8 text-center space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-800/50 px-3 py-1 text-xs text-zinc-300">
            <span>Retailer Portal • Coming Soon</span>
          </div>
          <h3 className="text-xl font-semibold text-white">Self-Service Dashboard in Development</h3>
          <p className="text-xs text-zinc-400 max-w-lg mx-auto leading-relaxed">
            We are building a full-featured partner portal allowing you to manage multi-branch flyers, schedule campaign dates, and view live shopper analytics directly. In the meantime, our team manages everything for you personally.
          </p>
        </section>

        {/* Partner Benefits & Contact CTA */}
        <section className="space-y-12">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
              Why Partner With Big Dealz?
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/30 p-6 space-y-2">
              <h4 className="text-base font-semibold text-white">Zero Upfront Setup Cost</h4>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Get onboarded and feature your active promotions without any initial setup fees.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/30 p-6 space-y-2">
              <h4 className="text-base font-semibold text-white">High-Intent Foot Traffic</h4>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Shoppers viewing and saving your catalog deals are actively planning immediate store visits.
              </p>
            </div>
          </div>

          {/* CTA Box */}
          <div className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-gradient-to-b from-blue-900/20 via-zinc-900/60 to-zinc-950 p-10 text-center space-y-6">
            <div className="max-w-md mx-auto space-y-2">
              <h3 className="text-2xl font-semibold text-white">Ready to feature your store?</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Contact our team today and we will onboard your business and publish your flyer deals right away.
              </p>
            </div>
            
            <div>
              <Link
                href="/addyourbrand"
                className="inline-flex h-12 items-center justify-center rounded-full bg-blue-600 px-8 text-sm font-medium text-white transition-all hover:bg-blue-500 active:scale-95 shadow-lg shadow-blue-500/20"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="z-10 w-full border-t border-zinc-900 py-6 text-center text-xs text-zinc-600">
        &copy; {new Date().getFullYear()} Quant Logic LLP. All rights reserved.
      </footer>
    </div>
  );
}