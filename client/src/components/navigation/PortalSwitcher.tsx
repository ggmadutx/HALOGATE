import { Link, useLocation } from "wouter";
import { Shield, Handshake, LayoutDashboard, Globe } from "lucide-react";
import { useAuth, isPlatformStaff, isReseller, isCustomerUser } from "@/hooks/use-auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export function PortalSwitcher({ variant = "header" }: { variant?: "sidebar" | "header" }) {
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

  const availablePortals = [
    {
      key: "customer",
      label: "Customer Dashboard",
      icon: LayoutDashboard,
      href: "/dashboard",
      visible: roles.customer,
    },
    {
      key: "reseller",
      label: "Reseller Portal",
      icon: Handshake,
      href: "/partners/portal",
      visible: roles.reseller,
    },
    {
      key: "admin",
      label: "Admin Portal",
      icon: Shield,
      href: "/halogate-admin",
      visible: roles.admin,
    },
  ].filter((p) => p.visible && p.key !== activePortal);

  if (availablePortals.length === 0) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-md text-muted-foreground hover:text-foreground"
          data-testid="portal-switcher-trigger"
          aria-label="Switch Portal"
        >
          <Globe className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel className="text-xs font-semibold">Switch Portal</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="cursor-pointer">
          <Link href="/" className="flex items-center gap-2">
            <Globe className="h-4 w-4" />
            Landing Page
          </Link>
        </DropdownMenuItem>
        {availablePortals.map((portal) => {
          const Icon = portal.icon;
          return (
            <DropdownMenuItem key={portal.key} asChild className="cursor-pointer">
              <Link href={portal.href} className="flex items-center gap-2">
                <Icon className="h-4 w-4" />
                {portal.label}
              </Link>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
