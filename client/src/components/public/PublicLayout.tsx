import { Link, useLocation } from "wouter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { NetworkVisualization } from "@/components/ui/NetworkVisualization";
import { ArrowRight, Menu, X, ChevronRight, Home, LayoutDashboard } from "lucide-react";
import { SiDiscord } from "react-icons/si";
import { useAuth } from "@/hooks/use-auth";
const halogateLogoUrl = "/images/halogate-logo.jpg";

function GriotLogo({ className }: { className?: string }) {
  return (
    <img
      src={halogateLogoUrl}
      alt="Halogate logo"
      className={`${className} rounded-md object-cover`}
    />
  );
}

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PublicLayoutProps {
  children: React.ReactNode;
  hideFooter?: boolean;
  breadcrumbs?: BreadcrumbItem[];
}

function scrollToSection(sectionId: string) {
  const element = document.getElementById(sectionId);
  if (element) {
    element.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function handleNavClick(
  e: React.MouseEvent<HTMLAnchorElement>,
  href: string,
  setMobileMenuOpen: (open: boolean) => void,
) {
  if (href.startsWith("/#")) {
    const sectionId = href.replace("/#", "");
    const currentPath = window.location.pathname;
    if (currentPath === "/") {
      e.preventDefault();
      scrollToSection(sectionId);
    }
    setMobileMenuOpen(false);
  }
}

export function PublicLayout({ children, hideFooter, breadcrumbs }: PublicLayoutProps) {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  const navLinks = [
    { label: "Features", href: "/#features" },
    { label: "Africa → EU", href: "/africa-eu-readiness" },
    { label: "Verify", href: "/verify" },
    { label: "Trust Center", href: "/trust" },
    { label: "About", href: "/about" },
    { label: "Insights", href: "/insights" },
    { label: "Security", href: "/security-posture" },
    { label: "Pricing", href: "/pricing" },
    { label: "Live Demos", href: "/demos" },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#0a0a0f] text-gray-900 dark:text-white relative">
      {/* Full-page network background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <NetworkVisualization className="opacity-40 dark:opacity-50" />
      </div>

      {/* Navigation */}
      <nav
        aria-label="Main navigation"
        className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-[#0a0a0f]/80 backdrop-blur-xl border-b border-gray-200 dark:border-white/5"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3" data-testid="header-logo-home">
            <GriotLogo className="w-9 h-9" />
            <span className="text-xl font-semibold tracking-tight">Halogate</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive =
                !link.href.startsWith("/#") &&
                (location === link.href || (link.href !== "/" && location.startsWith(link.href)));
              return link.href.startsWith("/#") ? (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href, setMobileMenuOpen)}
                  className="text-sm font-medium text-gray-600 dark:text-gray-400 transition-colors"
                  data-testid={`nav-${link.label.toLowerCase().replace(/\s/g, "-")}`}
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`text-sm font-medium transition-colors ${isActive ? "text-teal-600 dark:text-teal-400" : "text-gray-600 dark:text-gray-400"}`}
                  data-testid={`nav-${link.label.toLowerCase().replace(/\s/g, "-")}`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            {isAuthenticated ? (
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hidden sm:block"
                data-testid="button-header-dashboard"
              >
                <Link href="/dashboard" data-testid="header-link-dashboard">
                  <LayoutDashboard className="w-4 h-4 mr-1" />
                  Dashboard
                </Link>
              </Button>
            ) : (
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hidden sm:block"
                data-testid="button-header-signin"
              >
                <Link href="/login" data-testid="header-link-signin">
                  Sign In
                </Link>
              </Button>
            )}
            <Button
              asChild
              size="sm"
              className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 border-0 text-white shadow-sm shadow-teal-500/20 hidden sm:block"
              data-testid="button-header-request-demo"
            >
              <Link href="/request-demo" data-testid="header-link-request-demo">
                Get Started
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              data-testid="button-mobile-menu"
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div
            id="mobile-menu"
            className="md:hidden bg-white dark:bg-[#0a0a0f] border-t border-gray-200 dark:border-white/5 animate-in slide-in-from-top-2"
          >
            <div className="px-4 py-4 space-y-2">
              {navLinks.map((link) =>
                link.href.startsWith("/#") ? (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.href, setMobileMenuOpen)}
                    className="block px-3 py-2 font-medium text-gray-600 dark:text-gray-400 rounded-md transition-colors"
                    data-testid={`mobile-nav-${link.label.toLowerCase().replace(/\s/g, "-")}`}
                  >
                    {link.label}
                  </a>
                ) : (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block px-3 py-2 font-medium rounded-md transition-colors ${location === link.href || (link.href !== "/" && location.startsWith(link.href)) ? "text-teal-600 dark:text-teal-400 bg-teal-500/5" : "text-gray-600 dark:text-gray-400"}`}
                    data-testid={`mobile-nav-${link.label.toLowerCase().replace(/\s/g, "-")}`}
                  >
                    {link.label}
                  </Link>
                ),
              )}
              <div className="pt-2 border-t border-gray-200 dark:border-white/10 space-y-2">
                {isAuthenticated ? (
                  <Button
                    asChild
                    variant="outline"
                    className="w-full"
                    data-testid="mobile-button-dashboard"
                  >
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid="mobile-link-dashboard"
                    >
                      <LayoutDashboard className="w-4 h-4 mr-1" />
                      Go to Dashboard
                    </Link>
                  </Button>
                ) : (
                  <Button
                    asChild
                    variant="outline"
                    className="w-full"
                    data-testid="mobile-button-signin"
                  >
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid="mobile-link-signin"
                    >
                      Sign In
                    </Link>
                  </Button>
                )}
                <Button
                  asChild
                  className="w-full bg-gradient-to-r from-teal-600 to-teal-500"
                  data-testid="mobile-button-request-demo"
                >
                  <Link
                    href="/request-demo"
                    onClick={() => setMobileMenuOpen(false)}
                    data-testid="mobile-link-request-demo"
                  >
                    Get Started
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Breadcrumbs */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <div className="pt-16 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 bg-gray-50/50 dark:bg-white/[0.02] border-b border-gray-200 dark:border-white/5">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 overflow-x-auto"
              data-testid="breadcrumb-nav"
            >
              <Link
                href="/"
                aria-label="Home"
                className="flex items-center hover:text-gray-900 dark:hover:text-white transition-colors shrink-0"
              >
                <Home className="h-4 w-4" aria-hidden="true" />
              </Link>
              {breadcrumbs.map((crumb, index) => (
                <span key={index} className="flex items-center gap-2 shrink-0">
                  <ChevronRight className="h-3 w-3 text-gray-400" />
                  {crumb.href ? (
                    <Link
                      href={crumb.href}
                      className="hover:text-gray-900 dark:hover:text-white transition-colors"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="text-gray-900 dark:text-white font-medium">{crumb.label}</span>
                  )}
                </span>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Main content with padding for fixed nav */}
      <main className={`${breadcrumbs && breadcrumbs.length > 0 ? "" : "pt-16"} relative z-10`}>
        {children}
      </main>

      {/* Footer */}
      {!hideFooter && (
        <footer className="py-12 px-4 sm:px-6 border-t border-gray-200 dark:border-white/5 relative z-10 bg-white/80 dark:bg-transparent">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
              {/* Brand */}
              <div className="col-span-2 md:col-span-1">
                <div className="flex items-center gap-3 mb-4">
                  <GriotLogo className="w-8 h-8" />
                  <span className="text-lg font-semibold">Halogate</span>
                </div>
                <p className="text-gray-600 dark:text-gray-500 text-sm">
                  Compliance automation for regulated industries.
                </p>
              </div>

              <div className="border-t border-gray-200 dark:border-white/10 pt-4 md:border-0 md:pt-0">
                <h4 className="font-semibold mb-4 text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Product
                </h4>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-500">
                  <li>
                    <a
                      href="/#features"
                      className="hover:text-gray-900 dark:hover:text-white transition-colors"
                      data-testid="footer-link-features"
                    >
                      Features
                    </a>
                  </li>
                  <li>
                    <Link
                      href="/pricing"
                      className="hover:text-gray-900 dark:hover:text-white transition-colors"
                      data-testid="footer-link-pricing"
                    >
                      Pricing
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/demos"
                      className="hover:text-gray-900 dark:hover:text-white transition-colors"
                      data-testid="footer-link-demos"
                    >
                      Live Demos
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="border-t border-gray-200 dark:border-white/10 pt-4 md:border-0 md:pt-0">
                <h4 className="font-semibold mb-4 text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Resources
                </h4>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-500">
                  <li>
                    <Link
                      href="/insights"
                      className="hover:text-gray-900 dark:hover:text-white transition-colors"
                      data-testid="footer-link-insights"
                    >
                      Insights & Blog
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/verify"
                      className="hover:text-gray-900 dark:hover:text-white transition-colors font-medium text-teal-600 dark:text-teal-400"
                      data-testid="footer-link-verify"
                    >
                      Verify Evidence
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/security-posture"
                      className="hover:text-gray-900 dark:hover:text-white transition-colors"
                      data-testid="footer-link-security"
                    >
                      Security
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/chain-networks"
                      className="hover:text-gray-900 dark:hover:text-white transition-colors"
                      data-testid="footer-link-networks"
                    >
                      Chain Networks
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="border-t border-gray-200 dark:border-white/10 pt-4 md:border-0 md:pt-0">
                <h4 className="font-semibold mb-4 text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Company
                </h4>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-500">
                  <li>
                    <Link
                      href="/about"
                      className="hover:text-gray-900 dark:hover:text-white transition-colors"
                      data-testid="footer-link-about"
                    >
                      About
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/partner-program"
                      className="hover:text-gray-900 dark:hover:text-white transition-colors"
                      data-testid="footer-link-partners"
                    >
                      Partners
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/request-demo"
                      className="hover:text-gray-900 dark:hover:text-white transition-colors"
                      data-testid="footer-link-contact"
                    >
                      Contact
                    </Link>
                  </li>
                  <li>
                    <a
                      href="mailto:support@halogate.io"
                      className="hover:text-gray-900 dark:hover:text-white transition-colors"
                      data-testid="footer-link-support"
                    >
                      support@halogate.io
                    </a>
                  </li>
                </ul>
                <div className="flex items-center gap-3 mt-4">
                  <a
                    href="https://discord.gg/fzEh9ZCYH6"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-500 hover:text-[#5865F2] transition-colors"
                    data-testid="footer-link-discord"
                    aria-label="Join our Discord"
                  >
                    <SiDiscord className="w-5 h-5" />
                  </a>
                </div>
              </div>

              <div className="border-t border-gray-200 dark:border-white/10 pt-4 md:border-0 md:pt-0">
                <h4 className="font-semibold mb-4 text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Legal
                </h4>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-500">
                  <li>
                    <Link
                      href="/privacy-policy"
                      className="hover:text-gray-900 dark:hover:text-white transition-colors"
                      data-testid="footer-link-privacy"
                    >
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/terms"
                      className="hover:text-gray-900 dark:hover:text-white transition-colors"
                      data-testid="footer-link-terms"
                    >
                      Terms of Service
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/cookie-policy"
                      className="hover:text-gray-900 dark:hover:text-white transition-colors"
                      data-testid="footer-link-cookies"
                    >
                      Cookie Policy
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/subprocessor-registry"
                      className="hover:text-gray-900 dark:hover:text-white transition-colors"
                      data-testid="footer-link-subprocessors"
                    >
                      Subprocessors
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/ai-transparency"
                      className="hover:text-gray-900 dark:hover:text-white transition-colors"
                      data-testid="footer-link-ai-transparency"
                    >
                      AI Transparency
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-8 border-t border-gray-200 dark:border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
              <span>&copy; {new Date().getFullYear()} Halogate. All rights reserved.</span>
              <div className="flex items-center gap-6">
                <Link
                  href="/security-posture"
                  className="hover:text-gray-900 dark:hover:text-white transition-colors"
                  data-testid="footer-bottom-security"
                >
                  Security
                </Link>
                <Link
                  href="/privacy-policy"
                  className="hover:text-gray-900 dark:hover:text-white transition-colors"
                  data-testid="footer-bottom-privacy"
                >
                  Privacy
                </Link>
                <Link
                  href="/terms"
                  className="hover:text-gray-900 dark:hover:text-white transition-colors"
                  data-testid="footer-bottom-terms"
                >
                  Terms
                </Link>
              </div>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
