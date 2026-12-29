import Link from "next/link";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import Navbar from "@/app/components/header";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, Calendar, Share2, ArrowRight } from "lucide-react";

// Local blog post data with rich Markdown and extra metadata
const posts = [
  {
    slug: "introducing-smart-shopping-lists",
    title: "Introducing Smart Shopping Lists & Instant Deal Alerts",
    excerpt: "Discover how our new feature automatically aggregates flyer deals and organizes your shopping list by hypermarket aisles.",
    category: "Features",
    readTime: "3 min read",
    date: "Jul 20, 2026",
    coverImage: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80",
    author: {
      name: "Alex Rivera",
      role: "Head of Product",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    },
    content: `
## Simplify Your Weekly Grocery Run

Managing weekly grocery shopping across multiple stores can be overwhelming. With our new **Smart Shopping Lists**, deals are automatically aggregated and organized directly by store layout.

### Key Highlights
* **Automated Aggregation:** Deal flyers parsed instantly into structured lists.
* **Aisle Sorting:** Items are organized by hypermarket aisles to save time.
* **Instant Alerts:** Get notified the moment your saved items go on sale.

> "Our goal is to save shoppers both money and time every time they walk into a hypermarket."

#### How to Get Started
1. Open the Big Dealz app.
2. Tap **Create List** and choose your local hypermarket.
3. Watch your savings add up automatically!
    `,
  },
  {
    slug: "partner-portal-analytics-v2",
    title: "New Partner Dashboard: Real-Time Shopper Intent Analytics",
    excerpt: "Brands can now track high-intent shoppers, impression counts, and offer conversion rates with our updated analytics suite.",
    category: "Features",
    readTime: "4 min read",
    date: "Jul 12, 2026",
    coverImage: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
    author: {
      name: "Sarah Chen",
      role: "Lead Analytics Engineer",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
    },
    content: `
## Deep Insights for Retail Partners

Our updated **Partner Dashboard** gives brands direct visibility into high-intent shoppers, offer conversion rates, and real-time product demand.

### What's New in V2
* **Impression Analytics:** Track exact view counts on active promotions.
* **Conversion Tracking:** Measure how many users added flyer items to active shopping lists.
* **Regional Heatmaps:** See demand spikes across different outlets in real time.
    `,
  },
];

interface BlogPostPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;

  // Find post matching current slug
  const post = posts.find((p) => p.slug === slug);

  if (!post) {
    notFound();
  }

  // Get next post for bottom recommendation block
  const otherPosts = posts.filter((p) => p.slug !== slug);
  const nextPost = otherPosts[0];

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-between bg-zinc-950 font-sans text-zinc-100 antialiased selection:bg-blue-500 selection:text-white">
      {/* Blue Ambient Glow */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-96 w-full max-w-5xl bg-gradient-to-b from-blue-600/15 via-sky-500/5 to-transparent blur-3xl" />

      <Navbar />

      <main className="z-10 flex flex-1 flex-col items-center max-w-4xl w-full px-6 py-10">
        {/* Top Controls Header */}
        <div className="w-full flex items-center justify-between mb-8">
          <Link
            href="/blog"
            className="group inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-white transition-colors py-2 px-3.5 rounded-full bg-zinc-900/50 border border-zinc-800/80 hover:border-zinc-700"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            Back to articles
          </Link>

          <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400 border border-blue-500/20">
            {post.category}
          </span>
        </div>

        {/* Hero Title Header */}
        <header className="w-full max-w-3xl text-center flex flex-col items-center mt-2">
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl leading-[1.15]">
            {post.title}
          </h1>

          <p className="mt-4 text-base text-zinc-400 leading-relaxed max-w-2xl">
            {post.excerpt}
          </p>

          {/* Author & Meta Bar */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 border-y border-zinc-900 py-4 w-full text-xs text-zinc-400">
            <div className="flex items-center gap-2.5">
              <Image
                src={post.author.avatar}
                alt={post.author.name}
                width={32}
                height={32}
                className="rounded-full object-cover border border-zinc-700"
              />
              <div className="text-left">
                <p className="font-medium text-zinc-200">{post.author.name}</p>
                <p className="text-[11px] text-zinc-500">{post.author.role}</p>
              </div>
            </div>

            <div className="h-4 w-px bg-zinc-800 hidden sm:block" />

            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-zinc-500" />
              <span>{post.date}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-zinc-500" />
              <span>{post.readTime}</span>
            </div>
          </div>
        </header>

        {/* Cover Image Banner */}
        <div className="relative my-10 h-72 sm:h-96 w-full overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900 shadow-2xl">
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            priority
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 896px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/60 via-transparent to-transparent" />
        </div>

        {/* Article Body Content */}
        <article className="w-full max-w-3xl">
          <div className="prose prose-invert prose-blue max-w-none 
            prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-white
            prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4
            prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3
            prose-p:text-zinc-300 prose-p:leading-relaxed prose-p:text-base prose-p:mb-5
            prose-ul:my-4 prose-ul:list-disc prose-ul:pl-6 prose-li:text-zinc-300 prose-li:mb-2
            prose-blockquote:border-l-2 prose-blockquote:border-blue-500 prose-blockquote:bg-blue-500/5 prose-blockquote:py-3 prose-blockquote:px-5 prose-blockquote:rounded-r-xl prose-blockquote:text-zinc-200 prose-blockquote:not-italic
            prose-a:text-blue-400 hover:prose-a:text-blue-300 prose-a:no-underline hover:prose-a:underline"
          >
            <ReactMarkdown>{post.content}</ReactMarkdown>
          </div>
        </article>

        {/* Bottom Social / Next Read Section */}
        <div className="w-full max-w-3xl mt-16 pt-8 border-t border-zinc-900 flex flex-col gap-8">
          {/* Next Post Recommendation Card */}
          {nextPost && (
            <div className="rounded-2xl border border-zinc-900 bg-zinc-900/40 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-zinc-800 transition-all">
              <div>
                <span className="text-[11px] font-medium text-zinc-500 uppercase tracking-wider">
                  Up next
                </span>
                <h3 className="text-base font-medium text-white mt-1">
                  {nextPost.title}
                </h3>
              </div>
              <Link
                href={`/blog/${nextPost.slug}`}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors shrink-0"
              >
                Read article <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      </main>

      <footer className="z-10 py-6 text-xs text-zinc-600">
        &copy; {new Date().getFullYear()} Quant Logic LLP. All rights reserved.
      </footer>
    </div>
  );
}