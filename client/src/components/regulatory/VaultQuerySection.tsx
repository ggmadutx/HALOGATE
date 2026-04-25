import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, BookOpen, FileText, ArrowRight, ShieldCheck, Quote, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import { GriotIcon } from "@/components/icons/GriotIcon";

/**
 * VaultQuerySection
 *
 * The "Ask the Vault" surface for high-intent regulatory Q&A.
 * Features RAG-grounded synthesis with verifiable citations.
 */
export function VaultQuerySection() {
  const [query, setQuery] = useState("");
  const [lastResult, setLastResult] = useState<{ advice: string; citations: any[] } | null>(null);

  const queryMutation = useMutation({
    mutationFn: async (q: string) => {
      const res = await apiRequest("POST", "/api/vault/query", { query: q });
      return res.json();
    },
    onSuccess: (data) => {
      setLastResult(data);
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || queryMutation.isPending) return;
    queryMutation.mutate(query);
  };

  return (
    <Card className="border-none bg-slate-100 dark:bg-slate-900/50 shadow-inner overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500" />

      <CardHeader className="pt-8 text-center">
        <div className="mx-auto p-4 rounded-2xl bg-white dark:bg-slate-800 shadow-xl mb-6 inline-flex border border-slate-200 dark:border-slate-700">
          <BookOpen className="h-8 w-8 text-indigo-500" />
        </div>
        <CardTitle className="text-3xl font-bold tracking-tight">
          Ask the Regulatory Vault
        </CardTitle>
        <CardDescription className="text-lg max-w-2xl mx-auto mt-2">
          Direct, cited answers from MiCA, DORA, GDPR, and jurisdictional frameworks.
        </CardDescription>
      </CardHeader>

      <CardContent className="pb-12 max-w-4xl mx-auto">
        <form onSubmit={handleSearch} className="relative group max-w-2xl mx-auto">
          <div className="absolute inset-0 bg-indigo-500/20 blur-2xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500 pointer-events-none" />
          <div className="relative flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <Input
                className="h-14 pl-12 pr-4 bg-white dark:bg-slate-800 border-2 border-transparent focus-visible:border-indigo-500 rounded-2xl text-lg shadow-lg"
                placeholder="How does MiCA classify my utility token?"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              className="h-14 px-8 rounded-2xl bg-indigo-600 hover:bg-indigo-700 shadow-lg shrink-0"
              disabled={queryMutation.isPending}
            >
              {queryMutation.isPending ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  <GriotIcon className="h-5 w-5 mr-2 text-white" />
                  Ask Griot
                </>
              )}
            </Button>
          </div>
        </form>

        {queryMutation.isPending && (
          <div className="mt-12 space-y-4 animate-pulse">
            <div className="h-4 bg-slate-300 dark:bg-slate-700 rounded w-3/4 mx-auto" />
            <div className="h-4 bg-slate-300 dark:bg-slate-700 rounded w-1/2 mx-auto" />
            <div className="h-4 bg-slate-300 dark:bg-slate-700 rounded w-2/3 mx-auto" />
          </div>
        )}

        {lastResult && !queryMutation.isPending && (
          <div className="mt-12 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Advice Container */}
            <div className="p-8 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Quote className="h-24 w-24 text-indigo-500" />
              </div>

              <div className="flex items-center gap-2 mb-6">
                <Badge className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/10 border-emerald-500/20">
                  <ShieldCheck className="h-3 w-3 mr-1" />
                  Grounded Advice
                </Badge>
                <span className="text-xs text-slate-500">Confidence: High</span>
              </div>

              <div className="prose prose-slate dark:prose-invert max-w-none">
                <p className="text-xl text-slate-800 dark:text-slate-100 leading-relaxed font-medium">
                  {lastResult.advice}
                </p>
              </div>

              <div className="mt-8 flex items-center justify-between border-t dark:border-slate-700 pt-6">
                <div className="text-sm text-slate-500">Generated by Halogate RAG Engine</div>
                <Button
                  variant="ghost"
                  className="text-indigo-500 hover:text-indigo-400 p-0 h-auto"
                >
                  Export as PDF <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>

            {/* Citations Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="col-span-full mb-2">
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Direct Citations ({lastResult.citations.length})
                </h4>
              </div>
              {lastResult.citations.map((cit, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/30 transition-all group"
                >
                  <div className="flex items-center justify-between mb-3">
                    <Badge
                      variant="outline"
                      className="border-indigo-500/30 text-indigo-500 text-[10px]"
                    >
                      {cit.regulation}
                    </Badge>
                    <span className="text-xs font-bold text-slate-500 group-hover:text-indigo-400 transition-colors">
                      {cit.reference}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3 italic">
                    "...{cit.contentPreview}..."
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
