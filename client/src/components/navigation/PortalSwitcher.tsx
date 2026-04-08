import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  Shield, 
  Handshake, 
  LayoutDashboard, 
  ChevronRight,
  Command,
  Activity
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth, isPlatformStaff, isReseller, isCustomerUser } from "@/hooks/use-auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function PortalSwitcher({ variant = "sidebar" }: { variant?: "sidebar" | "header" }) {
  const [location] = useLocation();
  const { user } = useAuth();
  
  if (!user) return null;

  const roles = {
    customer: isCustomerUser(user) || isPlatformStaff(user),
    reseller: isReseller(user) || isPlatformStaff(user),
    admin: isPlatformStaff(user),
  };

  const activePortal = location.startsWith("/halogate-admin") 
    ? "admin" 
    : location.startsWith("/partners") 
      ? "reseller" 
      : "customer";

  const portalConfig = {
    customer: {
      label: "Mission Control",
      icon: LayoutDashboard,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
      href: "/dashboard"
    },
    reseller: {
      label: "Partner Hub",
      icon: Handshake,
      color: "text-indigo-400",
      bg: "bg-indigo-500/10",
      border: "border-indigo-500/20",
      href: "/partners/portal"
    },
    admin: {
      label: "The Forge",
      icon: Command,
      color: "text-cyan-400",
      bg: "bg-cyan-500/10",
      border: "border-cyan-500/20",
      href: "/halogate-admin"
    }
  };

  const current = portalConfig[activePortal];
  const Icon = current.icon;

  const isHeader = variant === "header";

  return (
    <div className={cn(
      isHeader ? "" : "px-3 py-4 w-full border-b border-white/5 bg-black/20"
    )}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className={cn(
            "flex items-center justify-between rounded-xl border obsidian-surface hover:scale-[1.02] active:scale-[0.98] transition-all group",
            isHeader ? "p-1.5 gap-2" : "w-full p-2",
            current.border
          )} data-testid="portal-switcher-trigger">
            <div className="flex items-center gap-3">
              <div className={cn("rounded-lg flex items-center justify-center border", current.bg, current.border, isHeader ? "h-7 w-7" : "h-8 w-8")}>
                <Icon className={cn(isHeader ? "h-3.5 w-3.5" : "h-4 w-4", current.color)} />
              </div>
              {!isHeader && (
                <div className="text-left">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 leading-none mb-1">Domain</p>
                  <p className="text-xs font-bold text-white tracking-tight">{current.label}</p>
                </div>
              )}
            </div>
            <ChevronRight className={cn("text-white/20 group-hover:text-white/40 group-hover:translate-x-0.5 transition-all", isHeader ? "h-3 w-3" : "h-4 w-4")} />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side={isHeader ? "bottom" : "right"} align="start" className="w-64 glass-spatial border-white/10 ml-2">
          {roles.customer && activePortal !== "customer" && (
            <DropdownMenuItem asChild>
              <Link href="/dashboard" className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 cursor-pointer">
                <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                  <LayoutDashboard className="h-4 w-4 text-emerald-500" />
                </div>
                <div>
                  <p className="text-xs font-bold">Mission Control</p>
                  <p className="text-[10px] text-muted-foreground">Compliance Dashboard</p>
                </div>
              </Link>
            </DropdownMenuItem>
          )}

          {roles.reseller && activePortal !== "reseller" && (
            <DropdownMenuItem asChild>
              <Link href="/partners/portal" className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 cursor-pointer">
                <div className="h-8 w-8 rounded-lg bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                  <Handshake className="h-4 w-4 text-indigo-400" />
                </div>
                <div>
                  <p className="text-xs font-bold">Partner Hub</p>
                  <p className="text-[10px] text-muted-foreground">Revenue & Onboarding</p>
                </div>
              </Link>
            </DropdownMenuItem>
          )}

          {roles.admin && activePortal !== "admin" && (
            <DropdownMenuItem asChild>
              <Link href="/halogate-admin" className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 cursor-pointer">
                <div className="h-8 w-8 rounded-lg bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
                  <Command className="h-4 w-4 text-cyan-400" />
                </div>
                <div>
                  <p className="text-xs font-bold">The Forge</p>
                  <p className="text-[10px] text-muted-foreground">System Administration</p>
                </div>
              </Link>
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
