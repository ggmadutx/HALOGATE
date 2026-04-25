import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  insertMicaWhitePaperSchema,
  type MicaWhitePaper,
  type MicaMarketingReview,
} from "@shared/schema";
import {
  Plus,
  FileText,
  CheckCircle2,
  Clock,
  ShieldCheck,
  AlertCircle,
  BarChart3,
  ArrowRight,
  Download,
  Scale,
  Flag,
  Landmark,
  DollarSign,
  Send,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function MicaWhitePaper() {
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedPaper, setSelectedPaper] = useState<MicaWhitePaper | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const {
    data: whitePapersData,
    isLoading: isLoadingWhitePapers,
    isError: isErrorWhitePapers,
  } = useQuery<{ papers: MicaWhitePaper[]; total: number }>({
    queryKey: ["/api/mica/white-papers"],
  });

  const {
    data: marketingReviewsData,
    isLoading: isLoadingReviews,
    isError: isErrorReviews,
  } = useQuery<{ reviews: MicaMarketingReview[]; total: number }>({
    queryKey: ["/api/mica/marketing-reviews"],
  });

  // Ensure data is always an array
  const whitePapers = whitePapersData?.papers ?? [];
  const marketingReviews = marketingReviewsData?.reviews ?? [];

  const createMutation = useMutation({
    mutationFn: async (values: any) => {
      const res = await apiRequest("POST", "/api/mica/white-papers", values);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mica/white-papers"] });
      setIsCreateOpen(false);
      form.reset();
      toast({
        title: "White Paper Created",
        description:
          "Your new MiCA-compliant white paper has been created and is ready for editing.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to create white paper. Please try again.",
        variant: "destructive",
      });
    },
  });

  const form = useForm({
    resolver: zodResolver(insertMicaWhitePaperSchema),
    defaultValues: {
      title: "",
      tokenType: "utility",
      tokenSymbol: "",
      issuerName: "",
      status: "draft",
      ixbrlCompliant: false,
    },
  });

  const stats = {
    total: whitePapers.length,
    approved: whitePapers.filter((wp) => wp.status === "approved").length,
    ixbrlPercent: whitePapers.length
      ? Math.round(
          (whitePapers.filter((wp) => wp.ixbrlCompliant).length / whitePapers.length) * 100,
        )
      : 0,
    inReview: whitePapers.filter((wp) => wp.status === "review").length,
  };

  const getStatusBadge = (status: string | null | undefined) => {
    switch (status) {
      case "approved":
        return (
          <Badge
            className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
            data-testid={`badge-status-${status}`}
          >
            Approved
          </Badge>
        );
      case "submitted":
        return (
          <Badge
            className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
            data-testid={`badge-status-${status}`}
          >
            Submitted
          </Badge>
        );
      case "review":
        return (
          <Badge
            className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300"
            data-testid={`badge-status-${status}`}
          >
            In Review
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary" data-testid={`badge-status-${status}`}>
            Draft
          </Badge>
        );
    }
  };

  const getTokenTypeBadge = (type: string | null | undefined) => {
    if (!type)
      return (
        <Badge variant="outline" data-testid="badge-token-type-unknown">
          Unknown
        </Badge>
      );
    switch (type.toLowerCase()) {
      case "utility":
        return (
          <Badge
            variant="outline"
            className="border-blue-200 text-blue-700"
            data-testid="badge-token-type-utility"
          >
            Utility Token
          </Badge>
        );
      case "art":
        return (
          <Badge
            variant="outline"
            className="border-purple-200 text-purple-700"
            data-testid="badge-token-type-art"
          >
            ART
          </Badge>
        );
      case "emt":
        return (
          <Badge
            variant="outline"
            className="border-orange-200 text-orange-700"
            data-testid="badge-token-type-emt"
          >
            EMT
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" data-testid={`badge-token-type-${type}`}>
            {type}
          </Badge>
        );
    }
  };

  return (
    <div className="flex-1 overflow-auto p-8 space-y-8 bg-background">
      {" "}
      <div className="flex flex-col gap-2">
        {" "}
        <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">
          {" "}
          MiCA White Paper Generator
        </h1>{" "}
        <p className="text-muted-foreground text-lg">
          Author, review, and submit MiCA-compliant crypto-asset white papers with iXBRL tagging
        </p>{" "}
      </div>{" "}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {" "}
        <Card className="hover-elevate">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-1">
            {" "}
            <CardTitle className="text-sm font-medium">Total White Papers</CardTitle>{" "}
            <FileText className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {isLoadingWhitePapers ? (
              <Skeleton className="h-7 w-12" />
            ) : (
              <div className="text-2xl font-bold" data-testid="text-total-white-papers">
                {" "}
                {stats.total}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
        <Card className="hover-elevate">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-1">
            {" "}
            <CardTitle className="text-sm font-medium">Approved by NCA</CardTitle>{" "}
            <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {isLoadingWhitePapers ? (
              <Skeleton className="h-7 w-12" />
            ) : (
              <div className="text-2xl font-bold" data-testid="text-approved-count">
                {" "}
                {stats.approved}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
        <Card className="hover-elevate">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-1">
            {" "}
            <CardTitle className="text-sm font-medium">iXBRL Compliance</CardTitle>{" "}
            <ShieldCheck className="h-4 w-4 text-blue-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {isLoadingWhitePapers ? (
              <Skeleton className="h-7 w-12" />
            ) : (
              <div className="text-2xl font-bold" data-testid="text-ixbrl-percentage">
                {" "}
                {stats.ixbrlPercent}%
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
        <Card className="hover-elevate">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-1">
            {" "}
            <CardTitle className="text-sm font-medium">Currently in Review</CardTitle>{" "}
            <Clock className="h-4 w-4 text-yellow-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {isLoadingWhitePapers ? (
              <Skeleton className="h-7 w-12" />
            ) : (
              <div className="text-2xl font-bold" data-testid="text-in-review-count">
                {" "}
                {stats.inReview}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs defaultValue="white-papers" className="w-full space-y-6">
        {" "}
        <div className="flex items-center justify-between">
          {" "}
          <TabsList>
            {" "}
            <TabsTrigger value="white-papers" data-testid="tab-white-papers">
              White Papers
            </TabsTrigger>{" "}
            <TabsTrigger value="us-offering" data-testid="tab-us-offering">
              <Flag className="h-4 w-4 mr-1" />
              US Offering Statements
            </TabsTrigger>{" "}
            <TabsTrigger value="marketing" data-testid="tab-marketing-reviews">
              Marketing Reviews
            </TabsTrigger>{" "}
          </TabsList>{" "}
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            {" "}
            <DialogTrigger asChild>
              <Button data-testid="button-create-white-paper">
                {" "}
                <Plus className="mr-2 h-4 w-4" /> Create New White Paper
              </Button>
            </DialogTrigger>{" "}
            <DialogContent className="sm:max-w-[425px]">
              {" "}
              <DialogHeader>
                {" "}
                <DialogTitle>New White Paper</DialogTitle>{" "}
                <DialogDescription>
                  {" "}
                  Initialize a new MiCA-compliant white paper for your digital asset.
                </DialogDescription>{" "}
              </DialogHeader>{" "}
              <Form {...form}>
                {" "}
                <form
                  onSubmit={form.handleSubmit((v) => createMutation.mutate(v))}
                  className="space-y-4"
                >
                  {" "}
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>White Paper Title</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            placeholder="e.g. Halogen Network Protocol"
                            {...field}
                            data-testid="input-title"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="tokenType"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Token Type</FormLabel>{" "}
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          {" "}
                          <FormControl>
                            {" "}
                            <SelectTrigger data-testid="select-token-type">
                              {" "}
                              <SelectValue placeholder="Select token type" />{" "}
                            </SelectTrigger>{" "}
                          </FormControl>{" "}
                          <SelectContent>
                            {" "}
                            <SelectItem value="utility">Utility Token</SelectItem>{" "}
                            <SelectItem value="art">Asset-Referenced Token (ART)</SelectItem>{" "}
                            <SelectItem value="emt">Electronic Money Token (EMT)</SelectItem>{" "}
                          </SelectContent>{" "}
                        </Select>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="tokenSymbol"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Token Symbol</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            placeholder="e.g. HALO"
                            {...field}
                            data-testid="input-token-symbol"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="issuerName"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Issuer Name</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            placeholder="Full legal name"
                            {...field}
                            data-testid="input-issuer-name"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={createMutation.isPending}
                    data-testid="button-submit-white-paper"
                  >
                    {" "}
                    {createMutation.isPending ? "Creating..." : "Create White Paper"}
                  </Button>{" "}
                </form>{" "}
              </Form>{" "}
            </DialogContent>{" "}
          </Dialog>{" "}
        </div>{" "}
        <TabsContent value="white-papers" className="space-y-4">
          {" "}
          {isLoadingWhitePapers ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {" "}
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-[200px] w-full" />
              ))}
            </div>
          ) : !whitePapers || whitePapers.length === 0 ? (
            <Card className="border-dashed flex flex-col items-center justify-center py-20 text-center">
              {" "}
              <FileText className="h-12 w-12 text-muted-foreground mb-4 opacity-20" />{" "}
              <h3 className="text-lg font-semibold">No White Papers Found</h3>{" "}
              <p className="text-muted-foreground max-w-sm mx-auto mb-6">
                Start by creating your first MiCA-compliant white paper to begin the regulatory
                disclosure process.
              </p>{" "}
              <Button variant="outline" onClick={() => setIsCreateOpen(true)}>
                {" "}
                <Plus className="mr-2 h-4 w-4" /> Create Your First White Paper
              </Button>{" "}
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {" "}
              {whitePapers.map((paper) => (
                <Card
                  key={paper.id}
                  className="hover-elevate group"
                  data-testid={`card-white-paper-${paper.id}`}
                >
                  {" "}
                  <CardHeader className="flex flex-row items-start justify-between space-y-0 gap-1 pb-2">
                    {" "}
                    <div className="space-y-1">
                      {" "}
                      <CardTitle
                        className="text-lg line-clamp-1"
                        data-testid={`text-paper-title-${paper.id}`}
                      >
                        {" "}
                        {paper.title}
                      </CardTitle>{" "}
                      <CardDescription className="flex items-center gap-2">
                        {" "}
                        {paper.tokenSymbol && (
                          <span
                            className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded"
                            data-testid={`text-token-symbol-${paper.id}`}
                          >
                            {paper.tokenSymbol}
                          </span>
                        )}
                        {getTokenTypeBadge(paper.tokenType)}
                      </CardDescription>{" "}
                    </div>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    <div className="flex items-center justify-between">
                      {" "}
                      <span className="text-sm text-muted-foreground">Status</span>{" "}
                      <div data-testid={`badge-status-${paper.id}`}>
                        {getStatusBadge(paper.status || "draft")}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-center justify-between">
                      {" "}
                      <span className="text-sm text-muted-foreground">iXBRL Compliance</span>{" "}
                      {paper.ixbrlCompliant ? (
                        <div
                          className="flex items-center text-xs text-green-600 font-medium"
                          data-testid={`status-ixbrl-compliant-${paper.id}`}
                        >
                          {" "}
                          <ShieldCheck className="mr-1 h-3 w-3" /> Compliant
                        </div>
                      ) : (
                        <div
                          className="flex items-center text-xs text-yellow-600 font-medium"
                          data-testid={`status-ixbrl-pending-${paper.id}`}
                        >
                          {" "}
                          <AlertCircle className="mr-1 h-3 w-3" /> Incomplete
                        </div>
                      )}
                    </div>{" "}
                    <Button
                      variant="ghost"
                      className="w-full justify-between mt-2 group-hover:bg-accent no-default-hover-elevate"
                      data-testid={`button-view-details-${paper.id}`}
                      onClick={() => {
                        setSelectedPaper(paper);
                        setIsDetailsOpen(true);
                      }}
                    >
                      {" "}
                      View Details
                      <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />{" "}
                    </Button>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>
          )}
        </TabsContent>{" "}
        <TabsContent value="us-offering" className="space-y-6">
          <div className="p-4 rounded-lg border bg-gradient-to-r from-blue-500/5 to-transparent border-blue-500/20">
            <div className="flex items-start gap-3">
              <Scale className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium">
                  CLARITY Act — US Offering Statement Requirements
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  H.R. 3633 requires offering statements for digital assets on expected-to-mature
                  blockchains. Maximum $75M offering cap per 12-month period. Must include
                  blockchain maturity disclosure, risk factors, and SEC filing status.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            <Card data-testid="card-offering-total">
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Offerings</CardTitle>
                <FileText className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-offering-total">
                  0
                </div>
              </CardContent>
            </Card>
            <Card data-testid="card-offering-cap">
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">12-Month Cap Used</CardTitle>
                <DollarSign className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-offering-cap">
                  $0
                </div>
                <p className="text-xs text-muted-foreground">of $75M maximum</p>
              </CardContent>
            </Card>
            <Card data-testid="card-offering-filed">
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Filed with SEC</CardTitle>
                <Send className="h-4 w-4 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-offering-filed">
                  0
                </div>
              </CardContent>
            </Card>
            <Card data-testid="card-offering-maturity">
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Maturity Disclosed</CardTitle>
                <ShieldCheck className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-offering-maturity">
                  0
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Landmark className="h-5 w-5" /> US Offering Statement Requirements
              </CardTitle>
              <CardDescription>
                Required elements under CLARITY Act for expected-to-mature blockchain token
                offerings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="p-4 rounded-lg border space-y-2">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-blue-600" />
                    <h4 className="text-sm font-medium">$75M Offering Cap</h4>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Maximum aggregate offering amount of $75 million in any 12-month period under
                    CLARITY exemption. Exceeding this cap requires full SEC registration.
                  </p>
                  <div className="mt-2">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-muted-foreground">Cap utilization</span>
                      <span className="font-medium">$0 / $75,000,000</span>
                    </div>
                  </div>
                </div>
                <div className="p-4 rounded-lg border space-y-2">
                  <div className="flex items-center gap-2">
                    <Scale className="h-4 w-4 text-green-600" />
                    <h4 className="text-sm font-medium">Maturity Disclosure</h4>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Must disclose blockchain maturity classification
                    (mature/expected-to-mature/non-mature), decentralization metrics, and governance
                    structure in the offering statement.
                  </p>
                </div>
                <div className="p-4 rounded-lg border space-y-2">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-yellow-600" />
                    <h4 className="text-sm font-medium">Risk Factor Disclosure</h4>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Material risk factors including technology risks, regulatory uncertainty,
                    liquidity risks, and potential for reclassification if maturity status changes.
                  </p>
                </div>
                <div className="p-4 rounded-lg border space-y-2">
                  <div className="flex items-center gap-2">
                    <Send className="h-4 w-4 text-purple-600" />
                    <h4 className="text-sm font-medium">SEC Filing Status</h4>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Track offering statement filing with the SEC, review status, and any comments or
                    amendments required before the offering can proceed.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" /> Offering Statement Registry
                  </CardTitle>
                  <CardDescription>
                    Track US offering statements alongside MiCA white papers
                  </CardDescription>
                </div>
                <Button
                  data-testid="button-create-offering"
                  onClick={() =>
                    toast({
                      title: "Offering Statement",
                      description:
                        "Offering statement creation will be available when you configure your first token with expected-to-mature classification.",
                    })
                  }
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Create Offering Statement
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <Flag className="h-12 w-12 mb-3 opacity-40" />
                <p className="font-medium">No US offering statements</p>
                <p className="text-sm">
                  Create an offering statement for tokens on expected-to-mature blockchains
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>{" "}
        <TabsContent value="marketing" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-1">
              {" "}
              <div className="space-y-1">
                {" "}
                <CardTitle>Marketing Communication Reviews</CardTitle>{" "}
                <CardDescription>
                  Ensure your marketing materials comply with MiCA Art. 7 disclosure requirements
                  before publication
                </CardDescription>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingReviews ? (
                <div className="space-y-2">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : !marketingReviews || marketingReviews.length === 0 ? (
                <div className="py-20 text-center flex flex-col items-center">
                  {" "}
                  <BarChart3 className="h-12 w-12 text-muted-foreground mb-4 opacity-20" />{" "}
                  <h3 className="text-lg font-semibold">No Reviews Found</h3>{" "}
                  <p className="text-muted-foreground max-w-sm mx-auto">
                    Marketing communications linked to your white papers will appear here for
                    compliance review.
                  </p>{" "}
                </div>
              ) : (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Material Title</TableHead> <TableHead>Type</TableHead>{" "}
                      <TableHead>Status</TableHead> <TableHead>Reviewer</TableHead>{" "}
                      <TableHead className="text-right">Actions</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {marketingReviews.map((review) => (
                      <TableRow key={review.id} data-testid={`row-marketing-review-${review.id}`}>
                        {" "}
                        <TableCell
                          className="font-medium"
                          data-testid={`text-review-title-${review.id}`}
                        >
                          {" "}
                          {review.contentSummary || "Untitled Material"}
                        </TableCell>{" "}
                        <TableCell data-testid={`text-review-type-${review.id}`}>
                          {" "}
                          {review.communicationType}
                        </TableCell>{" "}
                        <TableCell data-testid={`badge-review-status-${review.id}`}>
                          {" "}
                          <Badge
                            variant={review.reviewStatus === "approved" ? "default" : "secondary"}
                          >
                            {" "}
                            {review.reviewStatus || "pending"}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell
                          className="text-muted-foreground text-sm"
                          data-testid={`text-reviewer-${review.id}`}
                        >
                          {" "}
                          Internal Reviewer
                        </TableCell>{" "}
                        <TableCell className="text-right">
                          {" "}
                          <Button
                            variant="ghost"
                            size="sm"
                            data-testid={`button-view-review-${review.id}`}
                            onClick={() =>
                              toast({
                                title: "Review Details",
                                description: `Opening review details for ${review.communicationType || "this material"}`,
                              })
                            }
                          >
                            {" "}
                            View
                          </Button>{" "}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        {" "}
        <DialogContent className="sm:max-w-[600px]">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              <FileText className="h-5 w-5" /> {selectedPaper?.title || "White Paper Details"}
            </DialogTitle>{" "}
            <DialogDescription>
              {" "}
              MiCA compliant white paper documentation and compliance status
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedPaper && (
            <div className="space-y-6">
              {" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Token Symbol</span>{" "}
                  <p className="font-mono font-medium">{selectedPaper.tokenSymbol || "N/A"}</p>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Token Type</span>{" "}
                  <p className="font-medium capitalize">{selectedPaper.tokenType}</p>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Issuer</span>{" "}
                  <p className="font-medium">{selectedPaper.issuerName || "Not specified"}</p>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Status</span>{" "}
                  <div>{getStatusBadge(selectedPaper.status || "draft")}</div>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <h4 className="font-medium">Compliance Status</h4>{" "}
                <div className="flex items-center gap-4">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    {selectedPaper.ixbrlCompliant ? (
                      <>
                        {" "}
                        <ShieldCheck className="h-4 w-4 text-green-600" />{" "}
                        <span className="text-sm text-green-600 font-medium">
                          iXBRL Compliant
                        </span>{" "}
                      </>
                    ) : (
                      <>
                        {" "}
                        <AlertCircle className="h-4 w-4 text-yellow-600" />{" "}
                        <span className="text-sm text-yellow-600 font-medium">
                          iXBRL Pending
                        </span>{" "}
                      </>
                    )}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex gap-2 pt-4 border-t">
                {" "}
                <Button
                  className="flex-1"
                  data-testid="button-edit-paper"
                  onClick={() =>
                    toast({
                      title: "Editor Opening",
                      description: "Opening white paper in the document editor.",
                    })
                  }
                >
                  {" "}
                  Edit White Paper
                </Button>{" "}
                <Button
                  variant="outline"
                  onClick={() => {
                    const blob = new Blob([JSON.stringify(selectedPaper, null, 2)], {
                      type: "application/json",
                    });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `${selectedPaper.tokenSymbol}_whitepaper.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                    toast({
                      title: "Exported",
                      description: `${selectedPaper.tokenSymbol} white paper downloaded`,
                    });
                  }}
                  data-testid="button-download-paper"
                >
                  {" "}
                  <Download className="h-4 w-4 mr-2" /> Export
                </Button>{" "}
              </div>{" "}
            </div>
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
