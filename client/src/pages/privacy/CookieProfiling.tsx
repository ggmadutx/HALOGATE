import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Cookie,
  Shield,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  Fingerprint,
  Globe,
  Target,
  Settings,
  Eye,
} from "lucide-react";
import { format } from "date-fns";
import type { CookieConsent } from "@shared/schema";

export default function CookieProfiling() {
  const [preferences, setPreferences] = useState({
    essential: true,
    analytics: false,
    marketing: false,
    riskScoring: false,
    deviceFingerprinting: false,
    crossBorderTransfer: false,
  });
  const { toast } = useToast();

  const {
    data: consents,
    isLoading,
    isError,
  } = useQuery<CookieConsent[]>({
    queryKey: ["/api/cookie-consents"],
  });

  const saveMutation = useMutation({
    mutationFn: async (data: typeof preferences) => {
      return apiRequest("POST", "/api/cookie-consents", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cookie-consents"] });
      toast({
        title: "Preferences Saved",
        description: "Your cookie and profiling preferences updated",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to save preferences.",
        variant: "destructive",
      });
    },
  });

  const handleSavePreferences = () => {
    saveMutation.mutate(preferences);
  };

  const handleAcceptAll = () => {
    const allAccepted = {
      essential: true,
      analytics: true,
      marketing: true,
      riskScoring: true,
      deviceFingerprinting: true,
      crossBorderTransfer: true,
    };
    setPreferences(allAccepted);
    saveMutation.mutate(allAccepted);
  };

  const handleRejectOptional = () => {
    const essentialOnly = {
      essential: true,
      analytics: false,
      marketing: false,
      riskScoring: false,
      deviceFingerprinting: false,
      crossBorderTransfer: false,
    };
    setPreferences(essentialOnly);
    saveMutation.mutate(essentialOnly);
  };

  const recentConsent = consents?.[0];

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold">Cookie & Profiling Policy</h1>{" "}
          <p className="text-muted-foreground mt-1">Manage your data processing preferences</p>{" "}
        </div>{" "}
        <div className="flex gap-2">
          {" "}
          <Button
            variant="outline"
            onClick={handleRejectOptional}
            data-testid="button-reject-optional"
          >
            {" "}
            Essential Only
          </Button>{" "}
          <Button onClick={handleAcceptAll} data-testid="button-accept-all">
            {" "}
            Accept All
          </Button>{" "}
        </div>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader className="pb-2">
          {" "}
          <div className="flex items-center gap-2">
            {" "}
            <AlertTriangle className="h-5 w-5 text-amber-500" />{" "}
            <CardTitle className="text-lg">Financial Services Disclosure</CardTitle>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <p className="text-sm text-muted-foreground">
            As a regulated financial services provider, we
          </p>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <div className="grid gap-6 md:grid-cols-3">
        {" "}
        <Card>
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-md bg-blue-100 dark:bg-blue-900/30">
                {" "}
                <Cookie className="h-5 w-5 text-blue-600 dark:text-blue-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-total-consents">
                  {consents?.length || 0}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Consent Records</p>{" "}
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
              <div className="p-2 rounded-md bg-green-100 dark:bg-green-900/30">
                {" "}
                <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold">
                  {" "}
                  {recentConsent
                    ? format(new Date(recentConsent.consentTimestamp || new Date()), "MMM d")
                    : "N/A"}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Last Updated</p>{" "}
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
              <div className="p-2 rounded-md bg-purple-100 dark:bg-purple-900/30">
                {" "}
                <Shield className="h-5 w-5 text-purple-600 dark:text-purple-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold">GDPR/CCPA</p>{" "}
                <p className="text-sm text-muted-foreground">Compliance</p>{" "}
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
            <Settings className="h-5 w-5" /> Cookie & Processing Preferences
          </CardTitle>{" "}
          <CardDescription>Control how your data is processed</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-6">
          {" "}
          <div className="flex items-center justify-between p-4 border rounded-md bg-muted/30">
            {" "}
            <div className="flex items-center gap-4">
              {" "}
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-md">
                {" "}
                <Shield className="h-5 w-5 text-green-600 dark:text-green-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="font-medium">Essential Cookies</p>{" "}
                <p className="text-sm text-muted-foreground">
                  Required for login, security, and basic
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <Badge variant="secondary">Required</Badge>{" "}
              <Switch checked={true} disabled data-testid="switch-essential" />{" "}
            </div>{" "}
          </div>{" "}
          <Separator />{" "}
          <div className="space-y-4">
            {" "}
            <p className="text-sm font-medium text-muted-foreground">Optional Processing</p>{" "}
            <div className="flex items-center justify-between p-4 border rounded-md">
              {" "}
              <div className="flex items-center gap-4">
                {" "}
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-md">
                  {" "}
                  <BarChart3 className="h-5 w-5 text-blue-600 dark:text-blue-400" />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="font-medium">Analytics</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    {" "}
                    Usage patterns to improve platform experience
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <Switch
                checked={preferences.analytics}
                onCheckedChange={(checked) => setPreferences((p) => ({ ...p, analytics: checked }))}
                data-testid="switch-analytics"
              />{" "}
            </div>{" "}
            <div className="flex items-center justify-between p-4 border rounded-md">
              {" "}
              <div className="flex items-center gap-4">
                {" "}
                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-md">
                  {" "}
                  <Target className="h-5 w-5 text-purple-600 dark:text-purple-400" />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="font-medium">Marketing</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    {" "}
                    Personalized offers and promotional communications
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <Switch
                checked={preferences.marketing}
                onCheckedChange={(checked) => setPreferences((p) => ({ ...p, marketing: checked }))}
                data-testid="switch-marketing"
              />{" "}
            </div>{" "}
          </div>{" "}
          <Separator />{" "}
          <div className="space-y-4">
            {" "}
            <p className="text-sm font-medium text-muted-foreground">
              Financial Risk Processing
            </p>{" "}
            <div className="flex items-center justify-between p-4 border rounded-md bg-amber-50/50 dark:bg-amber-900/10">
              {" "}
              <div className="flex items-center gap-4">
                {" "}
                <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-md">
                  {" "}
                  <Eye className="h-5 w-5 text-amber-600 dark:text-amber-400" />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="font-medium">Risk Scoring</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    Transaction monitoring and fraud prevention algorithms
                  </p>{" "}
                  <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                    {" "}
                    Note: BSA/AML monitoring is legally required and cannot be disabled
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <Switch
                checked={preferences.riskScoring}
                onCheckedChange={(checked) =>
                  setPreferences((p) => ({ ...p, riskScoring: checked }))
                }
                data-testid="switch-risk-scoring"
              />{" "}
            </div>{" "}
            <div className="flex items-center justify-between p-4 border rounded-md bg-amber-50/50 dark:bg-amber-900/10">
              {" "}
              <div className="flex items-center gap-4">
                {" "}
                <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-md">
                  {" "}
                  <Fingerprint className="h-5 w-5 text-amber-600 dark:text-amber-400" />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="font-medium">Device Fingerprinting</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    Device identification for account security
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <Switch
                checked={preferences.deviceFingerprinting}
                onCheckedChange={(checked) =>
                  setPreferences((p) => ({ ...p, deviceFingerprinting: checked }))
                }
                data-testid="switch-device-fingerprinting"
              />{" "}
            </div>{" "}
            <div className="flex items-center justify-between p-4 border rounded-md">
              {" "}
              <div className="flex items-center gap-4">
                {" "}
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-md">
                  {" "}
                  <Globe className="h-5 w-5 text-blue-600 dark:text-blue-400" />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="font-medium">Cross-Border Data Transfer</p>{" "}
                  <p className="text-sm text-muted-foreground">Transfer to affiliates</p>{" "}
                </div>{" "}
              </div>{" "}
              <Switch
                checked={preferences.crossBorderTransfer}
                onCheckedChange={(checked) =>
                  setPreferences((p) => ({ ...p, crossBorderTransfer: checked }))
                }
                data-testid="switch-cross-border"
              />{" "}
            </div>{" "}
          </div>{" "}
          <div className="flex justify-end pt-4">
            {" "}
            <Button
              onClick={handleSavePreferences}
              disabled={saveMutation.isPending}
              data-testid="button-save-preferences"
            >
              {" "}
              {saveMutation.isPending ? "Saving..." : "Save Preferences"}
            </Button>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Cookie className="h-5 w-5" /> Cookie & Profiling Policy Details
          </CardTitle>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Accordion type="single" collapsible className="w-full">
            {" "}
            <AccordionItem value="cookies">
              {" "}
              <AccordionTrigger>Types of Cookies We Use</AccordionTrigger>{" "}
              <AccordionContent className="text-sm text-muted-foreground space-y-2">
                {" "}
                <ul className="space-y-2">
                  {" "}
                  <li>
                    <strong>Session Cookies:</strong> Temporary cookies deleted when you close your
                    browser
                  </li>{" "}
                  <li>
                    <strong>Persistent Cookies:</strong> Remain on your device for the specified
                    period
                  </li>{" "}
                  <li>
                    <strong>First-Party Cookies:</strong> Set by our domain directly
                  </li>{" "}
                  <li>
                    <strong>Third-Party Cookies:</strong> Set by analytics and fraud prevention
                    vendors
                  </li>{" "}
                </ul>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
            <AccordionItem value="risk-scoring">
              {" "}
              <AccordionTrigger>Risk Scoring Explained</AccordionTrigger>{" "}
              <AccordionContent className="text-sm text-muted-foreground space-y-2">
                {" "}
                <p>
                  {" "}
                  We use automated decision-making to assess transaction risk. This includes:
                </p>{" "}
                <ul className="list-disc list-inside space-y-1">
                  {" "}
                  <li>Transaction velocity and patterns</li> <li>Geographic indicators</li>{" "}
                  <li>Device and network characteristics</li>{" "}
                  <li>Behavioral biometrics (typing patterns, mouse movements)</li>{" "}
                </ul>{" "}
                <p className="mt-2">
                  {" "}
                  You have the right to request human review of any automated decision that
                  significantly affects you.
                </p>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
            <AccordionItem value="fingerprinting">
              {" "}
              <AccordionTrigger>Device Fingerprinting</AccordionTrigger>{" "}
              <AccordionContent className="text-sm text-muted-foreground space-y-2">
                {" "}
                <p>We collect device characteristics including:</p>{" "}
                <ul className="list-disc list-inside space-y-1">
                  {" "}
                  <li>Browser type and version</li> <li>Operating system</li>{" "}
                  <li>Screen resolution and color depth</li> <li>Installed plugins and fonts</li>{" "}
                  <li>Time zone and language settings</li>{" "}
                </ul>{" "}
                <p className="mt-2">
                  {" "}
                  This creates a unique "fingerprint" to detect fraudulent account access.
                </p>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
            <AccordionItem value="your-rights">
              {" "}
              <AccordionTrigger>Your Rights</AccordionTrigger>{" "}
              <AccordionContent className="text-sm text-muted-foreground space-y-2">
                {" "}
                <ul className="list-disc list-inside space-y-1">
                  {" "}
                  <li>
                    <strong>Access:</strong> Request a copy of data we hold about you
                  </li>{" "}
                  <li>
                    <strong>Rectification:</strong> Correct inaccurate personal data
                  </li>{" "}
                  <li>
                    <strong>Erasure:</strong> Request deletion (subject to legal retention
                    requirements)
                  </li>{" "}
                  <li>
                    <strong>Opt-Out:</strong> Withdraw consent for optional processing
                  </li>{" "}
                  <li>
                    <strong>Portability:</strong> Receive your data in a machine-readable format
                  </li>{" "}
                </ul>{" "}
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
      ) : consents && consents.length > 0 ? (
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-lg">Consent History</CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="space-y-2">
              {" "}
              {consents.slice(0, 5).map((consent) => (
                <div
                  key={consent.id}
                  className="flex items-center justify-between p-3 border rounded-md text-sm"
                >
                  {" "}
                  <div>
                    {" "}
                    <span className="text-muted-foreground">
                      {" "}
                      {consent.consentTimestamp
                        ? format(new Date(consent.consentTimestamp), "PPp")
                        : "N/A"}
                    </span>{" "}
                  </div>{" "}
                  <div className="flex gap-2">
                    {" "}
                    {consent.analytics && <Badge variant="outline">Analytics</Badge>}
                    {consent.marketing && <Badge variant="outline">Marketing</Badge>}
                    {consent.riskScoring && <Badge variant="outline">Risk Scoring</Badge>}
                    {consent.deviceFingerprinting && (
                      <Badge variant="outline">Fingerprinting</Badge>
                    )}
                    {!consent.analytics && !consent.marketing && !consent.riskScoring && (
                      <Badge variant="secondary">Essential Only</Badge>
                    )}
                  </div>{" "}
                </div>
              ))}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      ) : null}
    </div>
  );
}

export function CookieProfilingContent() {
  return <CookieProfiling />;
}
