import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  Building2,
  ArrowRight,
  Loader2,
  CheckCircle2,
  Mail,
  Sparkles,
  Lock,
  Fingerprint,
  Zap,
  Globe,
  Key,
  Link2,
} from "lucide-react";
import { SiGoogle, SiGithub } from "react-icons/si";
import { Building2 as MicrosoftIcon } from "lucide-react";

const STORAGE_KEY_LAST_AUTH_METHOD = "halogate_last_auth_method";
const STORAGE_KEY_LAST_ORG = "halogate_last_org";

function AnimatedGridBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {" "}
      <div className="absolute inset-0 bg-[#0a0e17]" />{" "}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `
 linear-gradient(rgba(100, 255, 218, 0.03) 1px, transparent 1px),
 linear-gradient(90deg, rgba(100, 255, 218, 0.03) 1px, transparent 1px)
 `,
          backgroundSize: "50px 50px",
        }}
      />{" "}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 50%, rgba(100, 255, 218, 0.1) 0%, transparent 50%)`,
        }}
      />{" "}
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="absolute w-96 h-96 rounded-full blur-3xl animate-pulse"
          style={{
            background: `radial-gradient(circle, rgba(100, 255, 218, ${0.03 + i * 0.01}) 0%, transparent 70%)`,
            left: `${10 + i * 15}%`,
            top: `${20 + (i % 3) * 25}%`,
            animationDuration: `${4 + i}s`,
            animationDelay: `${i * 0.5}s`,
          }}
        />
      ))}
    </div>
  );
}

function FloatingBlockchainElements() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {" "}
      {[...Array(12)].map((_, i) => (
        <div
          key={i}
          className="absolute animate-float"
          style={{
            left: `${5 + ((i * 8) % 90)}%`,
            top: `${10 + ((i * 13) % 80)}%`,
            animationDuration: `${6 + (i % 4) * 2}s`,
            animationDelay: `${i * 0.3}s`,
          }}
        >
          {" "}
          <div
            className="w-3 h-3 border border-[#64FFDA]/20 rotate-45"
            style={{
              boxShadow: "0 0 10px rgba(100, 255, 218, 0.1)",
            }}
          />{" "}
        </div>
      ))}
      {[...Array(8)].map((_, i) => (
        <div
          key={`circle-${i}`}
          className="absolute rounded-full border border-[#64FFDA]/10 animate-ping"
          style={{
            width: `${20 + i * 10}px`,
            height: `${20 + i * 10}px`,
            left: `${15 + ((i * 12) % 70)}%`,
            top: `${15 + ((i * 11) % 70)}%`,
            animationDuration: `${3 + i}s`,
            animationDelay: `${i * 0.5}s`,
          }}
        />
      ))}
    </div>
  );
}

export default function Login() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEY_LAST_AUTH_METHOD) || "magic";
  });
  const [orgIdentifier, setOrgIdentifier] = useState(() => {
    return localStorage.getItem(STORAGE_KEY_LAST_ORG) || "";
  });
  const [email, setEmail] = useState("");
  const [checkingSso, setCheckingSso] = useState(false);
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [sendingMagicLink, setSendingMagicLink] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [ssoStatus, setSsoStatus] = useState<{
    enabled: boolean;
    idpType?: string;
    orgProfileId?: string;
  } | null>(null);
  const [error, setError] = useState("");

  // Persist URL params to sessionStorage so post-login redirect works.
  // Handles ?next=/compliance-autopilot&mica_score=62&mica_tier=on-track
  // from MiCA Assessment CTA and similar entry points.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const next = params.get("next");
    if (next) sessionStorage.setItem("halogate_return_to", next);
    const micaScore = params.get("mica_score");
    const micaTier = params.get("mica_tier");
    if (micaScore) sessionStorage.setItem("halogate_mica_score", micaScore);
    if (micaTier) sessionStorage.setItem("halogate_mica_tier", micaTier);
  }, []);

  const returnTo = sessionStorage.getItem("halogate_return_to");

  useEffect(() => {
    if (activeTab) {
      localStorage.setItem(STORAGE_KEY_LAST_AUTH_METHOD, activeTab);
    }
  }, [activeTab]);

  const discoverOrganizationFromEmail = async () => {
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address");
      return;
    }
    setCheckingEmail(true);
    setError("");
    setSsoStatus(null);
    try {
      const response = await fetch(`/api/auth/discover-org`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email }),
      });
      if (response.status === 404) {
        setError(
          "No organization found for this email domain. Please use standard login or enter your organization ID manually.",
        );
        setCheckingEmail(false);
        return;
      }
      if (!response.ok) throw new Error("Failed to discover organization");
      const data = await response.json();
      if (data.orgProfileId) {
        localStorage.setItem(STORAGE_KEY_LAST_ORG, data.orgProfileId);
        setOrgIdentifier(data.orgProfileId);
        await checkSsoStatusForOrg(data.orgProfileId);
      }
    } catch (err) {
      setError(
        "Failed to discover organization. Please try entering your organization ID manually.",
      );
      setCheckingEmail(false);
    }
  };

  const checkSsoStatus = async () => {
    if (!orgIdentifier.trim()) {
      setError("Please enter your organization identifier");
      return;
    }
    await checkSsoStatusForOrg(orgIdentifier);
  };

  const checkSsoStatusForOrg = async (orgId: string) => {
    setCheckingSso(true);
    setError("");
    setSsoStatus(null);
    try {
      const response = await fetch(`/api/auth/sso/status/${encodeURIComponent(orgId)}`, {
        credentials: "include",
      });
      if (response.status === 404) {
        setError("Organization not found or SSO not configured");
        setCheckingSso(false);
        setCheckingEmail(false);
        return;
      }
      if (!response.ok) throw new Error("Failed to check SSO status");
      const data = await response.json();
      setSsoStatus(data);
      localStorage.setItem(STORAGE_KEY_LAST_ORG, orgId);
      if (data.enabled && data.orgProfileId) {
        handleSsoLogin(data.orgProfileId);
      } else {
        setError("SSO is not enabled for this organization. Please use traditional login.");
        setCheckingSso(false);
        setCheckingEmail(false);
      }
    } catch (err) {
      setError("Failed to check SSO status. Please try again.");
      setCheckingSso(false);
      setCheckingEmail(false);
    }
  };

  const handleSsoLogin = (orgId: string) => {
    if (returnTo) sessionStorage.setItem("halogate_return_to", returnTo);
    window.location.href = `/api/auth/sso/login/${encodeURIComponent(orgId)}`;
  };

  const handleTraditionalLogin = () => {
    if (returnTo) sessionStorage.setItem("halogate_return_to", returnTo);
    window.location.href = "/api/login";
  };

  const handleSocialLogin = (provider: "google" | "microsoft" | "github") => {
    if (returnTo) sessionStorage.setItem("halogate_return_to", returnTo);
    window.location.href = `/api/auth/social/${provider}`;
  };

  const handleSendMagicLink = async () => {
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address");
      return;
    }
    setSendingMagicLink(true);
    setError("");
    try {
      const response = await fetch("/api/auth/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, returnTo }),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to send magic link");
      }
      setMagicLinkSent(true);
    } catch (err: any) {
      setError(err.message || "Failed to send magic link. Please try again.");
    } finally {
      setSendingMagicLink(false);
    }
  };

  return (
    <div className="min-h-screen relative flex flex-col">
      {" "}
      <AnimatedGridBackground /> <FloatingBlockchainElements />{" "}
      <style>{`
 @keyframes float {
 0%, 100% { transform: translateY(0) rotate(45deg); }
 50% { transform: translateY(-20px) rotate(45deg); }
 }
 .animate-float {
 animation: float 6s ease-in-out infinite;
 }
 `}</style>{" "}
      <header className="relative z-10 flex items-center justify-between p-6" role="banner">
        {" "}
        <Link href="/" className="flex items-center gap-3 group" aria-label="Halogate home">
          {" "}
          <img
            src="/images/halogate-logo.jpg"
            alt="Halogate logo"
            className="h-10 w-auto rounded-lg"
          />{" "}
          <span className="text-xl font-bold text-white">Halogate</span>{" "}
        </Link>{" "}
      </header>{" "}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8" role="main">
        {" "}
        <div className="w-full max-w-md">
          {" "}
          <div className="text-center mb-8">
            {" "}
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-[#64FFDA]/20 to-[#17B8A6]/10 border border-[#64FFDA]/30 mb-6 relative overflow-hidden">
              {" "}
              <div className="absolute inset-0 rounded-2xl bg-[#64FFDA]/10 blur-xl animate-pulse" />{" "}
              <img
                src="/images/halogate-logo.jpg"
                alt="Halogate logo"
                className="w-full h-full object-cover relative z-10"
              />{" "}
            </div>{" "}
            <h1 className="text-2xl font-bold text-white mb-2">Sign in to Halogate</h1>{" "}
            <p className="text-[#A0B1C0]">
              {returnTo
                ? "Sign in to continue — your results are saved."
                : "Choose your authentication method below"}
            </p>{" "}
          </div>
          {returnTo && sessionStorage.getItem("halogate_mica_score") && (
            <div className="mb-6 rounded-xl border border-teal-500/30 bg-teal-500/10 px-4 py-3 text-sm text-center text-teal-300">
              Your MiCA score (
              <strong className="text-white">
                {sessionStorage.getItem("halogate_mica_score")}%
              </strong>
              ) is saved — sign in to load your remediation plan.
            </div>
          )}
          <Card className="bg-[#0D1117]/80 backdrop-blur-xl border-[#2D3F54] shadow-2xl shadow-[#64FFDA]/5">
            {" "}
            <CardContent className="pt-6">
              {" "}
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                {" "}
                <TabsList className="grid w-full grid-cols-4 bg-[#1A2332] border border-[#2D3F54] p-1 mb-6">
                  {" "}
                  <TabsTrigger
                    value="standard"
                    data-testid="tab-standard"
                    className="text-xs data-[state=active]:bg-[#64FFDA]/10 data-[state=active]:text-[#64FFDA] text-[#A0B1C0]"
                  >
                    {" "}
                    Standard
                  </TabsTrigger>{" "}
                  <TabsTrigger
                    value="sso"
                    data-testid="tab-sso"
                    className="text-xs data-[state=active]:bg-[#64FFDA]/10 data-[state=active]:text-[#64FFDA] text-[#A0B1C0]"
                  >
                    {" "}
                    <Key className="w-3 h-3 mr-1" /> SSO
                  </TabsTrigger>{" "}
                  <TabsTrigger
                    value="social"
                    data-testid="tab-social"
                    className="text-xs data-[state=active]:bg-[#64FFDA]/10 data-[state=active]:text-[#64FFDA] text-[#A0B1C0]"
                  >
                    {" "}
                    <Globe className="w-3 h-3 mr-1" /> Social
                  </TabsTrigger>{" "}
                  <TabsTrigger
                    value="magic"
                    data-testid="tab-magic"
                    className="text-xs data-[state=active]:bg-[#64FFDA]/10 data-[state=active]:text-[#64FFDA] text-[#A0B1C0]"
                  >
                    {" "}
                    <Sparkles className="w-3 h-3 mr-1" /> Magic
                  </TabsTrigger>{" "}
                </TabsList>{" "}
                <TabsContent value="standard" className="space-y-4 mt-0">
                  {" "}
                  <div className="text-center py-4">
                    {" "}
                    <div className="w-14 h-14 rounded-xl bg-[#1A2332] border border-[#2D3F54] flex items-center justify-center mx-auto mb-4">
                      {" "}
                      <Lock className="w-7 h-7 text-[#64FFDA]" />{" "}
                    </div>{" "}
                    <p className="text-sm text-[#A0B1C0] mb-4">
                      {" "}
                      Sign in with your Halogate account credentials
                    </p>{" "}
                  </div>{" "}
                  <Button
                    onClick={handleTraditionalLogin}
                    data-testid="button-standard-login"
                    className="w-full h-12 bg-gradient-to-r from-[#64FFDA] to-[#17B8A6] hover:from-[#64FFDA]/90 hover:to-[#17B8A6]/90 text-[#0D1117] font-semibold"
                  >
                    {" "}
                    <Lock className="mr-2 h-4 w-4" /> Continue with Password
                  </Button>{" "}
                </TabsContent>{" "}
                <TabsContent value="sso" className="space-y-4 mt-0">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    <Label htmlFor="org-id" className="text-[#E8EEF2] text-sm">
                      Organization ID or Domain
                    </Label>{" "}
                    <div className="relative">
                      {" "}
                      <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64FFDA]/60" />{" "}
                      <Input
                        id="org-id"
                        data-testid="input-org-id"
                        placeholder="acme-corp or acme.com"
                        value={orgIdentifier}
                        onChange={(e) => setOrgIdentifier(e.target.value)}
                        className="pl-10 h-12 bg-[#1A2332] border-[#2D3F54] text-white placeholder:text-[#A0B1C0]/50 focus:border-[#64FFDA] focus:ring-[#64FFDA]/20"
                        aria-label="Organization ID or domain"
                      />{" "}
                    </div>{" "}
                  </div>{" "}
                  <Button
                    onClick={checkSsoStatus}
                    disabled={checkingSso}
                    data-testid="button-sso-continue"
                    className="w-full h-12 bg-gradient-to-r from-[#64FFDA] to-[#17B8A6] hover:from-[#64FFDA]/90 hover:to-[#17B8A6]/90 text-[#0D1117] font-semibold"
                  >
                    {" "}
                    {checkingSso ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Checking SSO...
                      </>
                    ) : (
                      <>
                        <Key className="mr-2 h-4 w-4" /> Continue with SSO
                      </>
                    )}
                  </Button>{" "}
                </TabsContent>{" "}
                <TabsContent value="social" className="space-y-4 mt-0">
                  {" "}
                  <div className="text-center py-2 mb-2">
                    {" "}
                    <p className="text-sm text-[#A0B1C0]">
                      {" "}
                      Sign in with your preferred provider
                    </p>{" "}
                  </div>{" "}
                  <div className="grid grid-cols-1 gap-3">
                    {" "}
                    <Button
                      variant="outline"
                      onClick={() => handleSocialLogin("google")}
                      data-testid="button-google"
                      className="h-12 bg-[#1A2332] border-[#2D3F54] text-white hover:bg-[#2D3F54] hover:border-[#64FFDA]/50"
                    >
                      {" "}
                      <SiGoogle className="mr-3 h-5 w-5 text-[#DB4437]" /> Continue with Google
                    </Button>{" "}
                    <Button
                      variant="outline"
                      onClick={() => handleSocialLogin("microsoft")}
                      data-testid="button-microsoft"
                      className="h-12 bg-[#1A2332] border-[#2D3F54] text-white hover:bg-[#2D3F54] hover:border-[#64FFDA]/50"
                    >
                      {" "}
                      <MicrosoftIcon className="mr-3 h-5 w-5 text-[#00A4EF]" /> Continue with
                      Microsoft
                    </Button>{" "}
                    <Button
                      variant="outline"
                      onClick={() => handleSocialLogin("github")}
                      data-testid="button-github"
                      className="h-12 bg-[#1A2332] border-[#2D3F54] text-white hover:bg-[#2D3F54] hover:border-[#64FFDA]/50"
                    >
                      {" "}
                      <SiGithub className="mr-3 h-5 w-5" /> Continue with GitHub
                    </Button>{" "}
                  </div>{" "}
                </TabsContent>{" "}
                <TabsContent value="magic" className="space-y-4 mt-0">
                  {" "}
                  {magicLinkSent ? (
                    <div className="text-center py-8" role="status" aria-live="polite">
                      {" "}
                      <div className="w-16 h-16 rounded-full bg-[#64FFDA]/10 border border-[#64FFDA]/30 flex items-center justify-center mx-auto mb-4">
                        {" "}
                        <CheckCircle2 className="w-8 h-8 text-[#64FFDA]" />{" "}
                      </div>{" "}
                      <h3 className="text-lg font-semibold text-white mb-2">Check your inbox</h3>{" "}
                      <p className="text-sm text-[#A0B1C0] mb-4">
                        {" "}
                        We sent a magic link to <span className="text-[#64FFDA]">{email}</span>{" "}
                      </p>{" "}
                      <p className="text-xs text-[#A0B1C0]/70">
                        {" "}
                        Click the link to sign in securely. It expires in 15 minutes.
                      </p>{" "}
                      <Button
                        variant="ghost"
                        onClick={() => setMagicLinkSent(false)}
                        className="mt-4 text-[#64FFDA] hover:text-[#64FFDA]/80"
                      >
                        {" "}
                        Use a different email
                      </Button>{" "}
                    </div>
                  ) : (
                    <>
                      {" "}
                      <div className="text-center py-2 mb-2">
                        {" "}
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#64FFDA]/20 to-[#17B8A6]/10 border border-[#64FFDA]/30 flex items-center justify-center mx-auto mb-3">
                          {" "}
                          <Fingerprint className="w-6 h-6 text-[#64FFDA]" />{" "}
                        </div>{" "}
                        <p className="text-sm text-[#A0B1C0]">
                          {" "}
                          Sign in securely without a password
                        </p>{" "}
                      </div>{" "}
                      <div className="space-y-3">
                        {" "}
                        <Label htmlFor="magic-email" className="text-[#E8EEF2] text-sm">
                          Email Address
                        </Label>{" "}
                        <div className="relative">
                          {" "}
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64FFDA]/60" />{" "}
                          <Input
                            id="magic-email"
                            type="email"
                            data-testid="input-magic-email"
                            placeholder="you@company.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleSendMagicLink()}
                            className="pl-10 h-12 bg-[#1A2332] border-[#2D3F54] text-white placeholder:text-[#A0B1C0]/50 focus:border-[#64FFDA] focus:ring-[#64FFDA]/20"
                            aria-describedby="magic-email-hint"
                          />{" "}
                        </div>{" "}
                        <p id="magic-email-hint" className="text-xs text-[#A0B1C0]/70">
                          {" "}
                          We'll send you a magic link to sign in
                        </p>{" "}
                      </div>{" "}
                      <Button
                        onClick={handleSendMagicLink}
                        disabled={sendingMagicLink}
                        data-testid="button-send-magic-link"
                        className="w-full h-12 bg-gradient-to-r from-[#64FFDA] to-[#17B8A6] hover:from-[#64FFDA]/90 hover:to-[#17B8A6]/90 text-[#0D1117] font-semibold shadow-lg shadow-[#64FFDA]/20"
                      >
                        {" "}
                        {sendingMagicLink ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...
                          </>
                        ) : (
                          <>
                            <Mail className="mr-2 h-4 w-4" /> Send Magic Link
                          </>
                        )}
                      </Button>{" "}
                      <div className="flex items-center justify-center gap-4 text-xs text-[#A0B1C0]/70 pt-2">
                        {" "}
                        <span className="flex items-center gap-1">
                          <Lock className="w-3 h-3" /> No password required
                        </span>{" "}
                        <span className="flex items-center gap-1">
                          <Zap className="w-3 h-3" /> Extra secure
                        </span>{" "}
                        <span className="flex items-center gap-1">
                          <Globe className="w-3 h-3" /> Works on any device
                        </span>{" "}
                      </div>{" "}
                    </>
                  )}
                </TabsContent>{" "}
              </Tabs>{" "}
              {error && (
                <Alert
                  className="mt-4 bg-red-500/10 border-red-500/30 text-red-400"
                  role="alert"
                  aria-live="assertive"
                >
                  {" "}
                  <AlertDescription>{error}</AlertDescription>{" "}
                </Alert>
              )}
            </CardContent>{" "}
            <CardFooter className="flex flex-col gap-4 border-t border-[#2D3F54] pt-6">
              {" "}
              <div className="flex items-center justify-center gap-4 text-sm text-[#A0B1C0]">
                {" "}
                <span>Don't have an account?</span>{" "}
                <Link href="/trial-signup" className="text-[#64FFDA] hover:underline font-medium">
                  {" "}
                  Start free trial
                </Link>{" "}
              </div>{" "}
              <div className="flex items-center justify-center gap-4 text-sm">
                {" "}
                <span className="text-[#A0B1C0]">Need help?</span>{" "}
                <a
                  href="mailto:support@halogate.io"
                  className="text-[#64FFDA] hover:underline font-medium"
                >
                  {" "}
                  Contact support
                </a>{" "}
              </div>{" "}
            </CardFooter>{" "}
          </Card>{" "}
        </div>{" "}
      </main>{" "}
      <footer
        className="relative z-10 text-center py-6 border-t border-[#2D3F54]/50"
        role="contentinfo"
      >
        {" "}
        <p className="text-sm text-[#A0B1C0]/60">
          {" "}
          &copy; {new Date().getFullYear()} Halogate. Privacy & Compliance Platform for Web3.
        </p>{" "}
      </footer>{" "}
    </div>
  );
}
