import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { DataCollectionDisclaimer } from "@/components/ui/data-collection-disclaimer";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import {
  Download,
  Trash2,
  FileOutput,
  Edit3,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  AlertTriangle,
  Link2,
  Check,
} from "lucide-react";
const halogateLogoUrl = "/images/halogate-logo.jpg";

type RequestType = "access" | "erasure" | "portability" | "rectification";

const requestTypes: {
  type: RequestType;
  icon: typeof Download;
  title: string;
  description: string;
}[] = [
  {
    type: "access",
    icon: Download,
    title: "Access My Data",
    description: "Request a copy of all personal data we",
  },
  {
    type: "erasure",
    icon: Trash2,
    title: "Delete My Data",
    description: "Request deletion of your personal data from our",
  },
  {
    type: "portability",
    icon: FileOutput,
    title: "Data Portability",
    description: "Receive your data in a machine-readable format",
  },
  {
    type: "rectification",
    icon: Edit3,
    title: "Correct My Data",
    description: "Request corrections to inaccurate personal data",
  },
];

export default function DSARPortal() {
  const { isAuthenticated } = useAuth();
  const [step, setStep] = useState(1);
  const [selectedType, setSelectedType] = useState<RequestType | null>(null);
  const [formData, setFormData] = useState({
    requesterName: "",
    requesterEmail: "",
    walletAddress: "",
    blockchainDisclosure: false,
  });
  const [ticketNumber, setTicketNumber] = useState<string | null>(null);
  const { toast } = useToast();

  const submitMutation = useMutation({
    mutationFn: async (
      data: typeof formData & { type: RequestType },
    ): Promise<{ ticketNumber: string }> => {
      const response = await apiRequest("POST", "/api/dsar/public", data);
      return response.json();
    },
    onSuccess: (data: { ticketNumber: string }) => {
      setTicketNumber(data.ticketNumber);
      setStep(4);
    },
    onError: () => {
      toast({
        title: "Submission Failed",
        description: "There was an error submitting your request",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!selectedType) return;
    submitMutation.mutate({ ...formData, type: selectedType });
  };

  const isStep2Valid = formData.requesterName && formData.requesterEmail;
  const isStep3Valid = formData.blockchainDisclosure;

  return (
    <div className="min-h-screen bg-background">
      {" "}
      {!isAuthenticated && (
        <header
          className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
          data-testid="marketing-header"
        >
          {" "}
          <div className="max-w-3xl mx-auto flex items-center justify-between gap-4 p-4">
            {" "}
            <a href="/" className="flex items-center gap-3" data-testid="link-home">
              {" "}
              <img
                src={halogateLogoUrl}
                alt="Halogate"
                className="h-10 w-10 rounded-md object-cover"
              />{" "}
              <span className="font-semibold">Halogate</span>{" "}
            </a>{" "}
            <ThemeToggle />{" "}
          </div>{" "}
        </header>
      )}
      <main className="max-w-3xl mx-auto px-4 py-12">
        {" "}
        <div className="mb-8">
          {" "}
          <h1 className="text-2xl font-semibold mb-2">Privacy Request Portal</h1>{" "}
          <p className="text-muted-foreground">
            Submit a data subject access request under GDPR,
          </p>{" "}
        </div>{" "}
        {/* Progress Steps */}
        <div className="mb-8">
          {" "}
          <div className="flex items-center gap-2">
            {" "}
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className="flex items-center gap-2 flex-1">
                {" "}
                <div
                  className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    s < step
                      ? "bg-primary text-primary-foreground"
                      : s === step
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {" "}
                  {s < step ? <CheckCircle className="h-4 w-4" /> : s}
                </div>{" "}
                {s < 4 && (
                  <div className={`h-1 flex-1 rounded ${s < step ? "bg-primary" : "bg-muted"}`} />
                )}
              </div>
            ))}
          </div>{" "}
          <div className="flex justify-between mt-2 text-xs text-muted-foreground">
            {" "}
            <span>Request Type</span> <span>Your Details</span> <span>Verification</span>{" "}
            <span>Confirmation</span>{" "}
          </div>{" "}
        </div>{" "}
        {/* Step 1: Select Request Type */}
        {step === 1 && (
          <div className="space-y-4">
            {" "}
            <h2 className="text-xl font-medium mb-4">What would you like to do?</h2>{" "}
            <div className="grid md:grid-cols-2 gap-4">
              {" "}
              {requestTypes.map((rt) => (
                <Card
                  key={rt.type}
                  className={`cursor-pointer transition-all hover-elevate ${
                    selectedType === rt.type ? "ring-2 ring-primary" : ""
                  }`}
                  onClick={() => setSelectedType(rt.type)}
                  data-testid={`card-request-type-${rt.type}`}
                >
                  {" "}
                  <CardHeader>
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center">
                        {" "}
                        <rt.icon className="h-5 w-5 text-primary" />{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <CardTitle className="text-base">{rt.title}</CardTitle>{" "}
                        <CardDescription className="text-sm">{rt.description}</CardDescription>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardHeader>{" "}
                </Card>
              ))}
            </div>{" "}
            <div className="flex justify-end pt-4">
              {" "}
              <Button
                onClick={() => setStep(2)}
                disabled={!selectedType}
                data-testid="button-next-step-1"
              >
                {" "}
                Continue
                <ArrowRight className="ml-2 h-4 w-4" />{" "}
              </Button>{" "}
            </div>{" "}
          </div>
        )}
        {/* Step 2: Personal Details */}
        {step === 2 && (
          <div className="space-y-6">
            {" "}
            <h2 className="text-xl font-medium">Your Details</h2>{" "}
            <div className="space-y-4">
              {" "}
              <div className="grid md:grid-cols-2 gap-4">
                {" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="name">Full Name *</Label>{" "}
                  <Input
                    id="name"
                    value={formData.requesterName}
                    onChange={(e) => setFormData({ ...formData, requesterName: e.target.value })}
                    placeholder="John Doe"
                    data-testid="input-name"
                  />{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="email">Email Address *</Label>{" "}
                  <Input
                    id="email"
                    type="email"
                    value={formData.requesterEmail}
                    onChange={(e) => setFormData({ ...formData, requesterEmail: e.target.value })}
                    placeholder="john@example.com"
                    data-testid="input-email"
                  />{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label htmlFor="wallet">Wallet Address (Optional)</Label>{" "}
                <Input
                  id="wallet"
                  value={formData.walletAddress}
                  onChange={(e) => setFormData({ ...formData, walletAddress: e.target.value })}
                  placeholder="0x..."
                  className="font-mono"
                  data-testid="input-wallet"
                />{" "}
                <p className="text-xs text-muted-foreground">
                  Provide your wallet address to help us
                </p>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label htmlFor="description">Additional Information</Label>{" "}
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Please provide any additional details about your"
                  rows={4}
                  data-testid="input-description"
                />{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex justify-between pt-4">
              {" "}
              <Button variant="outline" onClick={() => setStep(1)} data-testid="button-back-step-2">
                {" "}
                <ArrowLeft className="mr-2 h-4 w-4" /> Back
              </Button>{" "}
              <Button
                onClick={() => setStep(3)}
                disabled={!isStep2Valid}
                data-testid="button-next-step-2"
              >
                {" "}
                Continue
                <ArrowRight className="ml-2 h-4 w-4" />{" "}
              </Button>{" "}
            </div>{" "}
          </div>
        )}
        {/* Step 3: Blockchain Disclosure */}
        {step === 3 && (
          <div className="space-y-6">
            {" "}
            <h2 className="text-xl font-medium">Important Blockchain Disclosure</h2>{" "}
            <Card className="border-amber-500/50 bg-amber-50/50 dark:bg-amber-950/20">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                  {" "}
                  <AlertTriangle className="h-5 w-5" /> Understanding Blockchain Immutability
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4 text-sm">
                {" "}
                <p>
                  {" "}
                  Blockchain technology creates a permanent, immutable record of transactions. This
                  means certain data cannot be deleted from the blockchain itself.
                </p>{" "}
                <div className="bg-background rounded-md p-4 space-y-3">
                  {" "}
                  <div className="flex items-start gap-3">
                    {" "}
                    <Link2 className="h-5 w-5 text-blue-500 mt-0.5" />{" "}
                    <div>
                      {" "}
                      <p className="font-medium">What we CAN do:</p>{" "}
                      <ul className="list-disc list-inside text-muted-foreground mt-1 space-y-1">
                        {" "}
                        <li>Delete your off-chain profile data (name, email, KYC info)</li>{" "}
                        <li>Dissociate your identity from wallet addresses in our systems</li>{" "}
                        <li>
                          Remove encryption keys linking your identity to transactions
                          (crypto-shredding)
                        </li>{" "}
                      </ul>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-start gap-3">
                    {" "}
                    <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5" />{" "}
                    <div>
                      {" "}
                      <p className="font-medium">What we CANNOT do:</p>{" "}
                      <ul className="list-disc list-inside text-muted-foreground mt-1 space-y-1">
                        {" "}
                        <li>Delete transaction history from the blockchain</li>{" "}
                        <li>Remove wallet addresses from public ledgers</li>{" "}
                        <li>Alter or modify any on-chain data</li>{" "}
                      </ul>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <button
              type="button"
              onClick={() =>
                setFormData({ ...formData, blockchainDisclosure: !formData.blockchainDisclosure })
              }
              className="flex items-start gap-3 p-4 border rounded-md w-full text-left"
              data-testid="checkbox-disclosure"
            >
              {" "}
              <div
                className={`h-4 w-4 shrink-0 rounded-sm border mt-0.5 ${formData.blockchainDisclosure ? "bg-primary border-primary text-primary-foreground flex items-center justify-center" : "border-primary"}`}
              >
                {" "}
                {formData.blockchainDisclosure && <Check className="h-3 w-3" />}
              </div>{" "}
              <span className="text-sm leading-relaxed select-none">
                {" "}
                I understand that while my off-chain data can be deleted, blockchain transaction
                records are immutable and cannot be erased. I acknowledge that my request will be
                processed according to applicable privacy laws and the technical limitations of
                blockchain technology.
              </span>{" "}
            </button>{" "}
            <DataCollectionDisclaimer variant="dsar" className="mt-4" />{" "}
            <div className="flex justify-between pt-4">
              {" "}
              <Button variant="outline" onClick={() => setStep(2)} data-testid="button-back-step-3">
                {" "}
                <ArrowLeft className="mr-2 h-4 w-4" /> Back
              </Button>{" "}
              <Button
                onClick={handleSubmit}
                disabled={!isStep3Valid || submitMutation.isPending}
                data-testid="button-submit"
              >
                {" "}
                {submitMutation.isPending ? "Submitting..." : "Submit Request"}
              </Button>{" "}
            </div>{" "}
          </div>
        )}
        {/* Step 4: Confirmation */}
        {step === 4 && ticketNumber && (
          <div className="text-center space-y-6">
            {" "}
            <div className="h-16 w-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto">
              {" "}
              <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />{" "}
            </div>{" "}
            <div>
              {" "}
              <h2 className="text-2xl font-semibold mb-2">Request Submitted</h2>{" "}
              <p className="text-muted-foreground">
                Your privacy request has been received and is
              </p>{" "}
            </div>{" "}
            <Card className="text-left">
              {" "}
              <CardContent className="pt-6">
                {" "}
                <div className="space-y-4">
                  {" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Ticket Number</p>{" "}
                    <p className="text-xl font-mono font-semibold" data-testid="text-ticket-number">
                      {" "}
                      {ticketNumber}
                    </p>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Request Type</p>{" "}
                    <p className="capitalize"> {selectedType?.replace("_", " ")}</p>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Expected Response Time</p>{" "}
                    <p>Within 30 days as required by GDPR/CCPA</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <p className="text-sm text-muted-foreground">
              {" "}
              A confirmation email has been sent to {formData.requesterEmail}. Please save your
              ticket number for reference.
            </p>{" "}
            <Button asChild data-testid="button-return-home">
              <a href="/">Return to Home</a>
            </Button>{" "}
          </div>
        )}
      </main>{" "}
    </div>
  );
}
