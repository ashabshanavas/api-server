
"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "../components/header";
import { motion, AnimatePresence } from "framer-motion";

export default function RegisterBrandPage() {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [formData, setFormData] = useState({
    brandName: "",
    contactName: "",
    email: "",
    phone: "",
    outletsCount: "1",
    notes: "",
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Submit registration to the backend API
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch("/api/brand-registration", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to submit your request. Please try again."
        );
      }

      // Show success only after the backend confirms the email was sent
      setSubmitted(true);
    } catch (error) {
      console.error("Brand registration error:", error);

      setSubmitError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-between bg-zinc-950 font-sans text-zinc-100 selection:bg-white selection:text-black antialiased overflow-hidden">

      {/* Blue Ambient Light Spotlight */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-96 w-full max-w-4xl bg-gradient-to-b from-blue-500/20 via-sky-500/10 to-transparent blur-3xl animate-pulse" />

      {/* Header */}
      <Navbar />

      {/* Main Content */}
      <main className="z-10 flex flex-1 items-center justify-center px-4 py-16 w-full max-w-lg my-auto">

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full rounded-3xl border border-zinc-800/80 bg-zinc-900/40 p-8 sm:p-10 backdrop-blur-2xl shadow-2xl shadow-black/80 ring-1 ring-white/5 relative overflow-hidden"
        >

          <AnimatePresence mode="wait">

            {!submitted ? (

              <motion.div
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >

                {/* Header Title & Subtitle */}
                <div className="text-center">

                  <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                    List Your Brand on Big Dealz
                  </h1>

                  <p className="mt-2 text-xs text-zinc-400 leading-relaxed max-w-sm mx-auto">
                    Submit your request to feature weekly hypermarket flyers,
                    catalogs, and store deals to active shoppers daily.
                  </p>

                </div>

                {/* Request Form */}
                <form onSubmit={handleSubmit} className="mt-8 space-y-4">

                  {/* Brand / Retailer Name */}
                  <div>

                    <label
                      htmlFor="brandName"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      Brand / Store Name{" "}
                      <span className="text-blue-400">*</span>
                    </label>

                    <input
                      id="brandName"
                      name="brandName"
                      type="text"
                      required
                      maxLength={120}
                      value={formData.brandName}
                      onChange={handleChange}
                      placeholder="e.g. FreshMart Hypermarket"
                      className="w-full rounded-xl border border-zinc-800/90 bg-zinc-950 px-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 hover:border-zinc-700 transition-all"
                    />

                  </div>

                  {/* Grid: Contact Name & Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    <div>

                      <label
                        htmlFor="contactName"
                        className="block text-xs font-medium text-zinc-300 mb-1.5"
                      >
                        Your Name <span className="text-blue-400">*</span>
                      </label>

                      <input
                        id="contactName"
                        name="contactName"
                        type="text"
                        required
                        maxLength={120}
                        value={formData.contactName}
                        onChange={handleChange}
                        placeholder="Alex Morgan"
                        className="w-full rounded-xl border border-zinc-800/90 bg-zinc-950 px-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 hover:border-zinc-700 transition-all"
                      />

                    </div>

                    <div>

                      <label
                        htmlFor="email"
                        className="block text-xs font-medium text-zinc-300 mb-1.5"
                      >
                        Business Email{" "}
                        <span className="text-blue-400">*</span>
                      </label>

                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        maxLength={254}
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="alex@freshmart.com"
                        className="w-full rounded-xl border border-zinc-800/90 bg-zinc-950 px-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 hover:border-zinc-700 transition-all"
                      />

                    </div>

                  </div>

                  {/* Grid: Phone & Store Count */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    <div>

                      <label
                        htmlFor="phone"
                        className="block text-xs font-medium text-zinc-300 mb-1.5"
                      >
                        Phone / WhatsApp{" "}
                        <span className="text-blue-400">*</span>
                      </label>

                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        required
                        maxLength={40}
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="+974 1234 5678"
                        className="w-full rounded-xl border border-zinc-800/90 bg-zinc-950 px-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 hover:border-zinc-700 transition-all"
                      />

                    </div>

                    <div>

                      <label
                        htmlFor="outletsCount"
                        className="block text-xs font-medium text-zinc-300 mb-1.5"
                      >
                        Number of Outlets
                      </label>

                      <select
                        id="outletsCount"
                        name="outletsCount"
                        value={formData.outletsCount}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-zinc-800/90 bg-zinc-950 px-4 py-2.5 text-xs text-zinc-100 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 hover:border-zinc-700 transition-all cursor-pointer"
                      >
                        <option value="1">1 Store</option>
                        <option value="2-5">2 - 5 Stores</option>
                        <option value="6-15">6 - 15 Stores</option>
                        <option value="15+">15+ Regional Chain</option>
                      </select>

                    </div>

                  </div>

                  {/* Additional Notes */}
                  <div>

                    <label
                      htmlFor="notes"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      Additional Details{" "}
                      <span className="text-zinc-500">(Optional)</span>
                    </label>

                    <textarea
                      id="notes"
                      name="notes"
                      rows={3}
                      maxLength={3000}
                      value={formData.notes}
                      onChange={handleChange}
                      placeholder="Tell us about your offer schedules, preferred promotional regions, or questions..."
                      className="w-full rounded-xl border border-zinc-800/90 bg-zinc-950 px-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 hover:border-zinc-700 transition-all resize-none"
                    />

                  </div>

                  {/* Error Message */}
                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs text-red-400"
                    >
                      {submitError}
                    </div>
                  )}

                  {/* Submit Button */}
                  <motion.button
                    whileHover={{ scale: isSubmitting ? 1 : 1.01 }}
                    whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                    type="submit"
                    disabled={isSubmitting}
                    className="mt-4 flex w-full h-11 items-center justify-center rounded-xl bg-blue-600 text-xs font-medium text-white transition-all hover:bg-blue-500 active:scale-[0.98] shadow-lg shadow-blue-500/25 border border-blue-400/30 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? "Submitting..." : "Submit Listing Request"}
                  </motion.button>

                </form>

                {/* Login Link
                <p className="mt-6 text-center text-xs text-zinc-500">
                  Already registered as a partner?{" "}
                  <Link
                    href="/login"
                    className="font-medium text-white hover:underline transition-all"
                  >
                    Sign in here
                  </Link>
                </p>
                */}

              </motion.div>

            ) : (

              /* Confirmation State */
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="py-8 text-center space-y-4"
              >

                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 shadow-lg shadow-blue-500/10">

                  <svg
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="2"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4.5 12.75l6 6 9-13.5"
                    />
                  </svg>

                </div>

                <h2 className="text-xl font-semibold text-white tracking-tight">
                  Request Received!
                </h2>

                <p className="text-xs text-zinc-400 leading-relaxed max-w-sm mx-auto">
                  Thank you for reaching out,{" "}
                  <span className="text-white font-medium">
                    {formData.contactName}
                  </span>
                  . Our team will review{" "}
                  <span className="text-white font-medium">
                    {formData.brandName}
                  </span>
                  &apos;s details and contact you at{" "}
                  <span className="text-white font-medium">
                    {formData.email}
                  </span>{" "}
                  within 24 hours to discuss the next steps.
                </p>

                <div className="pt-6">

                  <Link
                    href="/"
                    className="inline-flex h-9 items-center justify-center rounded-xl bg-zinc-800/90 px-5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 hover:text-white transition-all ring-1 ring-white/10"
                  >
                    Return to Homepage
                  </Link>

                </div>

              </motion.div>

            )}

          </AnimatePresence>

        </motion.div>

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
                <rect
                  x="3"
                  y="3"
                  width="18"
                  height="18"
                  rx="5"
                  strokeWidth="1.8"
                />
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
            &copy; {new Date().getFullYear()} Quant Logic LLP. All rights reserved.
          </p>

          <p className="text-zinc-700">
            Made for smarter shopping in Qatar.
          </p>

        </div>

      </footer>

    </div>
  );
}
