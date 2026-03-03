import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, Rocket, CheckSquare } from "lucide-react";
import { cn } from "@/lib/utils";

interface WelcomeBannerProps {
  userName: string;
  role: string;
  industry: string;
  frameworks: string[];
  onDismiss: () => void;
  onTakeTour: () => void;
  onCompleteSetup?: () => void;
}

export function WelcomeBanner({
  userName,
  role,
  industry,
  frameworks,
  onDismiss,
  onTakeTour,
  onCompleteSetup,
}: WelcomeBannerProps) {
  const [isDismissed, setIsDismissed] = useState(false);

  const handleDismiss = () => {
    setIsDismissed(true);
    setTimeout(() => onDismiss(), 300);
  };

  if (isDismissed) return null;

  return (
    <Card
      className={cn(
        "border-primary/20 bg-gradient-to-r from-primary/5 to-transparent relative overflow-hidden",
        "transition-all duration-300 ease-out animate-in fade-in slide-in-from-top-4"
      )}
    >
      <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,transparent,black)]" />

      <CardContent className="relative py-6">
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 h-8 w-8"
          onClick={handleDismiss}
          aria-label="Dismiss welcome banner"
        >
          <X className="h-4 w-4" />
        </Button>

        <div className="flex flex-col md:flex-row items-start md:items-center gap-4 pr-10">
          <div className="flex-shrink-0">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Rocket className="h-6 w-6 text-primary" />
            </div>
          </div>

          <div className="flex-1 space-y-2">
            <h3 className="text-lg font-semibold">
              Welcome to Halogate, {userName}
            </h3>

            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span>You're set up as:</span>
              <Badge variant="outline" className="font-medium">
                {role}
              </Badge>
              <span className="text-muted-foreground/50">•</span>
              <span>Industry:</span>
              <Badge variant="outline" className="font-medium">
                {industry}
              </Badge>
            </div>

            {frameworks.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <span>Primary Frameworks:</span>
                {frameworks.map((framework) => (
                  <Badge
                    key={framework}
                    variant="secondary"
                    className="font-medium"
                  >
                    {framework}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="default"
              size="sm"
              onClick={onTakeTour}
              className="gap-2"
            >
              <Rocket className="h-4 w-4" />
              Take Quick Tour
            </Button>
            {onCompleteSetup && (
              <Button
                variant="outline"
                size="sm"
                onClick={onCompleteSetup}
                className="gap-2"
              >
                <CheckSquare className="h-4 w-4" />
                Complete Setup
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
