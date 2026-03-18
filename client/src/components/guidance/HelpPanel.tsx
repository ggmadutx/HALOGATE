import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { 
  HelpCircle, 
  Lightbulb,
  ExternalLink,
  BookOpen,
  ArrowRight,
  MessageCircle,
  PlayCircle,
  Star
} from "lucide-react";
import { Link } from "wouter";

interface HelpPanelData {
  id: string;
  pageKey: string;
  title: string;
  overview: string;
  whyItMatters: string;
  howToUse: string;
  bestPractices: string;
  relatedLinks: Array<{ title: string; url: string; type: string }> | null;
  videoUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

interface HelpPanelProps {
  pageKey: string;
}

export function ContextualHelpPanel({ pageKey }: HelpPanelProps) {
  const { data: helpData, isLoading } = useQuery<HelpPanelData>({
    queryKey: ["/api/guidance/help", pageKey],
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-48" />
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </CardContent>
      </Card>
    );
  }

  if (!helpData) {
    return null;
  }

  return (
    <Card data-testid="card-help-panel">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-primary" />
          <CardTitle className="text-base">{helpData.title}</CardTitle>
        </div>
        <CardDescription className="text-sm">
          {helpData.overview}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {helpData.whyItMatters && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <Star className="w-4 h-4 text-yellow-500" />
              Why It Matters
            </h4>
            <p className="text-sm text-muted-foreground">{helpData.whyItMatters}</p>
          </div>
        )}

        {helpData.howToUse && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-blue-500" />
              How to Use
            </h4>
            <p className="text-sm text-muted-foreground">{helpData.howToUse}</p>
          </div>
        )}

        {helpData.bestPractices && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Best Practices
            </h4>
            <p className="text-sm text-muted-foreground">{helpData.bestPractices}</p>
          </div>
        )}

        {helpData.videoUrl && (
          <a
            href={helpData.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-primary hover:underline p-2 rounded-md hover-elevate"
            data-testid="link-video"
          >
            <PlayCircle className="w-4 h-4" />
            <span>Watch Tutorial Video</span>
          </a>
        )}

        {helpData.relatedLinks && helpData.relatedLinks.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Resources
            </h4>
            <div className="space-y-1">
              {helpData.relatedLinks.map((link, i) => (
                <a
                  key={i}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-primary hover:underline p-2 rounded-md hover-elevate"
                  data-testid={`link-resource-${i}`}
                >
                  <ExternalLink className="w-3 h-3 flex-shrink-0" />
                  <span>{link.title}</span>
                </a>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function HelpButton({ pageKey }: HelpPanelProps) {
  const { data: helpData } = useQuery<HelpPanelData>({
    queryKey: ["/api/guidance/help", pageKey],
  });

  if (!helpData) {
    return null;
  }

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon"
          data-testid="button-help"
         aria-label="Help">
          <HelpCircle className="w-5 h-5" />
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-primary" />
            {helpData.title}
          </SheetTitle>
          <SheetDescription>
            {helpData.overview}
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-120px)] mt-4">
          <div className="space-y-6 pr-4">
            {helpData.whyItMatters && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium flex items-center gap-2">
                  <Star className="w-4 h-4 text-yellow-500" />
                  Why It Matters
                </h4>
                <p className="text-sm text-muted-foreground p-2 rounded-md bg-muted/50">
                  {helpData.whyItMatters}
                </p>
              </div>
            )}

            {helpData.howToUse && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-blue-500" />
                  How to Use
                </h4>
                <p className="text-sm text-muted-foreground p-2 rounded-md bg-muted/50">
                  {helpData.howToUse}
                </p>
              </div>
            )}

            {helpData.bestPractices && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  Best Practices
                </h4>
                <p className="text-sm text-muted-foreground p-2 rounded-md bg-muted/50">
                  {helpData.bestPractices}
                </p>
              </div>
            )}

            {helpData.videoUrl && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium flex items-center gap-2">
                  <PlayCircle className="w-4 h-4" />
                  Video Tutorial
                </h4>
                <a
                  href={helpData.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm p-3 rounded-md border hover-elevate"
                >
                  <PlayCircle className="w-4 h-4 flex-shrink-0" />
                  <span>Watch Tutorial</span>
                  <ArrowRight className="w-4 h-4 ml-auto text-muted-foreground" />
                </a>
              </div>
            )}

            {helpData.relatedLinks && helpData.relatedLinks.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  Helpful Resources
                </h4>
                <div className="space-y-2">
                  {helpData.relatedLinks.map((link, i) => (
                    <a
                      key={i}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm p-3 rounded-md border hover-elevate"
                    >
                      <ExternalLink className="w-4 h-4 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="font-medium">{link.title}</p>
                        <p className="text-xs text-muted-foreground">{link.type}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t">
              <Button asChild variant="outline" className="w-full">
                <Link href="/support">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Contact Support
                </Link>
              </Button>
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
