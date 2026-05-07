"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  LayoutDashboard,
  Database,
  BarChart3,
  Users,
  Factory,
  Upload,
  Settings,
  Hexagon,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useIsMobile } from "@/hooks/use-mobile";

const navSections = [
  {
    label: "OVERVIEW",
    items: [
      { href: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
      { href: "/admin/materials", icon: Database, label: "Materials" },
      { href: "/admin/suppliers", icon: Factory, label: "Suppliers" },
      { href: "/admin/analytics", icon: BarChart3, label: "Analytics" },
      { href: "/admin/users", icon: Users, label: "Users" },
    ],
  },
  {
    label: "DATA MANAGEMENT",
    items: [
      { href: "/admin/import", icon: Upload, label: "Data Import" },
    ],
  },
  {
    label: "SYSTEM",
    items: [
      { href: "/admin/settings", icon: Settings, label: "Settings" },
    ],
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isLoggedIn, userRole, userName, userEmail, logout, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Admin Guard check
  useEffect(() => {
    // 1. Tunggu sampai loading selesai
    if (!isLoading) {
      // 2. Jika loading selesai dan ternyata tidak login ATAU bukan admin
      if (!isLoggedIn || userRole !== "admin") {
        router.replace("/");
      }
    }
  }, [isLoggedIn, userRole, router, isLoading]);

  
  // Close sidebar on route change for mobile
  useEffect(() => {
    if (isMobile) setSidebarOpen(false);
  }, [pathname, isMobile]);
  
  if (isLoading || !isLoggedIn || userRole !== "admin") {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-background gap-4">
        <div className="relative h-9 w-9 overflow-hidden rounded-md">
            <Image
              src="/logoheader.png"
              alt="PT Dutabudi Tulusrejo Logo"
              width={36}
              height={36}
              className="object-contain transition-transform group-hover:scale-110"
              priority
            />
          </div>
        <p className="text-sm text-muted-foreground animate-pulse">Verifying access...</p>
      </div>
    );
  }
  
  // if (isCheckingAuth) {
  //   return null; // or a loading spinner
  // }

  const initials = userName
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "AD";

  const handleLogout = () => {
    logout();
    toast({ title: "Logged out", description: "You've been signed out." });
    router.push("/");
  };

  const closeSidebar = () => {
    if (isMobile) setSidebarOpen(false);
  };

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 h-14 border-b border-border shrink-0">
        <div className="relative h-9 w-9 overflow-hidden rounded-md">
            <Image
              src="/logoheader.png"
              alt="PT Dutabudi Tulusrejo Logo"
              width={36}
              height={36}
              className="object-contain transition-transform group-hover:scale-110"
              priority
            />
          </div>
        <span className="text-lg font-bold tracking-tight text-foreground">PT Dutabudi</span>
        {isMobile && (
          <button onClick={() => setSidebarOpen(false)} className="ml-auto text-muted-foreground hover:text-foreground transition-colors">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-5">
        {navSections.map((section) => (
          <div key={section.label}>
            <span className="px-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/70">
              {section.label}
            </span>
            <ul className="mt-2 space-y-0.5">
              {section.items.map((item) => {
                const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={closeSidebar}
                      className={cn(
                        "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-primary/15 text-primary"
                          : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                      )}
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* User footer */}
      <div className="border-t border-border p-3 shrink-0">
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8 shrink-0">
            <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate text-foreground">{userName}</p>
            <p className="text-xs text-muted-foreground truncate">{userEmail}</p>
          </div>
          <button onClick={handleLogout} className="text-muted-foreground hover:text-foreground transition-colors">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Mobile overlay */}
      {isMobile && sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/60" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "flex flex-col border-r border-border bg-card transition-transform duration-200 shrink-0 z-50",
          isMobile
            ? "fixed inset-y-0 left-0 w-64 " + (sidebarOpen ? "translate-x-0" : "-translate-x-full")
            : "relative w-60"
        )}
      >
        {sidebarContent}
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header */}
        {isMobile && (
          <div className="flex items-center gap-3 px-4 h-12 border-b border-border bg-card shrink-0">
            <button onClick={() => setSidebarOpen(true)} className="text-muted-foreground hover:text-foreground">
              <Menu className="h-5 w-5" />
            </button>
            <Hexagon className="h-5 w-5 text-primary" strokeWidth={2.5} />
            <span className="text-sm font-bold text-foreground">Dutabudi Admin</span>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
