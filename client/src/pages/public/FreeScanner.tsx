import { useState, useCallback, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { PublicLayout } from "@/components/public/PublicLayout";
import { DataCollectionDisclaimer } from "@/components/ui/data-collection-disclaimer";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import {
  Upload,
  Shield,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Mail,
  CreditCard,
  Phone,
  MapPin,
  User,
  Calendar,
  Globe,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Search,
  Lock,
  Zap,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
const halogateLogoUrl = "/images/halogate-logo.jpg";

interface ScanResult {
  scanId: string;
  success: boolean;
  summary: {
    recordsScanned: number;
    fileSize: number;
    totalPiiFound: number;
    riskScore: number;
    riskLevel: "low" | "medium" | "high" | "critical";
    toxicDataFound: boolean;
  };
  findings: {
    emails: number;
    ssn: number;
    creditCards: number;
    phoneNumbers: number;
    addresses: number;
    names: number;
    dob: number;
    ipAddresses: number;
    other: number;
  };
  details: Array<{
    type: string;
    count: number;
    severity: string;
    description: string;
  }>;
  recommendations: string[];
  cta: {
    message: string;
    demoUrl: string;
    pricingUrl: string;
  };
}

export default function FreeScanner() {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [textContent, setTextContent] = useState("");
  const [email, setEmail] = useState("");
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    document.title = "Free Data Risk Scanner | Halogate";

    const setMetaTag = (property: string, content: string, isProperty = true) => {
      const attr = isProperty ? "property" : "name";
      let meta = document.querySelector(`meta[${attr}="${property}"]`);
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute(attr, property);
        document.head.appendChild(meta);
      }
      meta.setAttribute("content", content);
    };

    const description = "Scan your data for PII exposure risks";
    setMetaTag("description", description, false);
    setMetaTag("og:title", "Free Data Risk Scanner | Halogate");
    setMetaTag("og:description", description);
    setMetaTag("og:type", "website");
    setMetaTag("og:site_name", "Halogate");

    return () => {
      document.title = "Halogate";
    };
  }, []);

  const scanMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch("/api/public/scan", {
        method: "POST",
        body: formData,
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Scan failed");
      }
      return response.json() as Promise<ScanResult>;
    },
    onSuccess: (data) => {
      setScanResult(data);
      toast({
        title: "Scan Complete",
        description: `Found${data.summary.totalPiiFound}PII records`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Scan Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleScan = () => {
    const formData = new FormData();

    if (file) {
      formData.append("file", file);
    } else if (textContent.trim()) {
      formData.append("text", textContent);
    } else {
      toast({
        title: "No data provided",
        description: "Please upload a file or paste text to scan",
        variant: "destructive",
      });
      return;
    }

    if (email.trim()) {
      formData.append("email", email);
    }

    scanMutation.mutate(formData);
  };

  const handleClearAll = () => {
    setFile(null);
    setTextContent("");
    setEmail("");
    setScanResult(null);
    toast({
      title: "Scanner Cleared",
      description: "All inputs and results have been cleared.",
    });
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case "critical":
        return "text-destructive";
      case "high":
        return "text-orange-500";
      case "medium":
        return "text-yellow-500";
      default:
        return "text-green-500";
    }
  };

  const getRiskBadgeVariant = (level: string) => {
    switch (level) {
      case "critical":
        return "destructive";
      case "high":
        return "destructive";
      case "medium":
        return "secondary";
      default:
        return "outline";
    }
  };

  const breadcrumbs = [{ label: "Tools" }, { label: "Free Data Scanner" }];

  return (
    <PublicLayout breadcrumbs={breadcrumbs}>
      {" "}
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        {" "}
        <div className="mb-8">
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
        </div>{" "}
        <div className="text-center mb-12">
          {" "}
          <div className="mb-6 mx-auto">
            {" "}
            <img
              src={halogateLogoUrl}
              alt="Halogate"
              className="w-16 h-16 mx-auto rounded-lg object-cover"
              data-testid="img-logo-header"
            />{" "}
          </div>{" "}
          <h1 className="text-4xl font-bold mb-4" data-testid="text-page-title">
            {" "}
            Data Risk Scanner
          </h1>{" "}
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Instantly detect PII and sensitive data in
          </p>{" "}
        </div>{" "}
        <div className="grid lg:grid-cols-2 gap-8">
          {" "}
          <div className="space-y-6">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2">
                  {" "}
                  <Upload className="w-5 h-5 text-primary" /> Upload or Paste Data
                </CardTitle>{" "}
                <CardDescription>
                  Supports CSV, JSON, and text files up to 10MB
                </CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                    dragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25"
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  data-testid="dropzone-file-upload"
                >
                  {" "}
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept=".csv,.json,.txt"
                    className="hidden"
                    id="file-upload"
                    data-testid="input-file-upload"
                  />{" "}
                  <label htmlFor="file-upload" className="cursor-pointer">
                    {" "}
                    <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />{" "}
                    {file ? (
                      <p className="text-sm font-medium">{file.name}</p>
                    ) : (
                      <>
                        {" "}
                        <p className="text-sm font-medium">
                          {" "}
                          Drag & drop a file or click to browse
                        </p>{" "}
                        <p className="text-xs text-muted-foreground mt-1">
                          {" "}
                          CSV, JSON, or TXT files
                        </p>{" "}
                      </>
                    )}
                  </label>{" "}
                </div>{" "}
                <div className="relative">
                  {" "}
                  <div className="absolute inset-0 flex items-center">
                    {" "}
                    <span className="w-full border-t" />{" "}
                  </div>{" "}
                  <div className="relative flex justify-center text-xs uppercase">
                    {" "}
                    <span className="bg-background px-2 text-muted-foreground">
                      Or paste text
                    </span>{" "}
                  </div>{" "}
                </div>{" "}
                <Textarea
                  placeholder="Paste your data here (e.g., CSV rows,"
                  value={textContent}
                  onChange={(e) => setTextContent(e.target.value)}
                  className="min-h-[150px] font-mono text-sm"
                  data-testid="textarea-sample-data"
                />{" "}
                <div>
                  {" "}
                  <label className="text-sm font-medium">Email (optional)</label>{" "}
                  <p className="text-xs text-muted-foreground mb-2">
                    {" "}
                    Get your detailed report emailed to you
                  </p>{" "}
                  <Input
                    type="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    data-testid="input-contact-email"
                  />{" "}
                </div>{" "}
                <DataCollectionDisclaimer variant="minimal" className="mt-2" />{" "}
                <div className="flex gap-2">
                  {" "}
                  <Button
                    onClick={handleScan}
                    className="flex-1"
                    size="lg"
                    disabled={scanMutation.isPending || (!file && !textContent.trim())}
                    data-testid="button-run-scan"
                  >
                    {" "}
                    {scanMutation.isPending ? (
                      <>
                        {" "}
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Scanning...
                      </>
                    ) : (
                      <>
                        {" "}
                        <Search className="w-4 h-4 mr-2" /> Scan for PII
                      </>
                    )}
                  </Button>{" "}
                  <Button
                    onClick={handleClearAll}
                    variant="outline"
                    size="lg"
                    disabled={
                      scanMutation.isPending || (!file && !textContent.trim() && !scanResult)
                    }
                    data-testid="button-clear-all"
                  >
                    {" "}
                    <RotateCcw className="w-4 h-4 mr-2" /> Clear
                  </Button>{" "}
                </div>{" "}
                <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
                  {" "}
                  <span className="flex items-center gap-1">
                    {" "}
                    <Lock className="w-3 h-3" /> Data never stored
                  </span>{" "}
                  <span className="flex items-center gap-1">
                    {" "}
                    <Zap className="w-3 h-3" /> Instant results
                  </span>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card className="bg-muted/50">
              {" "}
              <CardContent className="pt-6">
                {" "}
                <h3 className="font-semibold mb-3">What we detect:</h3>{" "}
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Mail className="w-4 h-4 text-muted-foreground" /> Email Addresses
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <CreditCard className="w-4 h-4 text-muted-foreground" /> Credit Card Numbers
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <User className="w-4 h-4 text-muted-foreground" /> Social Security Numbers
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Phone className="w-4 h-4 text-muted-foreground" /> Phone Numbers
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <MapPin className="w-4 h-4 text-muted-foreground" /> Physical Addresses
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Calendar className="w-4 h-4 text-muted-foreground" /> Dates of Birth
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Globe className="w-4 h-4 text-muted-foreground" /> IP Addresses
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <User className="w-4 h-4 text-muted-foreground" /> Personal Names
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <div className="space-y-6">
            {" "}
            {scanResult ? (
              <>
                {" "}
                <Card className={scanResult.summary.toxicDataFound ? "border-destructive" : ""}>
                  {" "}
                  <CardHeader>
                    {" "}
                    <div className="flex items-center justify-between">
                      {" "}
                      <CardTitle className="flex items-center gap-2">
                        {" "}
                        {scanResult.summary.toxicDataFound ? (
                          <AlertTriangle className="w-5 h-5 text-destructive" />
                        ) : scanResult.summary.totalPiiFound > 0 ? (
                          <AlertCircle className="w-5 h-5 text-yellow-500" />
                        ) : (
                          <CheckCircle2 className="w-5 h-5 text-green-500" />
                        )}
                        Scan Results
                      </CardTitle>{" "}
                      <Badge variant={getRiskBadgeVariant(scanResult.summary.riskLevel) as any}>
                        {" "}
                        {scanResult.summary.riskLevel.toUpperCase()} RISK
                      </Badge>{" "}
                    </div>{" "}
                    <CardDescription> Scan ID: {scanResult.scanId}</CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-6">
                    {" "}
                    <div className="grid grid-cols-3 gap-4 text-center">
                      {" "}
                      <div>
                        {" "}
                        <p className="text-3xl font-bold">
                          {scanResult.summary.recordsScanned}
                        </p>{" "}
                        <p className="text-xs text-muted-foreground">Records Scanned</p>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <p
                          className={`text-3xl font-bold ${getRiskColor(scanResult.summary.riskLevel)}`}
                        >
                          {" "}
                          {scanResult.summary.totalPiiFound}
                        </p>{" "}
                        <p className="text-xs text-muted-foreground">PII Found</p>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <p
                          className={`text-3xl font-bold ${getRiskColor(scanResult.summary.riskLevel)}`}
                        >
                          {" "}
                          {scanResult.summary.riskScore}
                        </p>{" "}
                        <p className="text-xs text-muted-foreground">Risk Score</p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="text-sm font-medium mb-2">Risk Level</p>{" "}
                      <Progress value={scanResult.summary.riskScore} className="h-3" />{" "}
                    </div>{" "}
                    {scanResult.summary.totalPiiFound > 0 && (
                      <div>
                        {" "}
                        <p className="text-sm font-medium mb-3">PII Breakdown</p>{" "}
                        <div className="space-y-2">
                          {" "}
                          {scanResult.findings.ssn > 0 && (
                            <div className="flex items-center justify-between p-2 bg-destructive/10 rounded">
                              {" "}
                              <span className="flex items-center gap-2 text-sm">
                                {" "}
                                <User className="w-4 h-4 text-destructive" /> Social Security
                                Numbers
                              </span>{" "}
                              <Badge variant="destructive">{scanResult.findings.ssn}</Badge>{" "}
                            </div>
                          )}
                          {scanResult.findings.creditCards > 0 && (
                            <div className="flex items-center justify-between p-2 bg-destructive/10 rounded">
                              {" "}
                              <span className="flex items-center gap-2 text-sm">
                                {" "}
                                <CreditCard className="w-4 h-4 text-destructive" /> Credit Card
                                Numbers
                              </span>{" "}
                              <Badge variant="destructive">
                                {scanResult.findings.creditCards}
                              </Badge>{" "}
                            </div>
                          )}
                          {scanResult.findings.emails > 0 && (
                            <div className="flex items-center justify-between p-2 bg-muted rounded">
                              {" "}
                              <span className="flex items-center gap-2 text-sm">
                                {" "}
                                <Mail className="w-4 h-4" /> Email Addresses
                              </span>{" "}
                              <Badge variant="secondary">{scanResult.findings.emails}</Badge>{" "}
                            </div>
                          )}
                          {scanResult.findings.phoneNumbers > 0 && (
                            <div className="flex items-center justify-between p-2 bg-muted rounded">
                              {" "}
                              <span className="flex items-center gap-2 text-sm">
                                {" "}
                                <Phone className="w-4 h-4" /> Phone Numbers
                              </span>{" "}
                              <Badge variant="secondary">
                                {scanResult.findings.phoneNumbers}
                              </Badge>{" "}
                            </div>
                          )}
                          {scanResult.findings.addresses > 0 && (
                            <div className="flex items-center justify-between p-2 bg-muted rounded">
                              {" "}
                              <span className="flex items-center gap-2 text-sm">
                                {" "}
                                <MapPin className="w-4 h-4" /> Addresses
                              </span>{" "}
                              <Badge variant="secondary">
                                {scanResult.findings.addresses}
                              </Badge>{" "}
                            </div>
                          )}
                          {scanResult.findings.dob > 0 && (
                            <div className="flex items-center justify-between p-2 bg-muted rounded">
                              {" "}
                              <span className="flex items-center gap-2 text-sm">
                                {" "}
                                <Calendar className="w-4 h-4" /> Dates of Birth
                              </span>{" "}
                              <Badge variant="secondary">{scanResult.findings.dob}</Badge>{" "}
                            </div>
                          )}
                        </div>{" "}
                      </div>
                    )}
                  </CardContent>{" "}
                </Card>{" "}
                {scanResult.recommendations.length > 0 && (
                  <Card>
                    {" "}
                    <CardHeader>
                      {" "}
                      <CardTitle className="text-base">Recommendations</CardTitle>{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <ul className="space-y-2 text-sm">
                        {" "}
                        {scanResult.recommendations.slice(0, 4).map((rec, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            {" "}
                            <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />{" "}
                            <span>{rec}</span>{" "}
                          </li>
                        ))}
                      </ul>{" "}
                    </CardContent>{" "}
                  </Card>
                )}
                <Card className="bg-primary/5 border-primary/20">
                  {" "}
                  <CardContent className="pt-6">
                    {" "}
                    <p className="font-medium mb-4">{scanResult.cta.message}</p>{" "}
                    <div className="flex gap-3">
                      {" "}
                      <Button data-testid="button-request-demo-cta" asChild>
                        <Link href="/request-demo">
                          {" "}
                          Request Demo
                          <ArrowRight className="w-4 h-4 ml-2" />{" "}
                        </Link>
                      </Button>{" "}
                      <Button variant="outline" data-testid="button-view-pricing-cta" asChild>
                        <Link href="/pricing"> View Pricing</Link>
                      </Button>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </>
            ) : (
              <Card className="h-full flex items-center justify-center min-h-[400px]">
                {" "}
                <CardContent className="text-center">
                  {" "}
                  <Shield className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />{" "}
                  <h3 className="text-lg font-medium mb-2">Ready to Scan</h3>{" "}
                  <p className="text-sm text-muted-foreground max-w-sm">
                    Upload a file or paste data to
                  </p>{" "}
                </CardContent>{" "}
              </Card>
            )}
          </div>{" "}
        </div>{" "}
        <div className="mt-16 text-center">
          {" "}
          <h2 className="text-2xl font-bold mb-4">Want automated, continuous scanning?</h2>{" "}
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            Halogate provides enterprise-grade data discovery
          </p>{" "}
          <div className="flex justify-center gap-4">
            {" "}
            <Button variant="outline" size="lg" data-testid="button-learn-more" asChild>
              <Link href="/features"> Learn More</Link>
            </Button>{" "}
            <Button size="lg" data-testid="button-get-started-footer" asChild>
              <Link href="/request-demo">
                {" "}
                Get Started
                <ArrowRight className="w-4 h-4 ml-2" />{" "}
              </Link>
            </Button>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </PublicLayout>
  );
}
