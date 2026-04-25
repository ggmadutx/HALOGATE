import { ChainEvidenceMesh } from "@/components/integrations/ChainEvidenceMesh";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  ArrowRight,
  Shield,
  Link2,
  Fingerprint,
  FileCheck,
  Layers,
  Network,
  Box,
  Mail,
} from "lucide-react";

export function ChainPartnershipsContent() {
  return (
    <div className="space-y-6" data-testid="chain-partnerships-content">
      {" "}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {" "}
        <Card className="border-border/50" data-testid="value-prop-cryptographic">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="p-2.5 bg-purple-500/10 dark:bg-purple-950/30 rounded-md w-fit mb-3">
              {" "}
              <Fingerprint className="h-5 w-5 text-purple-600 dark:text-purple-300" />{" "}
            </div>{" "}
            <h3 className="font-semibold mb-1 text-foreground text-sm">Cryptographic Proof</h3>{" "}
            <p className="text-xs text-muted-foreground">Verifiable block hashes</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card className="border-border/50" data-testid="value-prop-audit-ready">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="p-2.5 bg-emerald-500/10 dark:bg-emerald-950/30 rounded-md w-fit mb-3">
              {" "}
              <FileCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-300" />{" "}
            </div>{" "}
            <h3 className="font-semibold mb-1 text-foreground text-sm">Audit-Ready Evidence</h3>{" "}
            <p className="text-xs text-muted-foreground">
              Generate compliance reports with timestamped blockchain
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card className="border-border/50" data-testid="value-prop-privacy-first">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="p-2.5 bg-blue-500/10 dark:bg-blue-950/30 rounded-md w-fit mb-3">
              {" "}
              <Shield className="h-5 w-5 text-blue-600 dark:text-blue-300" />{" "}
            </div>{" "}
            <h3 className="font-semibold mb-1 text-foreground text-sm">Privacy-First</h3>{" "}
            <p className="text-xs text-muted-foreground">
              ZK proofs, confidential transactions
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card className="border-border/50" data-testid="value-prop-multi-layer">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="p-2.5 bg-orange-500/10 dark:bg-orange-950/30 rounded-md w-fit mb-3">
              {" "}
              <Layers className="h-5 w-5 text-orange-600 dark:text-orange-300" />{" "}
            </div>{" "}
            <h3 className="font-semibold mb-1 text-foreground text-sm">Multi-Layer Coverage</h3>{" "}
            <p className="text-xs text-muted-foreground">
              Layer 1, Layer 2, enterprise chains
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <ChainEvidenceMesh />{" "}
      <Card className="overflow-hidden relative" data-testid="network-request-card">
        {" "}
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-purple-500/5 to-pink-500/10 dark:from-purple-950/30 dark:via-purple-950/20 dark:to-pink-950/30" />{" "}
        <CardContent className="py-10 relative">
          {" "}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            {" "}
            <div>
              {" "}
              <div className="flex items-center gap-2 mb-3">
                {" "}
                <Box className="h-6 w-6 text-purple-500" />{" "}
                <h3 className="text-2xl font-bold text-foreground">Request a Network</h3>{" "}
              </div>{" "}
              <p className="text-muted-foreground max-w-2xl">
                Don't see your blockchain network listed? We're
              </p>{" "}
            </div>{" "}
            <div className="flex flex-wrap gap-3">
              {" "}
              <Button size="lg" className="gap-2" asChild data-testid="request-network-btn">
                <Link href="/request-demo?subject=network-request">
                  {" "}
                  <Mail className="h-4 w-4" /> Request Network Support
                </Link>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}

export default function ChainPartnerships() {
  return (
    <PublicLayout
      breadcrumbs={[{ label: "Platform", href: "/product" }, { label: "Supported Networks" }]}
    >
      {" "}
      <div className="min-h-screen bg-background" data-testid="chain-partnerships-page">
        {" "}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          {" "}
          <div className="max-w-3xl mb-10">
            {" "}
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {" "}
              <Badge
                className="bg-gradient-to-r from-purple-500/20 to-emerald-500/20 border-purple-500/30 text-purple-600 dark:text-purple-300 px-3 py-1"
                data-testid="badge-chain-evidence-mesh"
              >
                {" "}
                <Network className="h-3 w-3 mr-1.5" /> Chain Evidence Mesh
              </Badge>{" "}
              <Badge
                variant="outline"
                className="bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-300 px-3 py-1"
                data-testid="badge-live-connections"
              >
                {" "}
                <span className="relative flex h-2 w-2 mr-2">
                  {" "}
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>{" "}
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>{" "}
                </span>{" "}
                Live Connections
              </Badge>{" "}
            </div>{" "}
            <h1
              className="text-2xl sm:text-4xl lg:text-5xl font-bold mb-4 text-foreground"
              data-testid="text-hero-title"
            >
              {" "}
              Supported Blockchain{" "}
              <span className="bg-gradient-to-r from-purple-500 to-emerald-500 bg-clip-text text-transparent">
                {" "}
                Networks
              </span>{" "}
            </h1>{" "}
            <p
              className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed"
              data-testid="text-hero-subtitle"
            >
              {" "}
              Connect to{" "}
              <span className="text-foreground font-semibold">27+ blockchain networks</span> for
              cryptographic proof and audit-ready compliance evidence through our Chain Evidence
              Mesh.
            </p>{" "}
            <div className="flex flex-wrap gap-3 mt-6">
              {" "}
              <Button
                size="lg"
                className="gap-2"
                data-testid="networks-cta"
                onClick={() => {
                  const meshSection = document.querySelector('[data-testid="chain-evidence-mesh"]');
                  meshSection?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                {" "}
                View All Networks
                <ArrowRight className="h-4 w-4" />{" "}
              </Button>{" "}
              <Button
                variant="outline"
                size="lg"
                className="gap-2"
                asChild
                data-testid="chain-demo-btn"
              >
                <Link href="/demos/live-anchoring">
                  {" "}
                  <Link2 className="h-4 w-4" /> Explore Chain Demo
                </Link>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
          <ChainPartnershipsContent />{" "}
        </div>{" "}
      </div>{" "}
    </PublicLayout>
  );
}
