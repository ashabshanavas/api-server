"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Navbar from "../components/header";

export const posts = [
  {
    slug: "introducing-smart-shopping-lists",
    title: "Introducing Smart Shopping Lists & Instant Deal Alerts",
    excerpt:
      "Discover how our new feature automatically aggregates flyer deals and organizes your shopping list by hypermarket aisles.",
    category: "Features",
    readTime: "3 min read",
    date: "Jul 20, 2026",
    content: "Full content for introducing smart shopping lists..."
  },
  {
    slug: "partner-portal-analytics-v2",
    title: "New Partner Dashboard: Real-Time Shopper Intent Analytics",
    excerpt:
      "Brands can now track high-intent shoppers, impression counts, and offer conversion rates with our updated analytics suite.",
    category: "Features",
    readTime: "4 min read",
    date: "Jul 12, 2026",
    content: "Full content for partner dashboard..."
  },
  {
    slug: "expanded-hypermarket-catalog-support",
    title: "Expanded Catalog Support Across 50+ Regional Outlets",
    excerpt:
      "We've added seamless digital catalog browsing for major hypermarket partners, making weekly deals easier to discover.",
    category: "Updates",
    readTime: "3 min read",
    date: "Jun 28, 2026",
    content: "Full content for catalog support..."
  },
  {
    slug: "big-dealz-2026-roadmap",
    title: "What’s Coming Next to Big Dealz: Q3 & Q4 Feature Roadmap",
    excerpt:
      "An insider look at upcoming features, including shared family shopping lists, store location filters, and deal comparison tools.",
    category: "Company",
    readTime: "4 min read",
    date: "Jun 15, 2026",
    content: "Full content for roadmap..."
  },
];

const categories = ["All Posts", "Features", "Updates", "Company"];

export default function Blog() {
  const [selectedCategory, setSelectedCategory] = useState("All Posts");

  const filteredPosts =
    selectedCategory === "All Posts"
      ? posts
      : posts.filter((post) => post.category === selectedCategory);

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-between bg-zinc-950 font-sans text-zinc-100 selection:bg-white selection:text-black antialiased">
      {/* Ambient Radial Gradient Background */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-96 w-full max-w-5xl bg-gradient-to-b from-blue-500/15 via-sky-500/5 to-transparent blur-3xl" />

      <Navbar />

      <main className="z-10 flex flex-1 flex-col items-center px-6 max-w-5xl w-full my-auto pt-24 pb-16">
        {/* Header Section */}
        <div className="text-center max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400">
            <span>Product Updates & Insights</span>
          </div>

          <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl text-white">
            News &{" "}
            <span className="bg-gradient-to-r from-blue-400 via-sky-200 to-zinc-400 bg-clip-text text-transparent">
              Updates.
            </span>
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-zinc-400 max-w-xl mx-auto">
            Stay tuned with the latest announcements, feature releases, and platform updates directly from the Big Dealz team.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25 scale-105"
                    : "border border-zinc-800/80 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700 hover:text-white hover:bg-zinc-900/80"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Blog Post Cards Grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
          {filteredPosts.map((post) => (
            <article
              key={post.slug}
              className="group relative flex flex-col justify-between rounded-2xl border border-zinc-900/90 bg-zinc-900/30 p-7 transition-all duration-300 hover:-translate-y-1 hover:border-zinc-800 hover:bg-zinc-900/70 hover:shadow-2xl hover:shadow-blue-500/10"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-zinc-500 mb-4">
                  <span className="rounded-full bg-blue-500/10 px-2.5 py-1 text-[11px] font-medium text-blue-400 border border-blue-500/20">
                    {post.category}
                  </span>
                  <span>{post.readTime}</span>
                </div>

                <h2 className="text-lg font-semibold text-white group-hover:text-blue-300 transition-colors leading-snug">
                  <Link href={`/blog/${post.slug}`}>
                    <span className="absolute inset-0" />
                    {post.title}
                  </Link>
                </h2>

                <p className="mt-3 text-xs sm:text-sm text-zinc-400 leading-relaxed line-clamp-3">
                  {post.excerpt}
                </p>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-zinc-800/60 pt-4 text-xs text-zinc-500">
                <span>{post.date}</span>
                <span className="font-medium text-zinc-400 group-hover:text-blue-400 transition-colors flex items-center gap-1.5">
                  Read article 
                  <span className="transition-transform group-hover:translate-x-1">&rarr;</span>
                </span>
              </div>
            </article>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="z-10 w-full border-t border-zinc-900/80 py-6 text-center text-xs text-zinc-600">
        &copy; {new Date().getFullYear()} Quant Logic LLP. All rights reserved.
      </footer>
    </div>
  );
}