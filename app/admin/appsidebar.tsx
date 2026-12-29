"use client";

import * as React from "react";
import {
  BarChart3,
  Building2,
  ChevronRight,
  FileText,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Package,
  Plus,
  List,
  User,
} from "lucide-react";
import Image from "next/image";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";

export type TabType =
  | "overview"
  | "analytics"
  | "products"
  | "flyers"
  | "shouts"
  | "createshouts"
  | "manageshouts"
  | "stores"
  | "managestores";

interface SubItem {
  id: TabType;
  title: string;
  icon?: React.ElementType;
}

interface NavItem {
  id: TabType;
  title: string;
  icon: React.ElementType;
  badge?: number;
  subItems?: SubItem[];
}

interface AppSidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  badges?: {
    requests?: number;
    flyers?: number;
    shouts?: number;
  };
  user?: {
    name: string;
    email: string;
    avatar?: string;
  };
  onLogout?: () => void;
}

export function AppSidebar({
  activeTab,
  setActiveTab,
  badges = {},
  user = { name: "Admin User", email: "admin@bigdealz.com" },
  onLogout,
}: AppSidebarProps) {
  const [openItems, setOpenItems] = React.useState<Record<string, boolean>>({
    shouts: true,
  });

  const navigationGroups: { label: string; items: NavItem[] }[] = [
    {
      label: "Dashboard",
      items: [
        { id: "overview", title: "Overview", icon: LayoutDashboard },
        { id: "analytics", title: "Analytics", icon: BarChart3 },
      ],
    },
    {
      label: "Content & Deals",
      items: [
        { id: "products", title: "Products", icon: Package },
        { id: "flyers", title: "Flyers", icon: FileText, badge: badges.flyers },
        {
          id: "shouts",
          title: "Shouts",
          icon: Megaphone,
          badge: badges.shouts,
          subItems: [
            { id: "createshouts", title: "Create Shouts", icon: Plus },
            { id: "manageshouts", title: "Manage Shouts", icon: List },
          ],
        },
      ],
    },
    {
      label: "Management",
      items: [{ id: "stores", title: "Stores", icon: Building2,           subItems: [
            { id: "managestores", title: "Manage Stores", icon: List },
          ],  }],
    },
  ];

  React.useEffect(() => {
    navigationGroups.forEach((group) => {
      group.items.forEach((item) => {
        if (item.subItems?.some((sub) => sub.id === activeTab)) {
          setOpenItems((prev) => ({ ...prev, [item.id]: true }));
        }
      });
    });
  }, [activeTab]);

  return (
    <Sidebar collapsible="icon" variant="inset">
      {/* Header / Brand */}
      <SidebarHeader className="border-b px-3 py-3 transition-all duration-200">
        <div className="flex items-center gap-3 w-full min-w-0">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 p-1.5">
            <Image
              src="/filleddark.svg"
              alt="Big Dealz Logo"
              width={24}
              height={24}
              className="h-full w-full object-contain"
              priority
            />
          </div>

          <div className="flex flex-col text-left min-w-0 flex-1 justify-center group-data-[collapsible=icon]:hidden">
            <span className="font-bold text-sm leading-tight tracking-tight truncate text-foreground">
              Big Dealz
            </span>
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest leading-none mt-0.5 truncate">
              Admin Console
            </span>
          </div>
        </div>
      </SidebarHeader>

      {/* Main Navigation */}
      <SidebarContent className="px-2 py-2">
        {navigationGroups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider px-2 mb-1">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const hasSubItems = Boolean(item.subItems?.length);
                  const isSubItemActive = item.subItems?.some(
                    (sub) => sub.id === activeTab
                  );
                  const isActive = activeTab === item.id || isSubItemActive;
                  const isOpen = Boolean(openItems[item.id]);

                  if (hasSubItems) {
                    return (
                      <Collapsible
                        key={item.id}
                        open={isOpen}
                        onOpenChange={(open) =>
                          setOpenItems((prev) => ({
                            ...prev,
                            [item.id]: open,
                          }))
                        }
                        className="group/collapsible"
                      >
                        <SidebarMenuItem>
                          <CollapsibleTrigger
                            render={
                              <SidebarMenuButton
                                tooltip={item.title}
                                className={`flex w-full items-center justify-between transition-colors duration-150 font-medium ${
                                  isActive
                                    ? "text-primary font-semibold"
                                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <Icon
                                    className={`h-4 w-4 ${
                                      isActive
                                        ? "text-primary"
                                        : "text-muted-foreground"
                                    }`}
                                  />
                                  <span className="truncate">{item.title}</span>
                                </div>

                                <div className="flex items-center gap-1 ml-auto group-data-[collapsible=icon]:hidden">
                                  {item.badge !== undefined && item.badge > 0 && (
                                    <SidebarMenuBadge className="bg-primary text-primary-foreground font-semibold text-[10px] h-5 min-w-5 rounded-full px-1.5 flex items-center justify-center shadow-sm">
                                      {item.badge}
                                    </SidebarMenuBadge>
                                  )}

                                  <ChevronRight className="h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90 shrink-0" />
                                </div>
                              </SidebarMenuButton>
                            }
                          />

                          <CollapsibleContent>
                            <SidebarMenuSub>
                              {item.subItems?.map((subItem) => {
                                const SubIcon = subItem.icon;
                                const isChildActive = activeTab === subItem.id;

                                return (
                                  <SidebarMenuSubItem key={subItem.id}>
                                    <SidebarMenuSubButton
                                      isActive={isChildActive}
                                      onClick={() => setActiveTab(subItem.id)}
                                      className={`transition-colors duration-150 ${
                                        isChildActive
                                          ? "bg-primary/10 text-primary font-semibold hover:bg-primary/15 hover:text-primary"
                                          : "text-muted-foreground hover:text-foreground"
                                      }`}
                                    >
                                      {SubIcon && (
                                        <SubIcon className="h-3.5 w-3.5 mr-1.5" />
                                      )}
                                      <span>{subItem.title}</span>
                                    </SidebarMenuSubButton>
                                  </SidebarMenuSubItem>
                                );
                              })}
                            </SidebarMenuSub>
                          </CollapsibleContent>
                        </SidebarMenuItem>
                      </Collapsible>
                    );
                  }

                  return (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        isActive={isActive}
                        onClick={() => setActiveTab(item.id)}
                        tooltip={item.title}
                        className={`transition-colors duration-150 font-medium ${
                          isActive
                            ? "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary font-semibold"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 ${
                            isActive ? "text-primary" : "text-muted-foreground"
                          }`}
                        />
                        <span>{item.title}</span>
                      </SidebarMenuButton>

                      {item.badge !== undefined && item.badge > 0 && (
                        <SidebarMenuBadge className="bg-primary text-primary-foreground font-semibold text-[10px] h-5 min-w-5 rounded-full px-1.5 flex items-center justify-center shadow-sm">
                          {item.badge}
                        </SidebarMenuBadge>
                      )}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      {/* Profile & Logout Footer */}
      <SidebarFooter className="border-t p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center justify-between w-full p-1.5 rounded-lg bg-muted/40 group-data-[collapsible=icon]:bg-transparent transition-colors">
              {/* User Info */}
              <div className="flex items-center gap-2.5 min-w-0 group-data-[collapsible=icon]:hidden">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground font-medium text-xs border border-border">
                  {user.avatar ? (
                    <Image
                      src={user.avatar}
                      alt={user.name}
                      width={32}
                      height={32}
                      className="rounded-full"
                    />
                  ) : (
                    <User className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <div className="flex flex-col text-left min-w-0 flex-1">
                  <span className="text-xs font-semibold truncate leading-tight text-foreground">
                    {user.name}
                  </span>
                  <span className="text-[10px] text-muted-foreground truncate leading-tight mt-0.5">
                    {user.email}
                  </span>
                </div>
              </div>

              {/* Logout Button */}
              <SidebarMenuButton
                className="h-8 w-8 p-0 flex items-center justify-center shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors group-data-[collapsible=icon]:w-full"
                onClick={onLogout}
                tooltip="Sign Out"
              >
                <LogOut className="h-4 w-4" />
                <span className="sr-only">Logout</span>
              </SidebarMenuButton>
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}