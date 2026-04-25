/**
 * Verify Widget Demo
 *
 * Public page showing auditors, regulators, and integration partners
 * how to embed the Halogate verification widget on their own pages.
 */

import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Code2,
  Copy,
  Check,
  ExternalLink,
  Globe,
  Shield,
  Terminal,
  ArrowRight,
  Blocks,
  FileCheck,
} from "lucide-react";

const SNIPPET_DIV = (certId: string) => `<div id="halogate-verify"
 data-certificate-id="${certId}">
</div>
<script
 src="https://halogate.io/verify-widget.js"
 async>
</script>`;

const SNIPPET_MULTI = `<!-- Multiple certificates on the same page -->
<div class="halogate-verify"
 data-certificate-id="HG-BTC-001">
</div> <div class="halogate-verify"
 data-certificate-id="HG-BTC-002">
</div> <script
 src="https://halogate.io/verify-widget.js"
 async>
</script>`;

export default function VerifyWidgetDemo() {
  const { toast } = useToast();
  const [certId, setCertId] = useState("HG-BTC-EXAMPLE-001");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  function copy(text: string, key: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
      toast({ title: "Copied to clipboard" });
    });
  }

  return (
    <div className="min-h-screen bg-background">
      {" "}
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur-sm">
        {" "}
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4 px-6 py-4">
          {" "}
          <Link href="/" className="flex items-center gap-3">
            {" "}
            <Shield className="h-7 w-7 text-primary" />{" "}
            <span className="font-bold text-lg tracking-tight">Halogate</span>{" "}
          </Link>{" "}
          <div className="flex items-center gap-3">
            {" "}
            <Button variant="outline" size="sm" asChild>
              <Link href="/auditor-guide">
                {" "}
                <FileCheck className="h-4 w-4 mr-1" /> Auditor Guide
              </Link>
            </Button>{" "}
            <Button size="sm" asChild>
              <a href="/login">
                Sign In <ArrowRight className="ml-1 h-4 w-4" />
              </a>
            </Button>{" "}
          </div>{" "}
        </div>{" "}
      </header>{" "}
      <main className="max-w-5xl mx-auto px-6 py-12 space-y-10">
        {" "}
        {/* Hero */}
        <div className="text-center space-y-3">
          {" "}
          <Badge variant="outline" className="mb-2">
            {" "}
            <Globe className="h-3 w-3 mr-1" /> Embeddable · Zero Dependencies · Vanilla JS
          </Badge>{" "}
          <h1 className="text-4xl font-bold tracking-tight"> Verification Widget</h1>{" "}
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Embed Bitcoin-anchored compliance verification directly on
          </p>{" "}
        </div>{" "}
        {/* Live preview section */}
        <Card data-testid="card-live-preview">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Blocks className="h-5 w-5" /> Live Preview
            </CardTitle>{" "}
            <CardDescription>Enter a certificate ID to see</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            <div className="flex gap-3 flex-wrap">
              {" "}
              <Input
                value={certId}
                onChange={(e) => setCertId(e.target.value)}
                placeholder="e.g. HG-BTC-001"
                className="max-w-xs"
                data-testid="input-cert-id"
              />{" "}
            </div>{" "}
            <div className="rounded-lg border bg-muted/30 p-6 flex justify-center">
              {" "}
              {/* Render the real widget inline */}
              <div
                id="halogate-verify"
                data-certificate-id={certId}
                data-testid="widget-preview-container"
                style={{ minWidth: 300 }}
              >
                {" "}
                <div className="text-sm text-muted-foreground italic">
                  {" "}
                  Widget renders here when the script is loaded on a third-party page.
                </div>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        {/* Single certificate embed */}
        <Card data-testid="card-snippet-single">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Code2 className="h-5 w-5" /> Basic Embed
            </CardTitle>{" "}
            <CardDescription>Drop two tags into any HTML page</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-3">
            {" "}
            <div className="relative">
              {" "}
              <pre className="text-sm bg-muted rounded-lg p-4 overflow-x-auto font-mono whitespace-pre">
                {" "}
                {SNIPPET_DIV(certId)}
              </pre>{" "}
              <Button
                size="icon"
                variant="ghost"
                className="absolute top-2 right-2"
                onClick={() => copy(SNIPPET_DIV(certId), "single")}
                data-testid="button-copy-single"
                aria-label="Copy single embed snippet"
              >
                {" "}
                {copiedKey === "single" ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>{" "}
            </div>{" "}
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              {" "}
              <li>
                Replace <code className="bg-muted px-1 rounded text-xs">{certId}</code> with the
                actual certificate ID
              </li>{" "}
              <li>
                Works with any CSP that allows{" "}
                <code className="bg-muted px-1 rounded text-xs">halogate.io</code> as a script
                source
              </li>{" "}
              <li>Renders a 380 px wide card — fluid inside smaller containers</li>{" "}
            </ul>{" "}
          </CardContent>{" "}
        </Card>{" "}
        {/* Multiple certificates */}
        <Card data-testid="card-snippet-multi">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Terminal className="h-5 w-5" /> Multiple Certificates
            </CardTitle>{" "}
            <CardDescription>
              {" "}
              Use <code className="bg-muted px-1 rounded text-xs">class="halogate-verify"</code> to
              embed several on the same page
            </CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-3">
            {" "}
            <div className="relative">
              {" "}
              <pre className="text-sm bg-muted rounded-lg p-4 overflow-x-auto font-mono whitespace-pre">
                {" "}
                {SNIPPET_MULTI}
              </pre>{" "}
              <Button
                size="icon"
                variant="ghost"
                className="absolute top-2 right-2"
                onClick={() => copy(SNIPPET_MULTI, "multi")}
                data-testid="button-copy-multi"
                aria-label="Copy multi embed snippet"
              >
                {" "}
                {copiedKey === "multi" ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        {/* What the widget shows */}
        <Card data-testid="card-widget-features">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle>What the Widget Displays</CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="grid md:grid-cols-2 gap-4">
              {" "}
              {[
                {
                  icon: Shield,
                  label: "Verification status",
                  desc: "ANCHORED · SIMULATION · PENDING badge",
                },
                {
                  icon: Blocks,
                  label: "Bitcoin anchor details",
                  desc: "Block height, confirmations, tx ID",
                },
                {
                  icon: FileCheck,
                  label: "Certificate metadata",
                  desc: "Certificate ID, document title, signing mode",
                },
                {
                  icon: Globe,
                  label: "QR code",
                  desc: "Scan-to-verify QR linking to the full portal",
                },
                {
                  icon: ExternalLink,
                  label: "Report link",
                  desc: "Deep link to the full verification report",
                },
                {
                  icon: Code2,
                  label: "W3C Verifiable Credential",
                  desc: "Download the JSON-LD VC 1.1 document",
                },
              ].map(({ icon: Icon, label, desc }) => (
                <div key={label} className="flex items-start gap-3 p-3 rounded-lg bg-muted/40">
                  {" "}
                  <Icon className="h-5 w-5 text-primary shrink-0 mt-0.5" />{" "}
                  <div>
                    {" "}
                    <p className="font-medium text-sm">{label}</p>{" "}
                    <p className="text-xs text-muted-foreground">{desc}</p>{" "}
                  </div>{" "}
                </div>
              ))}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        {/* CTA */}
        <div className="text-center space-y-4 py-6">
          {" "}
          <p className="text-muted-foreground">Need the full verification API docs?</p>{" "}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            {" "}
            <Button asChild>
              <Link href="/auditor-guide">
                {" "}
                <FileCheck className="h-4 w-4 mr-2" /> Auditor Verification Guide
              </Link>
            </Button>{" "}
            <Button variant="outline" asChild>
              <a
                href="https://halogate.io/api/public/verification"
                target="_blank"
                rel="noopener noreferrer"
              >
                {" "}
                <ExternalLink className="h-4 w-4 mr-2" /> Public API Reference
              </a>
            </Button>{" "}
          </div>{" "}
        </div>{" "}
      </main>{" "}
    </div>
  );
}
