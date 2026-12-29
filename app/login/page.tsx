
"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "../components/header";
import { motion } from "framer-motion";

function safeRedirectPath(path: string | null): string | null {
  if (!path || !path.startsWith("/") || path.startsWith("//")) return null;
  return path;
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorMsg(
          data.error ??
            "Invalid credentials. Please verify your email and password."
        );
        return;
      }

      const redirect = safeRedirectPath(searchParams.get("redirect"));

      if (redirect) {
        router.push(redirect);
        router.refresh();
        return;
      }

      if (data.role === "admin") {
        router.push("/admin");
      } else if (data.role === "brand" && data.brandId) {
        router.push(`/brand/${data.brandId}`);
      } else {
        router.push("/");
      }

      router.refresh();
    } catch {
      setErrorMsg(
        "Unable to connect to authentication services. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-between bg-zinc-950 font-sans text-zinc-100 selection:bg-white selection:text-black antialiased overflow-hidden">
      {/* Blue Ambient Light Spotlight */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-96 w-full max-w-4xl bg-gradient-to-b from-blue-500/20 via-sky-500/10 to-transparent blur-3xl animate-pulse" />

      {/* Header */}
      <Navbar />

      {/* Main Login Card */}
      <main className="z-10 flex flex-1 items-center justify-center px-4 py-16 w-full max-w-lg my-auto">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full rounded-3xl border border-zinc-800/80 bg-zinc-900/40 p-8 sm:p-10 backdrop-blur-2xl shadow-2xl shadow-black/80 ring-1 ring-white/5 relative overflow-hidden"
        >
          <div className="text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Partner Portal Login
            </h1>
            <p className="mt-2 text-xs text-zinc-400 leading-relaxed max-w-sm mx-auto">
              Sign in to manage your weekly hypermarket flyers, catalogs, and
              store campaign analytics.
            </p>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-center text-xs font-medium text-red-400">
              {errorMsg}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                Business Email <span className="text-blue-400">*</span>
              </label>

              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="manager@hypermarket.com"
                className="w-full rounded-xl border border-zinc-800/90 bg-zinc-950 px-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 hover:border-zinc-700 transition-all"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="password"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Password <span className="text-blue-400">*</span>
                </label>

                <Link
                  href="/forgot-password"
                  className="text-[11px] font-medium text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-zinc-800/90 bg-zinc-950 px-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 hover:border-zinc-700 transition-all pr-14"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] font-medium text-zinc-400 hover:text-zinc-200 transition-colors select-none"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="mt-6 flex w-full h-11 items-center justify-center rounded-xl bg-blue-600 text-xs font-medium text-white transition-all hover:bg-blue-500 active:scale-[0.98] shadow-lg shadow-blue-500/25 border border-blue-400/30 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Authenticating...
                </span>
              ) : (
                "Sign In to Portal"
              )}
            </motion.button>
          </form>

          <p className="mt-8 text-center text-xs text-zinc-500">
            Need to feature your brand?{" "}
            <Link
              href="/addyourbrand"
              className="font-medium text-white hover:underline transition-all"
            >
              Add Your Brand
            </Link>
          </p>
        </motion.div>
      </main>

      <footer className="z-10 py-6 text-xs text-zinc-600">
        &copy; {new Date().getFullYear()} Quantlogic Solutions LLP. All rights
        reserved.
      </footer>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-400 text-sm">
          Loading login...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
