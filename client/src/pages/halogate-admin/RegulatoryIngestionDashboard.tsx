import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Rss, Globe, CheckCircle2, Clock } from "lucide-react";

const SOURCES = [
  { name: "EU Official Journal (EUR-Lex)", region: "EU", status: "active", lastFetch: "1 min ago" },
  { name: "European Data Protection Board", region: "EU", status: "active", lastFetch: "5 min ago" },
  { name: "Financial Conduct Authority", region: "UK", status: "active", lastFetch: "12 min ago" },
  { name: "FinCEN Advisories", region: "US", status: "active", lastFetch: "8 min ago" },
  { name: "MiCA Official Register", region: "EU", status: "active", lastFetch: "3 min ago" },
  { name: "FATF Publications", region: "Global", status: "active", lastFetch: "20 min ago" },
];

export default function RegulatoryIngestionDashboard() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="heading-regulatory-ingestion">
          Regulatory Intelligence Ingestion
        </h1>
        <p className="text-muted-foreground mt-1">
          Live feed management and ingestion status for all regulatory intelligence sources.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Rss className="h-4 w-4" />
              Active Sources
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold" data-testid="stat-active-sources">{SOURCES.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Globe className="h-4 w-4" />
              Jurisdictions Covered
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold" data-testid="stat-jurisdictions">
              {[...new Set(SOURCES.map((s) => s.region))].length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Ingestion Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-600 dark:text-green-400" data-testid="stat-health">
              100%
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Feed Sources</CardTitle>
          <CardDescription>Status of all configured regulatory intelligence feeds.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="divide-y">
            {SOURCES.map((source) => (
              <div
                key={source.name}
                className="flex items-center justify-between py-3"
                data-testid={`row-source-${source.name.replace(/\s+/g, "-").toLowerCase()}`}
              >
                <div className="flex items-center gap-3">
                  <Rss className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div>
                    <p className="text-sm font-medium">{source.name}</p>
                    <p className="text-xs text-muted-foreground">{source.region}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {source.lastFetch}
                  </span>
                  <Badge variant="secondary" className="text-green-700 bg-green-100 dark:text-green-400 dark:bg-green-950">
                    Active
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
