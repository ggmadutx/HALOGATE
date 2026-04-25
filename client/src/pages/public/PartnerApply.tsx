import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { DataCollectionDisclaimer } from "@/components/ui/data-collection-disclaimer";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  ArrowRight,
  Handshake,
  Building2,
  Users,
  Globe,
  CheckCircle2,
  Award,
  DollarSign,
  Briefcase,
  Shield,
  FileText,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
const halogateLogoUrl = "/images/halogate-logo.jpg";

interface FormData {
  companyName: string;
  website: string;
  country: string;
  employeeCount: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  contactTitle: string;
  partnerType: string;
  existingCustomers: string;
  annualRevenue: string;
  primaryVerticals: string[];
  whyPartner: string;
  experience: string;
  referralSource: string;
  agreeTerms: boolean;
  agreeMarketing: boolean;
}

const initialFormData: FormData = {
  companyName: "",
  website: "",
  country: "",
  employeeCount: "",
  contactName: "",
  contactEmail: "",
  contactPhone: "",
  contactTitle: "",
  partnerType: "",
  existingCustomers: "",
  annualRevenue: "",
  primaryVerticals: [],
  whyPartner: "",
  experience: "",
  referralSource: "",
  agreeTerms: false,
  agreeMarketing: false,
};

const steps = [
  { id: 1, title: "Company Info", icon: Building2 },
  { id: 2, title: "Contact Details", icon: Users },
  { id: 3, title: "Partnership Details", icon: Handshake },
  { id: 4, title: "Review & Submit", icon: CheckCircle2 },
];

const countries = [
  "United States",
  "United Kingdom",
  "Canada",
  "Germany",
  "France",
  "Australia",
  "Singapore",
  "Japan",
  "UAE",
  "Switzerland",
  "Netherlands",
  "Other",
];

const employeeCounts = ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"];

const partnerTypes = [
  {
    value: "reseller",
    label: "Reseller Partner",
    description: "Sell Halogate directly to clients",
  },
  { value: "referral", label: "Referral Partner", description: "Refer leads for commission" },
  { value: "technology", label: "Technology Partner", description: "Integrate with your product" },
  {
    value: "consulting",
    label: "Consulting Partner",
    description: "Implement for enterprise clients",
  },
];

const verticals = [
  "Financial Services",
  "Healthcare",
  "Technology",
  "Retail/E-commerce",
  "Manufacturing",
  "Legal Services",
  "Government",
  "Blockchain/Digital Assets",
  "Other",
];

export default function PartnerApply() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const updateFormData = (field: keyof FormData, value: string | boolean | string[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleVertical = (vertical: string) => {
    setFormData((prev) => ({
      ...prev,
      primaryVerticals: prev.primaryVerticals.includes(vertical)
        ? prev.primaryVerticals.filter((v) => v !== vertical)
        : [...prev.primaryVerticals, vertical],
    }));
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return (
          formData.companyName && formData.website && formData.country && formData.employeeCount
        );
      case 2:
        return formData.contactName && formData.contactEmail && formData.contactTitle;
      case 3:
        return formData.partnerType && formData.whyPartner;
      case 4:
        return formData.agreeTerms;
      default:
        return false;
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/partner-applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          companyName: formData.companyName,
          website: formData.website,
          country: formData.country,
          employeeCount: formData.employeeCount,
          contactName: formData.contactName,
          contactEmail: formData.contactEmail,
          contactPhone: formData.contactPhone || null,
          contactTitle: formData.contactTitle,
          partnerType: formData.partnerType,
          existingCustomers: formData.existingCustomers || null,
          annualRevenue: formData.annualRevenue || null,
          primaryVerticals: formData.primaryVerticals,
          whyPartner: formData.whyPartner,
          experience: formData.experience || null,
          referralSource: formData.referralSource || null,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to submit application");
      }

      setIsSubmitted(true);
    } catch (error) {
      console.error("Error submitting partner application:", error);
      toast({
        title: "Submission Failed",
        description: "Failed to submit application. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        {" "}
        <Card className="max-w-lg w-full">
          {" "}
          <CardContent className="pt-8 pb-8 text-center">
            {" "}
            <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-6">
              {" "}
              <CheckCircle2 className="w-8 h-8 text-green-500" />{" "}
            </div>{" "}
            <h1 className="text-2xl font-bold mb-2">Application Submitted!</h1>{" "}
            <p className="text-muted-foreground mb-6">Thank you for your interest in becoming a</p>{" "}
            <div className="space-y-3">
              {" "}
              <Button asChild className="w-full" data-testid="button-back-home">
                <Link href="/">Return to Homepage</Link>
              </Button>{" "}
              <Button
                variant="outline"
                asChild
                className="w-full"
                data-testid="button-partner-portal"
              >
                <Link href="/partners/portal">Visit Partner Portal</Link>
              </Button>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" data-testid="partner-apply-page">
      {" "}
      {!isAuthenticated && (
        <header
          className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-xl"
          data-testid="marketing-header"
        >
          {" "}
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <Link href="/">
                {" "}
                <div
                  className="flex items-center gap-3 hover-elevate rounded-lg p-1 -m-1"
                  data-testid="link-logo"
                >
                  {" "}
                  <div className="relative">
                    {" "}
                    <div className="absolute -inset-1 bg-primary/30 rounded-lg blur opacity-30" />{" "}
                    <img
                      src={halogateLogoUrl}
                      alt="Halogate"
                      className="relative h-10 w-10 rounded-lg object-cover"
                    />{" "}
                  </div>{" "}
                  <span className="font-bold text-lg tracking-tight">Halogate</span>{" "}
                </div>{" "}
              </Link>{" "}
            </div>{" "}
            <div className="flex items-center gap-3">
              {" "}
              <ThemeToggle />{" "}
              <Button variant="outline" asChild data-testid="button-partner-login">
                <Link href="/partners/portal">Partner Login</Link>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </header>
      )}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {" "}
        <div className="mb-8">
          {" "}
          <Button variant="ghost" size="sm" asChild className="mb-4" data-testid="button-back">
            <Link href="/">
              {" "}
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
            </Link>
          </Button>{" "}
          <div className="text-center mb-8">
            {" "}
            <Badge variant="outline" className="mb-4 gap-1.5 bg-gold/10 border-gold/30 text-gold">
              {" "}
              <Handshake className="w-3 h-3" /> Partner Application
            </Badge>{" "}
            <h1 className="text-2xl font-bold mb-2">Become a Halogate Partner</h1>{" "}
            <p className="text-muted-foreground">Join our partner network and help</p>{" "}
          </div>{" "}
        </div>{" "}
        <div className="mb-8">
          {" "}
          <div className="flex items-center justify-between mb-4">
            {" "}
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === step.id;
              const isComplete = currentStep > step.id;
              return (
                <div key={step.id} className="flex items-center">
                  {" "}
                  <div className="flex flex-col items-center">
                    {" "}
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                        isComplete
                          ? "bg-primary border-primary text-primary-foreground"
                          : isActive
                            ? "border-primary text-primary"
                            : "border-muted text-muted-foreground"
                      }`}
                    >
                      {" "}
                      {isComplete ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <Icon className="w-5 h-5" />
                      )}
                    </div>{" "}
                    <span
                      className={`text-xs mt-2 ${isActive || isComplete ? "text-foreground" : "text-muted-foreground"}`}
                    >
                      {" "}
                      {step.title}
                    </span>{" "}
                  </div>{" "}
                  {index < steps.length - 1 && (
                    <div
                      className={`w-16 md:w-24 h-0.5 mx-2 ${isComplete ? "bg-primary" : "bg-muted"}`}
                    />
                  )}
                </div>
              );
            })}
          </div>{" "}
          <Progress value={(currentStep / steps.length) * 100} className="h-1" />{" "}
        </div>{" "}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              {currentStep === 1 && (
                <>
                  <Building2 className="w-5 h-5" /> Company Information
                </>
              )}
              {currentStep === 2 && (
                <>
                  <Users className="w-5 h-5" /> Contact Details
                </>
              )}
              {currentStep === 3 && (
                <>
                  <Handshake className="w-5 h-5" /> Partnership Details
                </>
              )}
              {currentStep === 4 && (
                <>
                  <FileText className="w-5 h-5" /> Review & Submit
                </>
              )}
            </CardTitle>{" "}
            <CardDescription>
              {" "}
              {currentStep === 1 && "Tell us about your organization"}
              {currentStep === 2 && "Who should we contact about your application?"}
              {currentStep === 3 && "How would you like to partner with Halogate?"}
              {currentStep === 4 && "Review your application before submitting"}
            </CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-6">
            {" "}
            {currentStep === 1 && (
              <>
                {" "}
                <div className="grid gap-4 md:grid-cols-2">
                  {" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="companyName">Company Name *</Label>{" "}
                    <Input
                      id="companyName"
                      value={formData.companyName}
                      onChange={(e) => updateFormData("companyName", e.target.value)}
                      placeholder="Acme Corporation"
                      data-testid="input-company-name"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="website">Company Website *</Label>{" "}
                    <Input
                      id="website"
                      value={formData.website}
                      onChange={(e) => updateFormData("website", e.target.value)}
                      placeholder="https://example.com"
                      data-testid="input-website"
                    />{" "}
                  </div>{" "}
                </div>{" "}
                <div className="grid gap-4 md:grid-cols-2">
                  {" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="country">Country *</Label>{" "}
                    <Select
                      value={formData.country}
                      onValueChange={(v) => updateFormData("country", v)}
                    >
                      {" "}
                      <SelectTrigger data-testid="select-country">
                        {" "}
                        <SelectValue placeholder="Select country" />{" "}
                      </SelectTrigger>{" "}
                      <SelectContent>
                        {" "}
                        {countries.map((country) => (
                          <SelectItem key={country} value={country}>
                            {country}
                          </SelectItem>
                        ))}
                      </SelectContent>{" "}
                    </Select>{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="employeeCount">Number of Employees *</Label>{" "}
                    <Select
                      value={formData.employeeCount}
                      onValueChange={(v) => updateFormData("employeeCount", v)}
                    >
                      {" "}
                      <SelectTrigger data-testid="select-employees">
                        {" "}
                        <SelectValue placeholder="Select range" />{" "}
                      </SelectTrigger>{" "}
                      <SelectContent>
                        {" "}
                        {employeeCounts.map((count) => (
                          <SelectItem key={count} value={count}>
                            {count}
                          </SelectItem>
                        ))}
                      </SelectContent>{" "}
                    </Select>{" "}
                  </div>{" "}
                </div>{" "}
              </>
            )}
            {currentStep === 2 && (
              <>
                {" "}
                <div className="grid gap-4 md:grid-cols-2">
                  {" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="contactName">Full Name *</Label>{" "}
                    <Input
                      id="contactName"
                      value={formData.contactName}
                      onChange={(e) => updateFormData("contactName", e.target.value)}
                      placeholder="John Smith"
                      data-testid="input-contact-name"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="contactTitle">Job Title *</Label>{" "}
                    <Input
                      id="contactTitle"
                      value={formData.contactTitle}
                      onChange={(e) => updateFormData("contactTitle", e.target.value)}
                      placeholder="VP of Sales"
                      data-testid="input-contact-title"
                    />{" "}
                  </div>{" "}
                </div>{" "}
                <div className="grid gap-4 md:grid-cols-2">
                  {" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="contactEmail">Email Address *</Label>{" "}
                    <Input
                      id="contactEmail"
                      type="email"
                      value={formData.contactEmail}
                      onChange={(e) => updateFormData("contactEmail", e.target.value)}
                      placeholder="john@example.com"
                      data-testid="input-contact-email"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="contactPhone">Phone Number</Label>{" "}
                    <Input
                      id="contactPhone"
                      value={formData.contactPhone}
                      onChange={(e) => updateFormData("contactPhone", e.target.value)}
                      placeholder="+1 (555) 123-4567"
                      data-testid="input-contact-phone"
                    />{" "}
                  </div>{" "}
                </div>{" "}
              </>
            )}
            {currentStep === 3 && (
              <>
                {" "}
                <div className="space-y-2">
                  {" "}
                  <Label>Partner Type *</Label>{" "}
                  <div className="grid gap-3 md:grid-cols-2">
                    {" "}
                    {partnerTypes.map((type) => (
                      <div
                        key={type.value}
                        className={`p-4 rounded-lg border cursor-pointer transition-all hover-elevate ${
                          formData.partnerType === type.value
                            ? "border-primary bg-primary/5"
                            : "border-border"
                        }`}
                        onClick={() => updateFormData("partnerType", type.value)}
                        data-testid={`option-partner-type-${type.value}`}
                      >
                        {" "}
                        <div className="font-medium text-sm">{type.label}</div>{" "}
                        <div className="text-xs text-muted-foreground">{type.description}</div>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label>Primary Industry Verticals</Label>{" "}
                  <div className="flex flex-wrap gap-2">
                    {" "}
                    {verticals.map((vertical) => (
                      <Badge
                        key={vertical}
                        variant={
                          formData.primaryVerticals.includes(vertical) ? "default" : "outline"
                        }
                        className="cursor-pointer"
                        onClick={() => toggleVertical(vertical)}
                        data-testid={`badge-vertical-${vertical.toLowerCase().replace(/\//g, "-")}`}
                      >
                        {" "}
                        {vertical}
                      </Badge>
                    ))}
                  </div>{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="whyPartner">
                    Why do you want to partner with Halogate? *
                  </Label>{" "}
                  <Textarea
                    id="whyPartner"
                    value={formData.whyPartner}
                    onChange={(e) => updateFormData("whyPartner", e.target.value)}
                    placeholder="Tell us about your interest in our partner program..."
                    rows={4}
                    data-testid="textarea-why-partner"
                  />{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="experience">Relevant Experience</Label>{" "}
                  <Textarea
                    id="experience"
                    value={formData.experience}
                    onChange={(e) => updateFormData("experience", e.target.value)}
                    placeholder="Describe your experience with privacy compliance, GRC,"
                    rows={3}
                    data-testid="textarea-experience"
                  />{" "}
                </div>{" "}
              </>
            )}
            {currentStep === 4 && (
              <>
                {" "}
                <div className="grid gap-4 md:grid-cols-2">
                  {" "}
                  <div className="space-y-4">
                    {" "}
                    <div>
                      {" "}
                      <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                        {" "}
                        <Building2 className="w-4 h-4" /> Company
                      </h4>{" "}
                      <div className="space-y-1 text-sm text-muted-foreground">
                        {" "}
                        <p>{formData.companyName}</p> <p>{formData.website}</p>{" "}
                        <p>
                          {formData.country} | {formData.employeeCount} employees
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                        {" "}
                        <Users className="w-4 h-4" /> Contact
                      </h4>{" "}
                      <div className="space-y-1 text-sm text-muted-foreground">
                        {" "}
                        <p>
                          {formData.contactName}, {formData.contactTitle}
                        </p>{" "}
                        <p>{formData.contactEmail}</p>{" "}
                        {formData.contactPhone && <p>{formData.contactPhone}</p>}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="space-y-4">
                    {" "}
                    <div>
                      {" "}
                      <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                        {" "}
                        <Handshake className="w-4 h-4" /> Partnership
                      </h4>{" "}
                      <div className="space-y-1 text-sm text-muted-foreground">
                        {" "}
                        <p>
                          {partnerTypes.find((t) => t.value === formData.partnerType)?.label}
                        </p>{" "}
                        {formData.primaryVerticals.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {" "}
                            {formData.primaryVerticals.map((v) => (
                              <Badge key={v} variant="secondary" className="text-xs">
                                {v}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="border-t pt-4 space-y-4">
                  {" "}
                  <div className="flex items-start gap-3">
                    {" "}
                    <Checkbox
                      id="agreeTerms"
                      checked={formData.agreeTerms}
                      onCheckedChange={(checked) => updateFormData("agreeTerms", !!checked)}
                      data-testid="checkbox-terms"
                    />{" "}
                    <Label htmlFor="agreeTerms" className="text-sm font-normal leading-relaxed">
                      {" "}
                      I agree to the Halogate Partner Program Terms and Conditions and Privacy
                      Policy *
                    </Label>{" "}
                  </div>{" "}
                  <div className="flex items-start gap-3">
                    {" "}
                    <Checkbox
                      id="agreeMarketing"
                      checked={formData.agreeMarketing}
                      onCheckedChange={(checked) => updateFormData("agreeMarketing", !!checked)}
                      data-testid="checkbox-marketing"
                    />{" "}
                    <Label htmlFor="agreeMarketing" className="text-sm font-normal leading-relaxed">
                      {" "}
                      I would like to receive partner program updates and marketing communications
                    </Label>{" "}
                  </div>{" "}
                </div>{" "}
              </>
            )}
            <div className="flex items-center justify-between pt-4 border-t">
              {" "}
              <Button
                variant="outline"
                onClick={() => setCurrentStep((prev) => prev - 1)}
                disabled={currentStep === 1}
                data-testid="button-previous"
              >
                {" "}
                <ArrowLeft className="w-4 h-4 mr-2" /> Previous
              </Button>{" "}
              {currentStep < 4 ? (
                <Button
                  onClick={() => setCurrentStep((prev) => prev + 1)}
                  disabled={!canProceed()}
                  data-testid="button-next"
                >
                  {" "}
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />{" "}
                </Button>
              ) : (
                <div className="flex flex-col items-end gap-2">
                  {" "}
                  <DataCollectionDisclaimer className="mt-3" />{" "}
                  <Button
                    onClick={handleSubmit}
                    disabled={!canProceed() || isSubmitting}
                    data-testid="button-submit"
                  >
                    {" "}
                    {isSubmitting ? "Submitting..." : "Submit Application"}
                  </Button>{" "}
                </div>
              )}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {" "}
          <Card className="bg-card/50">
            {" "}
            <CardContent className="pt-6">
              {" "}
              <DollarSign className="w-8 h-8 text-gold mb-3" />{" "}
              <h4 className="font-medium mb-1">Generous Commissions</h4>{" "}
              <p className="text-sm text-muted-foreground">
                Up to 30% recurring revenue on referred clients
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className="bg-card/50">
            {" "}
            <CardContent className="pt-6">
              {" "}
              <Award className="w-8 h-8 text-gold mb-3" />{" "}
              <h4 className="font-medium mb-1">Certification Program</h4>{" "}
              <p className="text-sm text-muted-foreground">training and sales enablement</p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className="bg-card/50">
            {" "}
            <CardContent className="pt-6">
              {" "}
              <Shield className="w-8 h-8 text-gold mb-3" />{" "}
              <h4 className="font-medium mb-1">Deal Protection</h4>{" "}
              <p className="text-sm text-muted-foreground">
                90-day protection on registered opportunities
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
      </main>{" "}
      <footer className="border-t py-6 px-4 mt-12" data-testid="footer">
        {" "}
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          {" "}
          <span>&copy; {new Date().getFullYear()} Halogate. All rights reserved.</span>{" "}
          <div className="flex items-center gap-6">
            {" "}
            <Link
              href="/privacy-policy"
              className="hover:text-foreground transition-colors"
              data-testid="link-privacy"
            >
              Privacy
            </Link>{" "}
            <Link
              href="/terms"
              className="hover:text-foreground transition-colors"
              data-testid="link-terms"
            >
              Terms
            </Link>{" "}
            <Link
              href="/partner-program"
              className="hover:text-foreground transition-colors"
              data-testid="link-partner-program"
            >
              Partner Program
            </Link>{" "}
          </div>{" "}
        </div>{" "}
      </footer>{" "}
    </div>
  );
}
