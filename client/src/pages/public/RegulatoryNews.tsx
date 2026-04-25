import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { ArrowLeft, ArrowRight, Newspaper, Shield } from "lucide-react";
import { RegulatoryNewsFeed } from "@/components/regulatory/RegulatoryNewsFeed";
import { PublicLayout } from "@/components/public/PublicLayout";

export default function RegulatoryNews() {
  const { isAuthenticated } = useAuth();

  const content = (
    <div data-testid="regulatory-news-page">
      {" "}
      <main className="py-12 px-4">
        {" "}
        <div className="max-w-4xl mx-auto">
          {" "}
          <div className="mb-8">
            {" "}
            <div className="flex flex-wrap items-center gap-3 mb-4">
              {" "}
              <Button
                variant="ghost"
                size="icon"
                asChild
                data-testid="button-back"
                aria-label="Go back"
              >
                <Link href="/">
                  {" "}
                  <ArrowLeft className="h-5 w-5" />{" "}
                </Link>
              </Button>{" "}
              <div className="p-2 rounded-lg bg-primary/10">
                {" "}
                <Newspaper className="h-6 w-6 text-primary" />{" "}
              </div>{" "}
              <div>
                {" "}
                <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">
                  {" "}
                  Regulatory News
                </h1>{" "}
                <p className="text-muted-foreground">
                  Stay informed on the latest privacy and compliance
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex flex-wrap gap-2" data-testid="regulation-badges">
              {" "}
              {["GDPR", "CCPA", "MiCA", "DORA", "HIPAA", "State Laws"].map((reg) => (
                <Badge
                  key={reg}
                  variant="secondary"
                  className="text-xs"
                  data-testid={`badge-${reg.toLowerCase().replace(/\s/g, "-")}`}
                >
                  {" "}
                  {reg}
                </Badge>
              ))}
            </div>{" "}
          </div>{" "}
          <RegulatoryNewsFeed showFilters={true} showViewAll={false} compact={false} />{" "}
          {!isAuthenticated && (
            <div
              className="mt-12 p-6 rounded-lg border bg-muted/30 text-center"
              data-testid="marketing-cta"
            >
              {" "}
              <div className="flex items-center justify-center gap-2 mb-3">
                {" "}
                <Shield className="h-5 w-5 text-primary" />{" "}
                <h2 className="text-lg font-semibold">Automate Your Compliance</h2>{" "}
              </div>{" "}
              <p className="text-muted-foreground mb-4 max-w-xl mx-auto">
                Get real-time regulatory alerts, automated control
              </p>{" "}
              <Button asChild data-testid="button-get-started-cta">
                <Link href="/trial-signup">
                  {" "}
                  Get Started
                  <ArrowRight className="h-4 w-4 ml-2" />{" "}
                </Link>
              </Button>{" "}
            </div>
          )}
        </div>{" "}
      </main>{" "}
    </div>
  );

  if (isAuthenticated) {
    return content;
  }

  return <PublicLayout breadcrumbs={[{ label: "Regulatory News" }]}> {content}</PublicLayout>;
}
