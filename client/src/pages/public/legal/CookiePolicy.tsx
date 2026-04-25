import { PublicLayout } from "@/components/public/PublicLayout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  ArrowLeft,
  Cookie,
  Settings,
  BarChart3,
  Shield,
  CheckCircle2,
  Lock,
  Globe,
} from "lucide-react";

const cookieCategories = [
  {
    id: "essential",
    title: "Essential Cookies",
    icon: Shield,
    description: "Required for core platform functionality",
    status: "Always Active",
    statusColor: "text-[#64FFDA]",
    bgColor: "bg-[#64FFDA]/20",
    examples: ["Session authentication", "Security tokens", "CSRF protection"],
    retention: "Session / 24 hours",
  },
  {
    id: "functional",
    title: "Functional Cookies",
    icon: Settings,
    description: "Remember your preferences and personalization settings",
    status: "Optional",
    statusColor: "text-amber-400",
    bgColor: "bg-amber-400/20",
    examples: ["Theme preference", "Language settings", "Dashboard layout"],
    retention: "1 year",
  },
  {
    id: "analytics",
    title: "Analytics Cookies",
    icon: BarChart3,
    description: "Help us understand how you use our platform",
    status: "Opt-Out Available",
    statusColor: "text-blue-400",
    bgColor: "bg-blue-400/20",
    examples: ["Page views", "Feature usage", "Performance metrics"],
    retention: "90 days",
  },
];

export default function CookiePolicy() {
  const breadcrumbs = [{ label: "Legal" }, { label: "Cookie Policy" }];

  return (
    <PublicLayout breadcrumbs={breadcrumbs}>
      {" "}
      <div className="min-h-screen bg-[#0d1117]">
        {" "}
        <section className="py-20 px-4 sm:px-6">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <Badge className="mb-6 bg-[#17B8A6]/20 text-[#64FFDA] border-[#17B8A6]/30 text-xs uppercase tracking-wide">
              {" "}
              Last Updated: April 2026
            </Badge>{" "}
            <div className="flex items-center gap-4 mb-4">
              {" "}
              <Button
                variant="ghost"
                size="icon"
                data-testid="button-back"
                asChild
                aria-label="Go back"
              >
                <Link href="/">
                  {" "}
                  <ArrowLeft className="h-5 w-5" />{" "}
                </Link>
              </Button>{" "}
              <h1 className="text-4xl font-bold text-[#E8EEF2]"> Cookie Transparency</h1>{" "}
            </div>{" "}
            <p className="text-xl text-[#A0B1C0] mb-8">
              {" "}
              Minimal tracking, maximum transparency. We use only the cookies essential to you with
              a secure, functional experience.
            </p>{" "}
            <div className="flex flex-wrap gap-3 mb-12">
              {" "}
              <Badge variant="outline" className="border-[#64FFDA]/30 text-[#64FFDA]">
                {" "}
                <CheckCircle2 className="w-3 h-3 mr-1" /> Privacy-First
              </Badge>{" "}
              <Badge variant="outline" className="border-[#64FFDA]/30 text-[#64FFDA]">
                {" "}
                <Lock className="w-3 h-3 mr-1" /> No Tracking Ads
              </Badge>{" "}
              <Badge variant="outline" className="border-[#64FFDA]/30 text-[#64FFDA]">
                {" "}
                <Globe className="w-3 h-3 mr-1" /> Opt-Out Available
              </Badge>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <Card className="bg-[#1A2332] border-[#2D3F54] mb-12">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-[#E8EEF2] flex items-center gap-2">
                  {" "}
                  <Cookie className="h-5 w-5 text-[#64FFDA]" /> TL;DR: Our Cookie Promise
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-3">
                {" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="h-5 w-5 text-[#64FFDA] flex-shrink-0 mt-0.5" />{" "}
                  <span className="text-[#A0B1C0]">
                    We use minimal cookies—only what's necessary for the platform to function
                  </span>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="h-5 w-5 text-[#64FFDA] flex-shrink-0 mt-0.5" />{" "}
                  <span className="text-[#A0B1C0]">
                    No advertising or marketing cookies—we don't sell your data
                  </span>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="h-5 w-5 text-[#64FFDA] flex-shrink-0 mt-0.5" />{" "}
                  <span className="text-[#A0B1C0]">
                    Analytics are privacy-respecting and opt-out available
                  </span>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="h-5 w-5 text-[#64FFDA] flex-shrink-0 mt-0.5" />{" "}
                  <span className="text-[#A0B1C0]">
                    Third-party cookies limited to essential integrations only
                  </span>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <h2 className="text-2xl font-bold text-[#E8EEF2] mb-6 flex items-center gap-2">
              {" "}
              <Cookie className="h-6 w-6 text-[#64FFDA]" /> Cookie Categories
            </h2>{" "}
            <div className="grid gap-6 mb-12">
              {" "}
              {cookieCategories.map((category) => (
                <Card key={category.id} className="bg-[#1A2332] border-[#2D3F54]">
                  {" "}
                  <CardContent className="p-6">
                    {" "}
                    <div className="flex items-start justify-between mb-4">
                      {" "}
                      <div className="flex items-center gap-3">
                        {" "}
                        <div className={`p-2 rounded-lg ${category.bgColor}`}>
                          {" "}
                          <category.icon className={`h-5 w-5 ${category.statusColor}`} />{" "}
                        </div>{" "}
                        <div>
                          {" "}
                          <h3 className="font-semibold text-[#E8EEF2]">{category.title}</h3>{" "}
                          <p className="text-sm text-[#A0B1C0]">{category.description}</p>{" "}
                        </div>{" "}
                      </div>{" "}
                      <Badge className={`${category.bgColor} ${category.statusColor} border-0`}>
                        {" "}
                        {category.status}
                      </Badge>{" "}
                    </div>{" "}
                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                      {" "}
                      <div>
                        {" "}
                        <span className="text-[#64FFDA] font-medium">Examples:</span>{" "}
                        <ul className="mt-1 space-y-1">
                          {" "}
                          {category.examples.map((example, i) => (
                            <li key={i} className="text-[#A0B1C0]">
                              • {example}
                            </li>
                          ))}
                        </ul>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <span className="text-[#64FFDA] font-medium">Retention:</span>{" "}
                        <p className="mt-1 text-[#A0B1C0]">{category.retention}</p>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-[#E8EEF2] mb-6">Third-Party Cookies</h2>{" "}
            <p className="text-[#A0B1C0] mb-6">
              {" "}
              We limit third-party cookies to essential integrations only:
            </p>{" "}
            <div className="grid md:grid-cols-2 gap-4 mb-12">
              {" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="p-4">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <CheckCircle2 className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <div>
                      {" "}
                      <div className="font-medium text-[#E8EEF2]">Authentication Provider</div>{" "}
                      <div className="text-sm text-[#A0B1C0]">
                        Secure login (OIDC Authentication)
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="p-4">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <CheckCircle2 className="h-5 w-5 text-[#64FFDA]" />{" "}
                    <div>
                      {" "}
                      <div className="font-medium text-[#E8EEF2]">CDN Services</div>{" "}
                      <div className="text-sm text-[#A0B1C0]">
                        Content delivery optimization
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            <h2 className="text-2xl font-bold text-[#E8EEF2] mb-6">
              Managing Your Cookie Preferences
            </h2>{" "}
            <p className="text-[#A0B1C0] mb-6"> You have control over non-essential cookies:</p>{" "}
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              {" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="p-4">
                  {" "}
                  <h4 className="font-medium text-[#64FFDA] mb-2">Browser Settings</h4>{" "}
                  <p className="text-sm text-[#A0B1C0]">
                    {" "}
                    Most browsers allow you to block or delete cookies through their settings menu.
                  </p>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="p-4">
                  {" "}
                  <h4 className="font-medium text-[#64FFDA] mb-2">Platform Settings</h4>{" "}
                  <p className="text-sm text-[#A0B1C0]">
                    {" "}
                    Logged-in users can manage preferences in Settings &gt; Privacy.
                  </p>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4 mb-12">
              {" "}
              <p className="text-amber-300 text-sm">
                {" "}
                Note: Disabling essential cookies may prevent you from using certain platform
                features.
              </p>{" "}
            </div>{" "}
            <div className="text-center">
              {" "}
              <p className="text-[#A0B1C0] mb-4">
                {" "}
                Questions about our cookie practices? Contact our privacy team at{" "}
                <a
                  href="mailto:privacy@halogate.io"
                  className="text-[#64FFDA] hover:underline"
                  data-testid="link-email-privacy-cookies"
                >
                  {" "}
                  privacy@halogate.io
                </a>{" "}
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
      </div>{" "}
    </PublicLayout>
  );
}
