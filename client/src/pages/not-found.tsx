import { Button } from "@/components/ui/button";
import { ShieldCheck, ArrowLeft, Home } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      {" "}
      <div className="text-center max-w-md">
        {" "}
        <div className="flex justify-center mb-6">
          {" "}
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            {" "}
            <ShieldCheck className="w-8 h-8 text-primary" />{" "}
          </div>{" "}
        </div>{" "}
        <h1 className="text-6xl font-bold text-foreground mb-2" data-testid="text-404-code">
          404
        </h1>{" "}
        <h2 className="text-xl font-semibold text-foreground mb-4" data-testid="text-404-title">
          Page Not Found
        </h2>{" "}
        <p className="text-muted-foreground mb-8" data-testid="text-404-message">
          The page you're looking for doesn't exist or
        </p>{" "}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {" "}
          <Button asChild className="gap-2" data-testid="button-go-home">
            <Link href="/">
              {" "}
              <Home className="w-4 h-4" /> Back to Home
            </Link>
          </Button>{" "}
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => window.history.back()}
            data-testid="button-go-back"
          >
            {" "}
            <ArrowLeft className="w-4 h-4" /> Go Back
          </Button>{" "}
        </div>{" "}
        <p className="text-xs text-muted-foreground mt-8">
          {" "}
          Halogate - Enterprise Privacy Compliance Platform
        </p>{" "}
      </div>{" "}
    </div>
  );
}
