import { useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useAuth } from "@/hooks/use-auth";
import {
  ArrowRight,
  Shield,
  Lock,
  Users,
  Building2,
  CheckCircle2,
  Clock,
  Key,
  UserCheck,
  Settings,
  Zap,
  ArrowLeft,
  Globe,
  ShieldCheck,
  Fingerprint,
  RefreshCw,
} from "lucide-react";
const halogateLogoUrl = "/images/halogate-logo.jpg";

const supportedProtocols = [
  {
    name: "SAML 2.0",
    description:
      "Industry-standard XML-based protocol for exchanging authentication and authorization",
    features: ["Single Sign-On", "Single Logout", "Attribute mapping", "Signed assertions"],
  },
  {
    name: "OIDC / OAuth 2.0",
    description: "Modern, JSON-based authentication protocol built on top of",
    features: ["JWT tokens", "Refresh tokens", "Scoped permissions", "Dynamic discovery"],
  },
];

const identityProviders = [
  { name: "Okta", description: "Enterprise identity management with advanced security controls" },
  {
    name: "Azure AD",
    description: "Microsoft's cloud-based identity and access management service",
  },
  {
    name: "Google Workspace",
    description: "Google's identity platform for enterprise organizations",
  },
  { name: "OneLogin", description: "Unified access management for enterprise applications" },
  { name: "Ping Identity", description: "Intelligent identity solutions for the enterprise" },
  { name: "Auth0", description: "Flexible authentication and authorization platform" },
];

const securityFeatures = [
  {
    icon: Fingerprint,
    title: "MFA Enforcement",
    description: "Enforce multi-factor authentication through your identity provider for",
  },
  {
    icon: Clock,
    title: "Session Management",
    description: "Configurable session timeouts, idle detection, and automatic logout",
  },
  {
    icon: UserCheck,
    title: "Just-in-Time Provisioning",
    description: "Automatically create and update user accounts when they",
  },
  {
    icon: RefreshCw,
    title: "SCIM Provisioning",
    description: "Automated user lifecycle management with SCIM 2.0 for",
  },
  {
    icon: Shield,
    title: "Role Mapping",
    description: "Map your identity provider groups to Halogate roles",
  },
  {
    icon: Lock,
    title: "Domain Verification",
    description: "Verify domain ownership",
  },
];

const implementationSteps = [
  {
    step: 1,
    title: "Discovery Call",
    description: "Review your identity infrastructure and requirements",
    duration: "1 hour",
  },
  {
    step: 2,
    title: "Configuration",
    description: "Set up SSO connection in Halogate admin console",
    duration: "2-3 days",
  },
  {
    step: 3,
    title: "Testing",
    description: "Validate authentication flows with your IT team",
    duration: "2-3 days",
  },
  {
    step: 4,
    title: "Rollout",
    description: "Enable SSO for all users with gradual migration",
    duration: "3-5 days",
  },
];

export default function EnterpriseSSOGuide() {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    document.title = "Enterprise SSO | SAML & OIDC Single Sign-On | Halogate";
  }, []);

  return (
    <div className="min-h-screen bg-background" data-testid="enterprise-sso-guide-page">
      {" "}
      {!isAuthenticated && (
        <header
          className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur-sm"
          data-testid="header-marketing"
        >
          {" "}
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 p-4">
            {" "}
            <Link href="/" data-testid="link-logo-home">
              {" "}
              <div className="flex items-center gap-3 cursor-pointer">
                {" "}
                <img
                  src={halogateLogoUrl}
                  alt="Halogate"
                  className="h-10 w-10 rounded-lg object-cover"
                  data-testid="img-logo-header"
                />{" "}
                <span className="font-bold text-lg tracking-tight">Halogate</span>{" "}
              </div>{" "}
            </Link>{" "}
            <nav className="hidden md:flex items-center gap-6">
              {" "}
              <Link
                href="/pricing"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-pricing"
              >
                {" "}
                Pricing
              </Link>{" "}
              <Link
                href="/security"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-security"
              >
                {" "}
                Security
              </Link>{" "}
              <Link
                href="/request-demo"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-demo"
              >
                {" "}
                Request Demo
              </Link>{" "}
            </nav>{" "}
            <div className="flex items-center gap-3">
              {" "}
              <ThemeToggle />{" "}
              <Button asChild data-testid="button-get-started">
                <a href="/login">
                  {" "}
                  Get Started
                  <ArrowRight className="ml-2 h-4 w-4" />{" "}
                </a>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </header>
      )}
      <main className="max-w-5xl mx-auto px-4 py-8">
        {" "}
        <Link
          href="/"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6"
          data-testid="link-back-home"
        >
          {" "}
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Home
        </Link>{" "}
        <section className="mb-12" data-testid="section-hero">
          {" "}
          <Badge variant="secondary" className="mb-4" data-testid="badge-enterprise">
            {" "}
            <Building2 className="w-3 h-3 mr-1" /> Enterprise Feature
          </Badge>{" "}
          <h1
            className="text-4xl md:text-5xl font-bold tracking-tight mb-4"
            data-testid="heading-sso-title"
          >
            {" "}
            Enterprise Single Sign-On (SSO)
          </h1>{" "}
          <p className="text-lg text-muted-foreground mb-6" data-testid="text-sso-subtitle">
            {" "}
            Secure, seamless authentication
          </p>{" "}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {" "}
            <Card data-testid="card-protocols">
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Key className="w-5 h-5 text-primary" />{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Protocols</p>{" "}
                    <p className="font-semibold">SAML 2.0 & OIDC</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-providers">
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Globe className="w-5 h-5 text-primary" />{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Supported IdPs</p>{" "}
                    <p className="font-semibold">6+ Major Providers</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-timeline">
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Clock className="w-5 h-5 text-primary" />{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Implementation</p>{" "}
                    <p className="font-semibold">1-2 Weeks</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-availability">
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <ShieldCheck className="w-5 h-5 text-primary" />{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Available In</p>{" "}
                    <p className="font-semibold">Enterprise+ Tiers</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </section>{" "}
        <section className="mb-12" data-testid="section-protocols">
          {" "}
          <h2 className="text-2xl font-bold mb-6">Supported Protocols</h2>{" "}
          <div className="grid md:grid-cols-2 gap-6">
            {" "}
            {supportedProtocols.map((protocol) => (
              <Card
                key={protocol.name}
                data-testid={`card-protocol-${protocol.name.toLowerCase().replace(/\s+/g, "-")}`}
              >
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Key className="w-5 h-5 text-primary" /> {protocol.name}
                  </CardTitle>{" "}
                  <CardDescription>{protocol.description}</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <ul className="space-y-2">
                    {" "}
                    {protocol.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-sm">
                        {" "}
                        <CheckCircle2 className="w-4 h-4 text-green-500" /> {feature}
                      </li>
                    ))}
                  </ul>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
        </section>{" "}
        <section className="mb-12" data-testid="section-identity-providers">
          {" "}
          <h2 className="text-2xl font-bold mb-6">Identity Provider Compatibility</h2>{" "}
          <p className="text-muted-foreground mb-6">
            Halogate integrates seamlessly with all major
          </p>{" "}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {" "}
            {identityProviders.map((provider) => (
              <Card
                key={provider.name}
                className="hover-elevate"
                data-testid={`card-idp-${provider.name.toLowerCase().replace(/\s+/g, "-")}`}
              >
                {" "}
                <CardContent className="p-4">
                  {" "}
                  <div className="flex items-start gap-3">
                    {" "}
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      {" "}
                      <Building2 className="w-5 h-5 text-primary" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <h3 className="font-semibold">{provider.name}</h3>{" "}
                      <p className="text-sm text-muted-foreground">{provider.description}</p>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
        </section>{" "}
        <section className="mb-12" data-testid="section-security-features">
          {" "}
          <h2 className="text-2xl font-bold mb-6">Security Features</h2>{" "}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {" "}
            {securityFeatures.map((feature) => (
              <Card
                key={feature.title}
                data-testid={`card-feature-${feature.title.toLowerCase().replace(/\s+/g, "-")}`}
              >
                {" "}
                <CardContent className="p-6">
                  {" "}
                  <feature.icon className="w-8 h-8 text-primary mb-3" />{" "}
                  <h3 className="font-semibold mb-2">{feature.title}</h3>{" "}
                  <p className="text-sm text-muted-foreground">{feature.description}</p>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
        </section>{" "}
        <section className="mb-12" data-testid="section-implementation">
          {" "}
          <h2 className="text-2xl font-bold mb-6">Implementation Timeline</h2>{" "}
          <p className="text-muted-foreground mb-6">Our dedicated implementation team ensures a</p>{" "}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {" "}
            {implementationSteps.map((item) => (
              <Card key={item.step} data-testid={`card-step-${item.step}`}>
                {" "}
                <CardContent className="p-6">
                  {" "}
                  <div className="flex items-center gap-3 mb-3">
                    {" "}
                    <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                      {" "}
                      {item.step}
                    </div>{" "}
                    <Badge variant="outline" className="text-xs">
                      {item.duration}
                    </Badge>{" "}
                  </div>{" "}
                  <h3 className="font-semibold mb-1">{item.title}</h3>{" "}
                  <p className="text-sm text-muted-foreground">{item.description}</p>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
        </section>{" "}
        <section className="mb-12" data-testid="section-tier-availability">
          {" "}
          <h2 className="text-2xl font-bold mb-6">Tier Availability</h2>{" "}
          <div className="grid md:grid-cols-2 gap-6">
            {" "}
            <Card className="border-primary" data-testid="card-tier-enterprise">
              {" "}
              <CardHeader>
                {" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <Badge className="bg-primary text-primary-foreground">Recommended</Badge>{" "}
                </div>{" "}
                <CardTitle className="flex items-center gap-2 mt-2">
                  {" "}
                  <Building2 className="w-5 h-5" /> Enterprise Tier
                </CardTitle>{" "}
                <CardDescription>
                  For growing organizations with security requirements
                </CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <ul className="space-y-2">
                  {" "}
                  <li className="flex items-center gap-2 text-sm">
                    {" "}
                    <CheckCircle2 className="w-4 h-4 text-green-500" /> SAML 2.0 & OIDC support
                  </li>{" "}
                  <li className="flex items-center gap-2 text-sm">
                    {" "}
                    <CheckCircle2 className="w-4 h-4 text-green-500" /> MFA enforcement
                  </li>{" "}
                  <li className="flex items-center gap-2 text-sm">
                    {" "}
                    <CheckCircle2 className="w-4 h-4 text-green-500" /> Just-in-time provisioning
                  </li>{" "}
                  <li className="flex items-center gap-2 text-sm">
                    {" "}
                    <CheckCircle2 className="w-4 h-4 text-green-500" /> Role mapping
                  </li>{" "}
                  <li className="flex items-center gap-2 text-sm">
                    {" "}
                    <CheckCircle2 className="w-4 h-4 text-green-500" /> Dedicated implementation
                    support
                  </li>{" "}
                </ul>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-tier-institutional">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <Shield className="w-5 h-5" /> Institutional Tier
                </CardTitle>{" "}
                <CardDescription>For large enterprises with advanced security</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <ul className="space-y-2">
                  {" "}
                  <li className="flex items-center gap-2 text-sm">
                    {" "}
                    <CheckCircle2 className="w-4 h-4 text-green-500" /> Everything in Enterprise
                  </li>{" "}
                  <li className="flex items-center gap-2 text-sm">
                    {" "}
                    <CheckCircle2 className="w-4 h-4 text-green-500" /> SCIM 2.0 provisioning
                  </li>{" "}
                  <li className="flex items-center gap-2 text-sm">
                    {" "}
                    <CheckCircle2 className="w-4 h-4 text-green-500" /> Multiple IdP support
                  </li>{" "}
                  <li className="flex items-center gap-2 text-sm">
                    {" "}
                    <CheckCircle2 className="w-4 h-4 text-green-500" /> Custom session policies
                  </li>{" "}
                  <li className="flex items-center gap-2 text-sm">
                    {" "}
                    <CheckCircle2 className="w-4 h-4 text-green-500" /> White-glove onboarding
                  </li>{" "}
                </ul>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </section>{" "}
        <section className="mb-12" data-testid="section-cta">
          {" "}
          <Card className="bg-primary/5 border-primary/20">
            {" "}
            <CardContent className="p-8 text-center">
              {" "}
              <Zap className="w-12 h-12 text-primary mx-auto mb-4" />{" "}
              <h2 className="text-2xl font-bold mb-2">Ready to Enable Enterprise SSO?</h2>{" "}
              <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
                Contact our sales team to discuss your SSO
              </p>{" "}
              <div className="flex flex-wrap justify-center gap-4">
                {" "}
                <Button asChild size="lg" data-testid="button-contact-sales">
                  <Link href="/request-demo">
                    {" "}
                    Contact Sales
                    <ArrowRight className="ml-2 h-4 w-4" />{" "}
                  </Link>
                </Button>{" "}
                <Button variant="outline" asChild size="lg" data-testid="button-view-pricing">
                  <Link href="/pricing"> View Pricing</Link>
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </section>{" "}
      </main>{" "}
      {!isAuthenticated && (
        <footer className="border-t py-8 mt-12" data-testid="footer-marketing">
          {" "}
          <div className="max-w-5xl mx-auto px-4">
            {" "}
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-6">
              {" "}
              <Link href="/" className="flex items-center gap-2" data-testid="link-footer-logo">
                {" "}
                <img
                  src={halogateLogoUrl}
                  alt="Halogate"
                  className="h-8 w-8 rounded-lg object-cover"
                />{" "}
                <span className="font-semibold">Halogate</span>{" "}
              </Link>{" "}
              <nav
                className="flex flex-wrap items-center justify-center gap-6"
                data-testid="nav-footer"
              >
                {" "}
                <Link
                  href="/"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="link-footer-home"
                >
                  Home
                </Link>{" "}
                <Link
                  href="/pricing"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="link-footer-pricing"
                >
                  Pricing
                </Link>{" "}
                <Link
                  href="/security"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="link-footer-security"
                >
                  Security
                </Link>{" "}
                <Link
                  href="/guides"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="link-footer-guides"
                >
                  Guides
                </Link>{" "}
              </nav>{" "}
            </div>{" "}
            <div className="text-center text-sm text-muted-foreground">
              {" "}
              <p>Enterprise compliance platform for regulated industries</p>{" "}
              <p className="mt-2">
                © {new Date().getFullYear()} Halogate. All rights reserved.
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </footer>
      )}
    </div>
  );
}
