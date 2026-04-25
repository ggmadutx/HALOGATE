import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  ArrowRight,
  Brain,
  Clock,
  Search,
  Filter,
  FileText,
  ShieldCheck,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow, format } from "date-fns";
import { Link } from "wouter";

interface LogicTrace {
  id: string;
  action: string;
  details: any;
  createdAt: string;
  userName: string | null;
}

export default function LogicTraceHistory() {
  const { data: traces, isLoading } = useQuery<LogicTrace[]>({
    queryKey: ["/api/compliance/logic-traces"],
  });

  if (isLoading) {
    return (
      <div className="container mx-auto py-8 space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-8 max-w-7xl animate-in slide-in-from-bottom-5 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Institutional Logic Traces</h1>
          <p className="text-muted-foreground">
            Immutable audit trail of all AI-driven reasoning and autonomous actions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant="secondary"
            className="px-3 py-1 bg-green-500/10 text-green-700 dark:text-green-400 border-0"
          >
            <ShieldCheck className="h-3 w-3 mr-1" /> FORENSIC_LOGGING: ON
          </Badge>
        </div>
      </div>

      <Card className="border border-primary/10">
        <CardHeader className="pb-3 border-b border-primary/5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="bg-primary/10 p-2 rounded-lg">
                <Brain className="h-5 w-5 text-primary" />
              </div>
              <CardTitle className="text-lg">Reasoning History</CardTitle>
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
              <div className="relative w-full md:w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search traces..." className="pl-9 h-9" />
              </div>
              <Button variant="outline" size="sm" className="h-9">
                <Filter className="h-4 w-4 mr-2" /> Filter
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="w-[180px]">Timestamp</TableHead>
                <TableHead>Event / Topic</TableHead>
                <TableHead>Reasoning Summary</TableHead>
                <TableHead>Griot Advice</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {traces && traces.length > 0 ? (
                traces.map((trace) => (
                  <TableRow key={trace.id} className="hover:bg-primary/5 transition-colors">
                    <TableCell className="text-xs font-medium">
                      <div className="flex flex-col">
                        <span>{format(new Date(trace.createdAt), "MMM d, yyyy")}</span>
                        <span className="text-muted-foreground font-normal">
                          {format(new Date(trace.createdAt), "HH:mm:ss")}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className="text-[10px] bg-primary/5 border-primary/10 lowercase"
                      >
                        {trace.event || trace.action}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-xs xl:max-w-sm">
                      <p className="text-xs text-muted-foreground line-clamp-2 italic">
                        {trace.details?.summary ||
                          trace.details?.reasoningChain ||
                          "Processing organizational impact..."}
                      </p>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {trace.details?.driftScore && (
                          <div
                            className={`h-2 w-2 rounded-full ${parseFloat(trace.details.driftScore) > 0.7 ? "bg-red-500" : "bg-yellow-500"}`}
                          />
                        )}
                        <span className="text-xs font-semibold truncate max-w-[150px]">
                          {trace.details?.griotAdvice?.substring(0, 50) ||
                            "No automated advice recorded"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/regulatory/logic-trace/${trace.id}`}>
                        <Button variant="ghost" size="sm" className="h-8 group">
                          Explore{" "}
                          <ArrowRight className="h-3 w-3 ml-2 group-hover:translate-x-1 transition-transform" />
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-64 text-center">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground opacity-40">
                      <Activity className="h-12 w-12 animate-pulse" />
                      <p>No logic traces available in the forensic ledger.</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-primary/5 border border-primary/10 space-y-3">
          <div className="flex items-center gap-2 text-primary">
            <ShieldCheck className="h-5 w-5" />
            <h3 className="font-bold">Immutable Verification</h3>
          </div>
          <p className="text-sm text-muted-foreground">
            Every logic trace displayed here is cryptographically hashed and anchored to the
            sovereign mesh. Once committed, the reasoning path cannot be altered or deleted.
          </p>
        </div>
        <div className="p-6 rounded-2xl bg-orange-500/5 border border-orange-500/10 space-y-3">
          <div className="flex items-center gap-2 text-orange-600">
            <FileText className="h-5 w-5" />
            <h3 className="font-bold">Audit Export</h3>
          </div>
          <p className="text-sm text-muted-foreground">
            Looking to present these reasonings to a regulator? Export the entire reasoning chain
            including SETA analysis and forensic proofs.
          </p>
          <Button
            variant="outline"
            className="w-full h-8 text-xs border-orange-500/20 hover:bg-orange-500/10"
            disabled
          >
            EXPORT REASONING CHAIN (.PDF)
          </Button>
        </div>
      </div>
    </div>
  );
}
