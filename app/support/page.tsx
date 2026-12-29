
"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "../components/header";

export default function Support() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    category: "General Enquiry",
    subject: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/support", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to submit your message.");
      }

      setSubmitted(true);
      setFormData({
        name: "",
        email: "",
        category: "General Enquiry",
        subject: "",
        message: "",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-between bg-zinc-950 font-sans text-zinc-100 selection:bg-white selection:text-black antialiased">
      {/* Blue Ambient Light */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-96 w-full max-w-4xl -translate-x-1/2 bg-gradient-to-b from-blue-500/20 via-sky-500/10 to-transparent blur-3xl" />

      <Navbar />

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center px-6 py-16 text-center">
        {/* Heading */}
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/10 px-4 py-2 text-xs font-medium text-blue-300">
          We're listening
        </div>

        <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          Support &{" "}
          <span className="bg-gradient-to-r from-blue-400 via-sky-200 to-zinc-400 bg-clip-text text-transparent">
            Suggestions
          </span>
        </h1>

        <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-400">
          Found a problem? Have an idea that could make Big Dealz better?
          We'd love to hear from you. Send us a message and our team will
          review it.
        </p>

        {/* Categories */}
        <div className="mt-12 grid w-full grid-cols-1 gap-5 text-left sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 transition hover:border-blue-500/40">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.7">
                <path d="M12 9v4m0 4h.01M10.3 3.8 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.2a2 2 0 0 0-3.4 0Z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h2 className="text-base font-medium text-white">Report a Problem</h2>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              Something isn't working? Let us know so we can investigate and fix it.
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 transition hover:border-blue-500/40">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.7">
                <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" strokeLinecap="round" strokeLinejoin="round" />
                <path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h2 className="text-base font-medium text-white">Suggest a Feature</h2>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              Have an idea for a new feature or improvement? Help shape the future of Big Dealz.
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 transition hover:border-blue-500/40">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.7">
                <path d="M4 5h16v12H8l-4 3V5Z" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M8 9h8M8 13h5" strokeLinecap="round" />
              </svg>
            </div>
            <h2 className="text-base font-medium text-white">General Enquiry</h2>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              Questions, feedback, or anything else? We're happy to hear from you.
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="mt-12 w-full max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 text-left shadow-2xl shadow-black/20 sm:p-9">
          {submitted ? (
            <div className="py-12 text-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                <svg viewBox="0 0 24 24" fill="none" className="h-8 w-8" stroke="currentColor" strokeWidth="2">
                  <path d="m5 12 4 4L19 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>

              <h2 className="text-2xl font-semibold text-white">
                Message received!
              </h2>
              <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-zinc-400">
                Thank you for reaching out. Your message has been sent to
                the Big Dealz team. We appreciate your feedback!
              </p>

              <button
                onClick={() => setSubmitted(false)}
                className="mt-8 rounded-full bg-blue-600 px-7 py-3 text-sm font-medium text-white transition hover:bg-blue-500"
              >
                Send another message
              </button>
            </div>
          ) : (
            <>
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-white">
                  Get in touch
                </h2>
                <p className="mt-2 text-sm text-zinc-400">
                  Tell us what's on your mind. All fields marked with * are required.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs font-medium text-zinc-300">
                      Your Name *
                    </label>
                    <input
                      name="name"
                      type="text"
                      required
                      maxLength={100}
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your name"
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-medium text-zinc-300">
                      Email Address *
                    </label>
                    <input
                      name="email"
                      type="email"
                      required
                      maxLength={254}
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    What is this about? *
                  </label>
                  <select
                    name="category"
                    required
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-blue-500"
                  >
                    <option>General Enquiry</option>
                    <option>Report a Problem</option>
                    <option>Feature Suggestion</option>
                    <option>Product or Price Issue</option>
                    <option>Flyer or Store Information</option>
                    <option>Account or Technical Support</option>
                    <option>Business or Partnership Enquiry</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    Subject *
                  </label>
                  <input
                    name="subject"
                    type="text"
                    required
                    maxLength={150}
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="Briefly describe your message"
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-300">
                    Your Message *
                  </label>
                  <textarea
                    name="message"
                    required
                    minLength={10}
                    maxLength={5000}
                    rows={6}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell us more about your issue, suggestion, or question..."
                    className="w-full resize-y rounded-xl border border-zinc-800 bg-zinc-950/70 px-4 py-3 text-sm leading-relaxed text-white outline-none transition placeholder:text-zinc-600 focus:border-blue-500"
                  />
                  <p className="mt-2 text-right text-xs text-zinc-600">
                    {formData.message.length}/5000
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-6 text-sm font-medium text-white shadow-lg shadow-blue-500/20 transition hover:bg-blue-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Sending...
                    </>
                  ) : (
                    <>
                      Send Message
                      <span aria-hidden="true">→</span>
                    </>
                  )}
                </button>

                <p className="text-center text-xs leading-relaxed text-zinc-600">
                  By submitting this form, you agree that we may use your
                  information to respond to your enquiry. See our{" "}
                  <Link
                    href="/privacy-policy"
                    className="text-blue-400 hover:text-blue-300"
                  >
                    Privacy Policy
                  </Link>
                  .
                </p>
              </form>
            </>
          )}
        </div>

      </main>

      <footer className="relative z-10 w-full border-t border-white/5 py-6 text-center text-xs text-zinc-600">
        © {new Date().getFullYear()} QUANTLOGIC SOLUTIONS LLP. All rights reserved.
      </footer>
    </div>
  );
}
