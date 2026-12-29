
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const navItems = [
    { name: "Home", path: "/" },
    { name: "Deals", path: "/deals" },
    // { name: "Blog", path: "/blog" },
    { name: "Support & Suggestions", path: "/support" },
  ];

  const socials = [
    {
      name: "Instagram",
      url: "https://www.instagram.com/bigdealzorg/?hl=en",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="18" cy="6" r="1" fill="currentColor" stroke="none" />
        </svg>
      ),
    },
    {
      name: "Facebook",
      url: "https://www.facebook.com/bigdealzqa/",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
          <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.7V3.7c-.8-.1-1.7-.2-2.5-.2-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.8v8h3.4z" />
        </svg>
      ),
    },
  ];

  const SocialLinks = ({ mobile = false }: { mobile?: boolean }) => (
    <div className={`flex items-center ${mobile ? "gap-4 justify-center" : "gap-2"}`}>
      {socials.map((social) => (
        <a
          key={social.name}
          href={social.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Follow Big Dealz on ${social.name}`}
          title={social.name}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-800/70 bg-zinc-900/50 text-zinc-400 transition-all duration-200 hover:border-blue-500/40 hover:bg-blue-600/10 hover:text-blue-400"
        >
          {social.icon}
        </a>
      ))}
    </div>
  );

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isScrolled ? "pt-0 px-0" : "pt-4 px-4 max-w-6xl mx-auto"
      }`}
    >
      <div
        className={`flex h-16 items-center justify-between transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] backdrop-blur-xl ${
          isScrolled
            ? "w-full rounded-none border-b border-zinc-800/80 bg-zinc-950/85 px-4 sm:px-12 shadow-2xl shadow-black/60"
            : "w-full rounded-full border border-zinc-800/80 bg-zinc-950/60 px-4 py-2 shadow-2xl shadow-black/80"
        }`}
      >
        {/* Brand Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-full px-1 py-1 transition-transform duration-300 hover:scale-105 shrink-0"
        >
          <Image
            className="h-9 w-auto opacity-95 sm:h-11"
            src="/bglesslogo.png"
            alt="Big Dealz logo"
            width={75}
            height={75}
            priority
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1.5 rounded-full border border-zinc-800/60 bg-zinc-900/40 p-1.5 backdrop-blur-md">
          {navItems.map((item) => {
            const isActive = pathname === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`relative rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-zinc-800/90 text-white shadow-sm ring-1 ring-white/10"
                    : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/40"
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden lg:block">
            <SocialLinks />
          </div>

          <div className="hidden sm:flex items-center gap-2.5 sm:gap-4">
            {/* <Link
              href="/login"
              className="rounded-full px-3.5 py-2 text-sm font-medium text-zinc-400 hover:text-white transition-colors"
            >
              Log In
            </Link> */}

            <Link
              href="/addyourbrand"
              className="relative inline-flex items-center justify-center rounded-full bg-blue-600 px-5 py-2 text-sm font-medium text-white transition-all duration-200 hover:bg-blue-500 active:scale-95 shadow-[0_0_20px_rgba(37,99,235,0.35)] hover:shadow-[0_0_25px_rgba(37,99,235,0.5)] border border-blue-400/30 shrink-0"
            >
              Add Your Brand
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle Navigation Menu"
            aria-expanded={mobileMenuOpen}
            className="md:hidden flex items-center justify-center rounded-full p-2 text-zinc-400 hover:text-white hover:bg-zinc-800/60 transition-colors"
          >
            <svg
              className="w-6 h-6 transition-transform duration-200"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {mobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-2 rounded-2xl border border-zinc-800/80 bg-zinc-950/95 p-4 shadow-2xl backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-200">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.path;
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-zinc-800/90 text-white font-semibold"
                      : "text-zinc-400 hover:text-white hover:bg-zinc-900"
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 border-t border-zinc-900 pt-4 flex flex-col gap-3">
            <SocialLinks mobile />

            <Link
              href="/login"
              className="w-full text-center rounded-xl border border-zinc-800 py-2.5 text-sm font-medium text-zinc-300 hover:bg-zinc-900 hover:text-white transition-colors"
            >
              Log In
            </Link>

            <Link
              href="/addyourbrand"
              className="w-full text-center rounded-xl bg-blue-600 py-2.5 text-sm font-medium text-white shadow-[0_0_20px_rgba(37,99,235,0.35)] border border-blue-400/30 transition-all hover:bg-blue-500 active:scale-95"
            >
              Add Your Brand
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
