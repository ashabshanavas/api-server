"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Navbar from "@/app/components/header";// Adjust path to match your layout

export default function BrandDashboardPage() {
  const params = useParams();
  const brandId = (params?.id as string) || "lulu-hypermarket";

  // Convert slug to clean title
  const brandName = brandId
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  const [isUploading, setIsUploading] = useState(false);

  // Mock flyer/catalog state
  const [flyers, setFlyers] = useState([
    {
      id: "flyer-101",
      title: "Weekend Super Saver Flyer",
      validity: "Jul 25 - Jul 30, 2026",
      status: "Active",
      views: "14.2k",
      saves: "1,840",
      itemsCount: 42,
    },
    {
      id: "flyer-102",
      title: "Electronics & Household Mega Sale",
      validity: "Jul 15 - Jul 28, 2026",
      status: "Expiring Soon",
      views: "28.9k",
      saves: "3,110",
      itemsCount: 85,
    },
    {
      id: "flyer-103",
      title: "Fresh Grocery Special Deals",
      validity: "Jul 10 - Jul 17, 2026",
      status: "Expired",
      views: "19.5k",
      saves: "2,050",
      itemsCount: 30,
    },
  ]);

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-between bg-zinc-950 font-sans text-zinc-100 selection:bg-white selection:text-black antialiased">
      {/* Blue Ambient Light Spotlight */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-96 w-full max-w-5xl bg-gradient-to-b from-blue-500/20 via-sky-500/10 to-transparent blur-3xl" />

      {/* Navigation */}
      <Navbar />

      {/* Main Container */}
      <main className="z-10 flex flex-1 flex-col items-center px-4 sm:px-6 max-w-5xl w-full py-8 my-auto">
        
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full border-b border-zinc-800/80 pb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
              <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                Partner Dashboard
              </span>
            </div>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white">
              {brandName}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsUploading(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white transition-all hover:bg-blue-500 active:scale-95 shadow-lg shadow-blue-500/20 border border-blue-400/30 cursor-pointer"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Upload New Flyer
            </button>
          </div>
        </div>

        {/* Analytics Overview Cards */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
          <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-5 backdrop-blur-xl ring-1 ring-white/5">
            <p className="text-xs font-medium text-zinc-400">Total Flyer Impressions</p>
            <p className="mt-2 text-2xl font-semibold text-white">62.6k</p>
            <span className="mt-1 inline-block text-[11px] text-emerald-400">↑ 18.2% from last week</span>
          </div>

          <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-5 backdrop-blur-xl ring-1 ring-white/5">
            <p className="text-xs font-medium text-zinc-400">Shopping List Saves</p>
            <p className="mt-2 text-2xl font-semibold text-white">7,000+</p>
            <span className="mt-1 inline-block text-[11px] text-emerald-400">↑ 12.4% engagement rate</span>
          </div>

          <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-5 backdrop-blur-xl ring-1 ring-white/5">
            <p className="text-xs font-medium text-zinc-400">Active Catalogs</p>
            <p className="mt-2 text-2xl font-semibold text-white">2 Live</p>
            <span className="mt-1 inline-block text-[11px] text-zinc-500">1 Expired catalog archived</span>
          </div>
        </div>

        {/* Flyer Management Table */}
        <div className="mt-10 w-full rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-6 backdrop-blur-xl shadow-xl ring-1 ring-white/5">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-medium text-white">Catalog & Flyer Library</h2>
            <span className="text-xs text-zinc-500">{flyers.length} total entries</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-300">
              <thead className="border-b border-zinc-800 bg-zinc-950/40 text-zinc-400 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4 font-medium">Flyer Title</th>
                  <th className="py-3 px-4 font-medium">Validity</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Views</th>
                  <th className="py-3 px-4 font-medium">Saves</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {flyers.map((flyer) => (
                  <tr key={flyer.id} className="hover:bg-zinc-800/30 transition-colors">
                    <td className="py-3.5 px-4 font-medium text-white">{flyer.title}</td>
                    <td className="py-3.5 px-4 text-zinc-400">{flyer.validity}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-medium border ${
                          flyer.status === "Active"
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : flyer.status === "Expiring Soon"
                            ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                            : "bg-zinc-800/80 text-zinc-500 border-zinc-700/50"
                        }`}
                      >
                        {flyer.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-300">{flyer.views}</td>
                    <td className="py-3.5 px-4 text-zinc-300">{flyer.saves}</td>
                    <td className="py-3.5 px-4 text-right">
                      <button className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Simple Upload Modal Mock */}
      {isUploading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-semibold text-white">Upload New Flyer Catalog</h3>
            <p className="text-xs text-zinc-400">
              Upload a PDF catalog or image sequence to publish across Big Dealz.
            </p>
            
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-900/30 p-8 text-center hover:border-zinc-700 transition-colors cursor-pointer">
              <svg className="h-8 w-8 text-zinc-500 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 0115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <p className="text-xs text-zinc-300 font-medium">Click or drag PDF catalog here</p>
              <p className="text-[10px] text-zinc-500 mt-1">Maximum file size: 25MB</p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setIsUploading(false)}
                className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  alert("Flyer catalog uploaded successfully!");
                  setIsUploading(false);
                }}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500 transition-colors"
              >
                Publish Catalog
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="z-10 py-6 text-xs text-zinc-600">
        &copy; {new Date().getFullYear()} Quant Logic LLP. All rights reserved.
      </footer>
    </div>
  );
}