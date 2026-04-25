import { useState } from "react";
import { useLocation } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ExternalLink, BookOpen, ArrowRight } from "lucide-react";
import {
  buildCitationUrl,
  REGULATION_LINKS,
  getRegulationDisplayName,
} from "@shared/regulationLinks";

interface Citation {
  regulation: string;
  articleCode: string;
  rawMatch: string;
  valid: boolean;
  internalUrl?: string;
  externalUrl: string;
}

interface CitationRendererProps {
  message: string;
  citations?: Citation[];
}

function CitationBadge({ citation }: { citation: Citation }) {
  const [, navigate] = useLocation();
  const [open, setOpen] = useState(false);
  const displayName = getRegulationDisplayName(citation.regulation);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Badge
          variant="outline"
          className="cursor-pointer inline-flex mx-0.5 no-default-active-elevate"
          data-testid={`citation-badge-${citation.regulation}-${citation.articleCode.replace(/\s+/g, "-")}`}
        >
          <BookOpen className="h-3 w-3 mr-1" />
          {citation.rawMatch}
        </Badge>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-3" align="start">
        <div className="space-y-3">
          <div>
            <p className="font-medium text-sm">{displayName}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{citation.rawMatch}</p>
          </div>
          <div className="flex flex-col gap-2">
            {citation.internalUrl && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  navigate(citation.internalUrl!);
                  setOpen(false);
                }}
                data-testid={`citation-internal-${citation.regulation}`}
              >
                <ArrowRight className="h-3 w-3 mr-1" />
                View in Griot
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                window.open(citation.externalUrl, "_blank", "noopener,noreferrer");
                setOpen(false);
              }}
              data-testid={`citation-external-${citation.regulation}`}
            >
              <ExternalLink className="h-3 w-3 mr-1" />
              View Official Source
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function buildCitationFromText(rawMatch: string): Citation | null {
  const regCodes = Object.keys(REGULATION_LINKS);
  for (const code of regCodes) {
    const pattern = new RegExp(`^${code.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s+(.+)$`, "i");
    const match = rawMatch.match(pattern);
    if (match) {
      const articleCode = match[1].trim();
      const urls = buildCitationUrl(code, articleCode);
      return {
        regulation: code,
        articleCode,
        rawMatch,
        valid: true,
        internalUrl: urls.internalUrl,
        externalUrl: urls.externalUrl,
      };
    }

    if (rawMatch.toUpperCase() === code.toUpperCase()) {
      const urls = buildCitationUrl(code, "");
      return {
        regulation: code,
        articleCode: "",
        rawMatch,
        valid: true,
        internalUrl: urls.internalUrl,
        externalUrl: urls.externalUrl,
      };
    }
  }
  return null;
}

export default function CitationRenderer({ message, citations }: CitationRendererProps) {
  if (!citations || citations.length === 0) {
    const regCodes = Object.keys(REGULATION_LINKS);
    const escapedCodes = regCodes.map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const citationPattern = new RegExp(
      `((?:${escapedCodes.join("|")})(?:\\s+(?:Article|Art\\.?|Section|Sec\\.?|Rule|Requirement|Annex)\\s+[\\w.()-]+)?)`,
      "gi",
    );

    const parts = message.split(citationPattern);

    if (parts.length <= 1) {
      return <span data-testid="message-text">{message}</span>;
    }

    return (
      <span data-testid="message-text">
        {parts.map((part, idx) => {
          const builtCitation = buildCitationFromText(part);
          if (builtCitation) {
            return <CitationBadge key={idx} citation={builtCitation} />;
          }
          return <span key={idx}>{part}</span>;
        })}
      </span>
    );
  }

  const citationMap = new Map<string, Citation>();
  for (const c of citations) {
    citationMap.set(c.rawMatch.toLowerCase(), c);
  }

  const rawMatches = citations.map((c) => c.rawMatch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (rawMatches.length === 0) {
    return <span data-testid="message-text">{message}</span>;
  }

  const pattern = new RegExp(`(${rawMatches.join("|")})`, "gi");
  const parts = message.split(pattern);

  return (
    <span data-testid="message-text">
      {parts.map((part, idx) => {
        const citation = citationMap.get(part.toLowerCase());
        if (citation) {
          return <CitationBadge key={idx} citation={{ ...citation, rawMatch: part }} />;
        }
        return <span key={idx}>{part}</span>;
      })}
    </span>
  );
}
