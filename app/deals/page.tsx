"use client";

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import Image from "next/image";
import Navbar from "../components/header";

interface Flyer {
  id: string;
  shopName: string;
  offerName: string;
  pages: string[];
  expiryDate: string;
  isActive: boolean;
  totalPages: number;
  thumbnail: string;
  birthtime: string;
}

interface ApiResponse {
  success: boolean;
  data: {
    flyers: Flyer[];
  };
}

type QuickFilter = "all" | "expiring_soon" | "newly_added" | "multipage";

export default function DealsPage() {
  const [flyers, setFlyers] = useState<Flyer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedShop, setSelectedShop] = useState<string>("all");
  const [activeQuickFilter, setActiveQuickFilter] = useState<QuickFilter>("all");

  const [activeFlyer, setActiveFlyer] = useState<Flyer | null>(null);
  const [activePageIdx, setActivePageIdx] = useState(0);

  const touchStartX = useRef<number | null>(null);

  // Fetch Flyers with Mobile Network Safeguards
  const fetchFlyers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000); // 12s timeout for mobile

      const res = await fetch("https://bigdealz.org/api/v1/flyers/", {
        method: "GET",
        headers: {
          "Accept": "application/json",
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!res.ok) throw new Error(`HTTP Error ${res.status}`);

      const json: ApiResponse = await res.json();

      if (json.success && Array.isArray(json.data?.flyers)) {
        setFlyers(json.data.flyers);
      } else {
        setFlyers([]);
      }
    } catch (err: any) {
      if (err.name === "AbortError") {
        setError("Network timed out. Please check your connection.");
      } else {
        setError("Unable to load flyer catalogs at this moment.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFlyers();
  }, [fetchFlyers]);

  const formatShopName = (slug: string) => {
    if (!slug) return "Store";
    return slug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  };

  const formatOfferName = (name: string) => {
    if (!name) return "Special Promotion";
    return name
      .replace(/_\d{4}-\d{2}-\d{2}$/, "")
      .replace(/__/g, " & ")
      .replace(/_/g, " ");
  };

  const isExpiringSoon = (expiryDateStr: string) => {
    if (!expiryDateStr) return false;
    const expiry = new Date(expiryDateStr);
    const now = new Date();
    const diffDays = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= 3;
  };

  const shopCounts = useMemo(() => {
    const counts: Record<string, number> = { all: flyers.length };
    flyers.forEach((f) => {
      if (f.shopName) {
        counts[f.shopName] = (counts[f.shopName] || 0) + 1;
      }
    });
    return counts;
  }, [flyers]);

  const uniqueShops = useMemo(() => Object.keys(shopCounts), [shopCounts]);

  const filteredFlyers = useMemo(() => {
    let result = flyers.filter((flyer) => {
      const matchesShop = selectedShop === "all" || flyer.shopName === selectedShop;
      const matchesSearch =
        flyer.offerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        flyer.shopName?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesShop && matchesSearch && (flyer.isActive ?? true);
    });

    if (activeQuickFilter === "expiring_soon") {
      result = result.filter((f) => isExpiringSoon(f.expiryDate));
    } else if (activeQuickFilter === "multipage") {
      result = result.filter((f) => f.totalPages > 1);
    } else if (activeQuickFilter === "newly_added") {
      result = [...result].sort(
        (a, b) => new Date(b.birthtime || 0).getTime() - new Date(a.birthtime || 0).getTime()
      );
    }

    return result;
  }, [flyers, selectedShop, searchQuery, activeQuickFilter]);

  const handleNextPage = useCallback(() => {
    if (!activeFlyer) return;
    setActivePageIdx((prev) => (prev < activeFlyer.totalPages - 1 ? prev + 1 : prev));
  }, [activeFlyer]);

  const handlePrevPage = useCallback(() => {
    setActivePageIdx((prev) => (prev > 0 ? prev - 1 : prev));
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diffX = touchStartX.current - e.changedTouches[0].clientX;
    if (diffX > 40) handleNextPage();
    if (diffX < -40) handlePrevPage();
    touchStartX.current = null;
  };

  return (
    <div className="min-h-screen bg-zinc-950 font-sans text-zinc-100 antialiased selection:bg-white selection:text-black">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-24 pb-16">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-zinc-900 pb-4 gap-2">
          <div className="flex items-baseline gap-3">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
              Supermarket Flyers
            </h1>
            <span className="text-xs text-zinc-500 font-mono">
              {filteredFlyers.length} active
            </span>
          </div>
          <p className="text-xs text-zinc-500">
            Updated daily across Qatar markets
          </p>
        </div>

        {/* Search & Store Controls */}
        <div className="mt-6 flex flex-col gap-4">
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Search by product, offer, or store..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-12 w-full rounded-2xl border border-zinc-800 bg-zinc-900/60 px-4 pl-11 pr-10 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-zinc-700 focus:bg-zinc-900"
            />
            <svg
              className="absolute left-4 top-3.5 h-5 w-5 text-zinc-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3.5 top-3.5 text-xs text-zinc-500 hover:text-zinc-300"
              >
                ✕
              </button>
            )}
          </div>

          {/* Quick Filters */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {[
              { id: "all", label: "All Offers" },
              { id: "expiring_soon", label: "🔥 Expiring Soon" },
              { id: "newly_added", label: "✨ Newly Added" },
              { id: "multipage", label: "📖 Full Catalogs" },
            ].map((tag) => (
              <button
                key={tag.id}
                onClick={() => setActiveQuickFilter(tag.id as QuickFilter)}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                  activeQuickFilter === tag.id
                    ? "bg-blue-600 text-white"
                    : "border border-zinc-800 bg-zinc-900/60 text-zinc-400"
                }`}
              >
                {tag.label}
              </button>
            ))}
          </div>

          {/* Store Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-zinc-900/80">
            {uniqueShops.map((shop) => (
              <button
                key={shop}
                onClick={() => setSelectedShop(shop)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium transition-all ${
                  selectedShop === shop
                    ? "bg-zinc-100 text-black font-semibold"
                    : "border border-zinc-800 bg-zinc-900/40 text-zinc-400"
                }`}
              >
                <span>{shop === "all" ? "All Stores" : formatShopName(shop)}</span>
                <span className="rounded-full bg-zinc-800/80 px-2 py-0.5 text-[10px] text-zinc-300">
                  {shopCounts[shop]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="animate-pulse">
                <div className="aspect-[3/4] w-full rounded-xl bg-zinc-900" />
                <div className="mt-2.5 h-3 w-3/4 rounded bg-zinc-900" />
              </div>
            ))}
          </div>
        )}

        {/* Error / Retry State */}
        {error && !loading && (
          <div className="mt-12 text-center">
            <p className="text-xs text-zinc-400">{error}</p>
            <button
              onClick={fetchFlyers}
              className="mt-3 rounded-full bg-zinc-800 px-4 py-1.5 text-xs font-medium text-zinc-200"
            >
              Retry Connection
            </button>
          </div>
        )}

        {/* Catalog Grid */}
        {!loading && !error && filteredFlyers.length > 0 && (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {filteredFlyers.map((flyer) => (
              <div
                key={flyer.id}
                onClick={() => {
                  setActiveFlyer(flyer);
                  setActivePageIdx(0);
                }}
                className="group cursor-pointer transition active:scale-95"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl border border-zinc-900 bg-zinc-900/50">
                  <Image
                    src={flyer.thumbnail || flyer.pages?.[0] || "/placeholder.jpg"}
                    alt={flyer.offerName || "Flyer"}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                  {isExpiringSoon(flyer.expiryDate) && (
                    <span className="absolute top-2 left-2 rounded bg-amber-400 px-1.5 py-0.5 text-[9px] font-semibold text-black">
                      Ends Soon
                    </span>
                  )}
                  <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-[10px] text-zinc-300">
                    {flyer.totalPages || flyer.pages?.length || 1}P
                  </span>
                </div>
                <div className="mt-2 px-0.5">
                  <p className="text-[11px] text-blue-400">{formatShopName(flyer.shopName)}</p>
                  <h3 className="truncate text-xs font-medium text-zinc-200">{formatOfferName(flyer.offerName)}</h3>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Fullscreen Interactive Flyer Viewer */}
      {activeFlyer && (
        <div className="fixed inset-0 z-50 flex flex-col bg-zinc-950/98 backdrop-blur-xl">
          <div className="flex h-14 items-center justify-between border-b border-zinc-900 px-4">
            <h2 className="text-xs font-medium text-white truncate max-w-xs">
              {formatOfferName(activeFlyer.offerName)}
            </h2>
            <button onClick={() => setActiveFlyer(null)} className="text-xs text-zinc-400 p-2">
              Close ✕
            </button>
          </div>

          <div
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative flex-1 p-2 flex items-center justify-center bg-black/80"
          >
            <div className="relative h-full w-full flex items-center justify-center">
              <Image
                src={activeFlyer.pages[activePageIdx] || activeFlyer.thumbnail}
                alt={`Page ${activePageIdx + 1}`}
                fill
                unoptimized
                className="object-contain"
              />
            </div>
          </div>

          <div className="border-t border-zinc-900 p-3 flex items-center justify-between text-xs text-zinc-400">
            <span>Page {activePageIdx + 1} of {activeFlyer.totalPages}</span>
            <div className="flex gap-3">
              <button disabled={activePageIdx === 0} onClick={handlePrevPage} className="disabled:opacity-30">Prev</button>
              <button disabled={activePageIdx === activeFlyer.totalPages - 1} onClick={handleNextPage} className="disabled:opacity-30">Next</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}