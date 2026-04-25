import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import {
  ScanFace,
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Fingerprint,
  Eye,
  FileText,
  Scale,
  Trash2,
} from "lucide-react";
import { format } from "date-fns";
import type { BiometricConsent } from "@shared/schema";
import { z } from "zod";
import { useAuth } from "@/hooks/use-auth";

const formSchema = z.object({
  email: z.string().email("Valid email is required"),
  walletAddress: z.string().optional(),
  consentType: z.enum(["facial_geometry", "fingerprint", "iris_scan", "voice_recognition"]),
  vendorName: z.string().optional(),
  purpose: z.string().min(1, "Purpose is required"),
  retentionPeriod: z.string().min(1, "Retention period is required"),
  destructionMethod: z.string().optional(),
  consentGiven: z.boolean(),
});

type FormData = z.infer<typeof formSchema>;

const consentTypeLabels: Record<string, { label: string; icon: typeof ScanFace }> = {
  facial_geometry: { label: "Facial Geometry (Selfie/Video KYC)", icon: ScanFace },
  fingerprint: { label: "Fingerprint", icon: Fingerprint },
  iris_scan: { label: "Iris Scan", icon: Eye },
  voice_recognition: { label: "Voice Recognition", icon: ScanFace },
};

export default function BiometricPrivacy() {
  const [isConsentDialogOpen, setIsConsentDialogOpen] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const {
    data: consents,
    isLoading,
    isError,
  } = useQuery<BiometricConsent[]>({
    queryKey: ["/api/biometric-consents"],
  });

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: user?.email || "",
      walletAddress: "",
      consentType: "facial_geometry",
      vendorName: "SumSub/Onfido",
      purpose: "Identity Verification (KYC) and Fraud Prevention",
      retentionPeriod: "3 years from account closure",
      destructionMethod: "Secure deletion per NIST 800-88",
      consentGiven: false,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      return apiRequest("POST", "/api/biometric-consents", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/biometric-consents"] });
      setIsConsentDialogOpen(false);
      setAgreedToTerms(false);
      form.reset();
      toast({
        title: "Consent Recorded",
        description: "Your biometric consent saved per BIPA",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to record consent.",
        variant: "destructive",
      });
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/biometric-consents/withdraw", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/biometric-consents"] });
      toast({
        title: "Consent Withdrawn",
        description: "Your biometric consent has been withdrawn",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to withdraw consent.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    if (!agreedToTerms) {
      toast({
        title: "Agreement Required",
        description: "You must read and agree to the biometric",
        variant: "destructive",
      });
      return;
    }
    createMutation.mutate({ ...data, consentGiven: true });
  };

  const activeConsents = consents?.filter((c) => c.consentGiven && !c.withdrawnAt) || [];
  const withdrawnConsents = consents?.filter((c) => c.withdrawnAt) || [];

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold">Biometric Privacy Policy</h1>{" "}
          <p className="text-muted-foreground mt-1">Illinois BIPA (740 ILCS 14/) &</p>{" "}
        </div>{" "}
        <Dialog open={isConsentDialogOpen} onOpenChange={setIsConsentDialogOpen}>
          {" "}
          <DialogTrigger asChild>
            <Button data-testid="button-give-consent">
              {" "}
              <ScanFace className="h-4 w-4 mr-2" /> Provide Biometric Consent
            </Button>
          </DialogTrigger>{" "}
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            {" "}
            <DialogHeader>
              {" "}
              <DialogTitle className="flex items-center gap-2">
                {" "}
                <ScanFace className="h-5 w-5" /> Biometric Information Consent Form
              </DialogTitle>{" "}
              <DialogDescription>
                {" "}
                Required under Illinois Biometric Information Privacy Act (BIPA)
              </DialogDescription>{" "}
            </DialogHeader>{" "}
            <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-md mb-4">
              {" "}
              <div className="flex items-start gap-2">
                {" "}
                <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5" />{" "}
                <div className="text-sm">
                  {" "}
                  <p className="font-medium text-amber-800 dark:text-amber-200">
                    Important Notice
                  </p>{" "}
                  <p className="text-amber-700 dark:text-amber-300">
                    {" "}
                    By consent, you authorize us to collect and store your biometric data for
                    identity verification purposes. You may withdraw consent at any time.
                  </p>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
            <Form {...form}>
              {" "}
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {" "}
                <div className="grid grid-cols-2 gap-4">
                  {" "}
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Email Address</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input {...field} type="email" data-testid="input-biometric-email" />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="walletAddress"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Wallet Address (Optional)</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            {...field}
                            placeholder="0x..."
                            data-testid="input-biometric-wallet"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                </div>{" "}
                <FormField
                  control={form.control}
                  name="consentType"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Type of Biometric Data</FormLabel>{" "}
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        {" "}
                        <FormControl>
                          {" "}
                          <SelectTrigger data-testid="select-consent-type">
                            {" "}
                            <SelectValue placeholder="Select biometric type" />{" "}
                          </SelectTrigger>{" "}
                        </FormControl>{" "}
                        <SelectContent>
                          {" "}
                          <SelectItem value="facial_geometry">
                            Facial Geometry (Selfie/Video KYC)
                          </SelectItem>{" "}
                          <SelectItem value="fingerprint">Fingerprint</SelectItem>{" "}
                          <SelectItem value="iris_scan">Iris Scan</SelectItem>{" "}
                          <SelectItem value="voice_recognition">Voice Recognition</SelectItem>{" "}
                        </SelectContent>{" "}
                      </Select>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <div className="grid grid-cols-2 gap-4">
                  {" "}
                  <FormField
                    control={form.control}
                    name="vendorName"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Third-Party Vendor</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input {...field} data-testid="input-vendor-name" />{" "}
                        </FormControl>{" "}
                        <FormDescription>e.g., SumSub, Onfido</FormDescription> <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="retentionPeriod"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Retention Period</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input {...field} data-testid="input-retention-period" />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                </div>{" "}
                <FormField
                  control={form.control}
                  name="purpose"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Purpose of Collection</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input {...field} data-testid="input-purpose" />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <Separator />{" "}
                <div className="space-y-4">
                  {" "}
                  <p className="text-sm font-medium">Consent Acknowledgment</p>{" "}
                  <div className="bg-muted/50 p-4 rounded-md text-sm space-y-2 max-h-40 overflow-y-auto">
                    {" "}
                    <p>
                      By checking the box below, I acknowledge and consent to the following:
                    </p>{" "}
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                      {" "}
                      <li>
                        Collection of my biometric data for identity verification purposes
                      </li>{" "}
                      <li>Storage of this data by authorized third-party KYC vendors</li>{" "}
                      <li>Retention for the specified period or until I withdraw consent</li>{" "}
                      <li>
                        Right to withdraw consent at any time with data destruction within 30 days
                      </li>{" "}
                      <li>No sale or commercial use of my biometric data</li>{" "}
                      <li>Security measures meeting industry standards (SOC 2 Type II)</li>{" "}
                    </ul>{" "}
                  </div>{" "}
                  <div className="flex items-center space-x-2">
                    {" "}
                    <Switch
                      id="terms"
                      checked={agreedToTerms}
                      onCheckedChange={setAgreedToTerms}
                      data-testid="switch-agree-terms"
                    />{" "}
                    <label htmlFor="terms" className="text-sm font-medium">
                      {" "}
                      I have read and agree to the biometric data collection terms
                    </label>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex justify-end gap-2 pt-4">
                  {" "}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsConsentDialogOpen(false)}
                  >
                    {" "}
                    Cancel
                  </Button>{" "}
                  <Button
                    type="submit"
                    disabled={createMutation.isPending || !agreedToTerms}
                    data-testid="button-submit-consent"
                  >
                    {" "}
                    {createMutation.isPending ? "Recording..." : "Submit Consent"}
                  </Button>{" "}
                </div>{" "}
              </form>{" "}
            </Form>{" "}
          </DialogContent>{" "}
        </Dialog>{" "}
      </div>{" "}
      <div className="grid gap-6 md:grid-cols-3">
        {" "}
        <Card>
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-md bg-green-100 dark:bg-green-900/30">
                {" "}
                <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-active-consents">
                  {activeConsents.length}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Active Consents</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-md bg-red-100 dark:bg-red-900/30">
                {" "}
                <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-withdrawn-consents">
                  {withdrawnConsents.length}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Withdrawn</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-md bg-blue-100 dark:bg-blue-900/30">
                {" "}
                <Shield className="h-5 w-5 text-blue-600 dark:text-blue-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold">BIPA</p>{" "}
                <p className="text-sm text-muted-foreground">Compliance Standard</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <FileText className="h-5 w-5" /> Biometric Information Privacy Policy
          </CardTitle>{" "}
          <CardDescription>Standard: Illinois BIPA (740 ILCS 14/) &</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Accordion type="single" collapsible className="w-full">
            {" "}
            <AccordionItem value="scope">
              {" "}
              <AccordionTrigger>1. Scope and Definitions</AccordionTrigger>{" "}
              <AccordionContent className="text-sm text-muted-foreground space-y-2">
                {" "}
                <p>
                  {" "}
                  This policy defines how we collect, retain, and destroy "Biometric Data" in
                  connection with our Identity Verification (KYC) processes.
                </p>{" "}
                <p>
                  {" "}
                  <strong>"Biometric Data"</strong> means personal information resulting from
                  specific technical processing relating to the physical, physiological, or
                  behavioral characteristics of a natural person, including facial geometry (Face
                  Scans) derived from photographs (Selfies) or video submissions.
                </p>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
            <AccordionItem value="purpose">
              {" "}
              <AccordionTrigger>2. Purpose of Collection</AccordionTrigger>{" "}
              <AccordionContent className="text-sm text-muted-foreground space-y-2">
                {" "}
                <p>
                  We do not collect Biometric Data for marketing. We collect it strictly for:
                </p>{" "}
                <ul className="list-disc list-inside space-y-1">
                  {" "}
                  <li>
                    <strong>Identity Verification:</strong> Comparing your live facial scan against
                    your government-issued ID
                  </li>{" "}
                  <li>
                    <strong>Fraud Prevention:</strong> Detecting "Liveness" and preventing multiple
                    account creation
                  </li>{" "}
                </ul>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
            <AccordionItem value="consent">
              {" "}
              <AccordionTrigger>3. Consent Requirements</AccordionTrigger>{" "}
              <AccordionContent className="text-sm text-muted-foreground space-y-2">
                {" "}
                <p>
                  {" "}
                  By proceeding with our KYC flow, you explicitly acknowledge consent to the
                  collection and storage of your biometric data for identity verification purposes
                  only.
                </p>{" "}
                <p>
                  {" "}
                  Retention period: 3 years from final interaction with your account, or upon
                  consent withdrawal.
                </p>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
            <AccordionItem value="rights">
              {" "}
              <AccordionTrigger>4. Your Rights</AccordionTrigger>{" "}
              <AccordionContent className="text-sm text-muted-foreground space-y-2">
                {" "}
                <ul className="list-disc list-inside space-y-1">
                  {" "}
                  <li>
                    <strong>Right to Withdraw:</strong> Withdraw consent at any time via the button
                    above
                  </li>{" "}
                  <li>
                    <strong>Right to Destruction:</strong> Request immediate destruction of
                    biometric data
                  </li>{" "}
                  <li>
                    <strong>Right to Access:</strong> Request a copy of biometric data we hold about
                    you
                  </li>{" "}
                  <li>
                    <strong>Right to Information:</strong> Know what vendors process your biometric
                    data
                  </li>{" "}
                </ul>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
            <AccordionItem value="destruction">
              {" "}
              <AccordionTrigger>5. Data Destruction</AccordionTrigger>{" "}
              <AccordionContent className="text-sm text-muted-foreground space-y-2">
                {" "}
                <p>
                  {" "}
                  Upon consent withdrawal or account closure, we destroy all biometric data within
                  30 days using secure deletion methods per NIST 800-88 guidelines.
                </p>{" "}
                <p>
                  {" "}
                  Our KYC vendors are contractually obligated to follow the same destruction
                  protocols.
                </p>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
          </Accordion>{" "}
        </CardContent>{" "}
      </Card>{" "}
      {isLoading ? (
        <Card>
          {" "}
          <CardContent className="p-6">
            {" "}
            <Skeleton className="h-6 w-1/3 mb-4" /> <Skeleton className="h-4 w-2/3" />{" "}
          </CardContent>{" "}
        </Card>
      ) : (
        <div className="space-y-4">
          {" "}
          {activeConsents.length > 0 && (
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <CheckCircle className="h-5 w-5 text-green-500" /> Active Consent Records
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                {activeConsents.map((consent) => (
                  <div
                    key={consent.id}
                    className="flex items-center justify-between p-4 border rounded-md"
                  >
                    {" "}
                    <div className="flex items-center gap-4">
                      {" "}
                      <div className="p-2 bg-muted rounded-md">
                        {" "}
                        <ScanFace className="h-5 w-5" />{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <p className="font-medium">{consent.email}</p>{" "}
                        <p className="text-sm text-muted-foreground">
                          {" "}
                          {consentTypeLabels[consent.consentType]?.label || consent.consentType}
                        </p>{" "}
                        <p className="text-xs text-muted-foreground">
                          {" "}
                          Consent given:{" "}
                          {consent.consentTimestamp
                            ? format(new Date(consent.consentTimestamp), "PPp")
                            : "N/A"}
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => withdrawMutation.mutate()}
                      disabled={withdrawMutation.isPending}
                      data-testid={`button-withdraw-consent-${consent.id}`}
                    >
                      {" "}
                      <Trash2 className="h-4 w-4 mr-1" /> Withdraw
                    </Button>{" "}
                  </div>
                ))}
              </CardContent>{" "}
            </Card>
          )}
          {activeConsents.length === 0 && withdrawnConsents.length === 0 && (
            <Card>
              {" "}
              <CardContent className="p-12 text-center">
                {" "}
                <ScanFace className="h-12 w-12 mx-auto text-muted-foreground mb-4" />{" "}
                <h3 className="text-lg font-medium">No Biometric Consents</h3>{" "}
                <p className="text-muted-foreground mt-1">
                  Consent records for KYC biometric verification
                </p>{" "}
              </CardContent>{" "}
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
