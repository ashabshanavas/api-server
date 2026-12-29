"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppSidebar, TabType } from "./appsidebar";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

// Import page views
import Overview from "./pages/overview";
import { AnalyticsView } from "./pages/analytics";
import { Products } from "./pages/products";
import { Flyers } from "./pages/flyers";
import { Shouts } from "./pages/shouts";
import { Stores } from "./pages/stores";
import { ManageShouts } from "./pages/manageshouts";

const VIEWS: Record<TabType, React.ReactNode> = {
  overview: <Overview />,
  analytics: <AnalyticsView />,
  products: <Products />,
  flyers: <Flyers />,
  shouts: <ManageShouts />,
  createshouts: <Shouts />,
  manageshouts: <ManageShouts />,
  stores: <Stores />,
  managestores: <Stores />,
};

export default function DashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [user, setUser] = useState<{ name: string; email: string } | null>(
    null
  );

  useEffect(() => {
    fetch("/api/auth/session")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        setUser({ name: data.name, email: data.email });
      })
      .catch(() => {
        router.replace("/login?redirect=/admin");
      });
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  };

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Loading…
      </div>
    );
  }

  return (
    <SidebarProvider>
      {/* Container wrapper ensuring full height alignment */}
      <div className="flex h-screen w-full overflow-hidden bg-sidebar">
        <AppSidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          user={user}
          onLogout={handleLogout}
        />
        
        <SidebarInset className="flex flex-col flex-1 h-full overflow-hidden">

          <header className="flex h-14 shrink-0 items-center gap-2 border-b bg-background px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            {/* <span className="font-semibold text-sm capitalize text-foreground">
              {activeTab}
            </span> */}
          </header>

          <main className="flex-1 overflow-y-auto p-6 bg-background">
            <div className="mx-auto max-w-7xl">
              {VIEWS[activeTab]}
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}