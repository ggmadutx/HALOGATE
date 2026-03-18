import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  FileCheck,
  Globe,
  Shield,
  Award,
  Calendar,
  CheckCircle,
  AlertCircle,
  Building2,
  Clock,
} from "lucide-react";
import { format } from "date-fns";
import { StatGrid, RoundedStatCard } from "@/components/ui/rounded-stat-card";

interface IssuedPassport {
  id: string;
  passportName: string;
  issuedTo: string;
  issueDate: string;
  expiryDate: string;
  status: "active" | "expired" | "revoked" | "pending";
  jurisdictions: string[];
  frameworks: string[];
  recognitionScore: number;
  verificationHash: string;
}

interface AcceptedPassport {
  id: string;
  passportName: string;
  issuedBy: string;
  issuingOrganization: string;
  receivedDate: string;
  expiryDate: string;
  status: "accepted" | "pending_review" | "rejected" | "expired";
  jurisdictions: string[];
  frameworks: string[];
  trustScore: number;
}

interface PassportStats {
  passportsIssued: number;
  activePassports: number;
  jurisdictionsCovered: number;
  recognitionRate: number;
}

const statusColors = {
  active: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  expired: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  revoked: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  accepted: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  pending_review: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

export default function CompliancePassport() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("issued");

  const { data: issuedData, isLoading: isLoadingIssued } = useQuery<{
    passports: IssuedPassport[];
    stats: PassportStats;
  }>({
    queryKey: ["/api/passports/issued"],
  });

  const { data: acceptedData, isLoading: isLoadingAccepted } = useQuery<{
    passports: AcceptedPassport[];
  }>({
    queryKey: ["/api/passports/accepted"],
  });

  const stats = issuedData?.stats ?? { passportsIssued: 0, activePassports: 0, jurisdictionsCovered: 0, recognitionRate: 0 };
  const issuedPassports = issuedData?.passports ?? [];
  const acceptedPassports = acceptedData?.passports ?? [];

  return (
    <div className="space-y-6">
      <div data-testid="header-compliance-passport">
        <h1 className="text-3xl font-semibold flex items-center gap-2" data-testid="title-compliance-passport">
          <FileCheck className="h-8 w-8 text-primary" />
          Compliance Passports
        </h1>
        <p className="text-muted-foreground mt-1" data-testid="description-compliance-passport">
          Portable compliance credentials for cross-jurisdictional recognition
        </p>
      </div>

      <StatGrid columns={4}>
        <RoundedStatCard
          label="Passports Issued"
          value={stats.passportsIssued}
          icon={FileCheck}
          color="text-blue-500"
          bgColor="bg-blue-500/10"
          testId="stat-passports-issued"
        />
        <RoundedStatCard
          label="Active"
          value={stats.activePassports}
          icon={Globe}
          color="text-emerald-500"
          bgColor="bg-emerald-500/10"
          testId="stat-active-passports"
        />
        <RoundedStatCard
          label="Jurisdictions"
          value={stats.jurisdictionsCovered}
          icon={Shield}
          color="text-violet-500"
          bgColor="bg-violet-500/10"
          testId="stat-jurisdictions"
        />
        <RoundedStatCard
          label="Recognition Rate"
          value={`${stats.recognitionRate}%`}
          icon={Award}
          color="text-amber-500"
          bgColor="bg-amber-500/10"
          testId="stat-recognition-rate"
        />
      </StatGrid>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList data-testid="tabs-passport">
          <TabsTrigger value="issued" data-testid="tab-issued">
            <FileCheck className="h-4 w-4 mr-2" />
            Issued Passports
          </TabsTrigger>
          <TabsTrigger value="accepted" data-testid="tab-accepted">
            <CheckCircle className="h-4 w-4 mr-2" />
            Accepted Passports
          </TabsTrigger>
        </TabsList>

        <TabsContent value="issued" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileCheck className="h-5 w-5" />
                Issued Compliance Passports
              </CardTitle>
              <CardDescription>
                Passports you have issued to partners and clients
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingIssued ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-36" />
                  ))}
                </div>
              ) : issuedPassports.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <FileCheck className="h-12 w-12 mb-3 opacity-40" />
                  <p className="text-sm font-medium">No passports issued</p>
                  <p className="text-xs mt-1">Issue compliance passports to partners</p>
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  <div className="space-y-3">
                    {issuedPassports.map((passport) => (
                      <div
                        key={passport.id}
                        className="p-4 rounded-md border"
                        data-testid={`passport-issued-${passport.id}`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <div className="p-2 rounded-md bg-muted">
                              <Shield className="h-5 w-5" />
                            </div>
                            <div>
                              <p className="font-medium">{passport.passportName}</p>
                              <p className="text-sm text-muted-foreground">
                                Issued to: {passport.issuedTo}
                              </p>
                            </div>
                          </div>
                          <Badge className={statusColors[passport.status]} variant="outline">
                            {passport.status}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-1 mb-3">
                          {passport.frameworks.map((framework, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {framework}
                            </Badge>
                          ))}
                        </div>
                        <div className="mb-3">
                          <div className="flex items-center justify-between text-sm mb-1">
                            <span className="text-muted-foreground">Recognition Score</span>
                            <span className="font-medium">{passport.recognitionScore}%</span>
                          </div>
                          <Progress value={passport.recognitionScore} className="h-2" />
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Issued: {format(new Date(passport.issueDate), "MMM d, yyyy")}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Expires: {format(new Date(passport.expiryDate), "MMM d, yyyy")}
                          </span>
                          <span className="flex items-center gap-1">
                            <Globe className="h-3 w-3" />
                            {passport.jurisdictions.length} jurisdictions
                          </span>
                        </div>
                        <p className="text-xs font-mono text-muted-foreground mt-2">
                          Hash: {passport.verificationHash.slice(0, 16)}...
                        </p>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="accepted" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                Accepted Passports
              </CardTitle>
              <CardDescription>
                Compliance passports received from other organizations
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingAccepted ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-32" />
                  ))}
                </div>
              ) : acceptedPassports.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <CheckCircle className="h-12 w-12 mb-3 opacity-40" />
                  <p className="text-sm font-medium">No accepted passports</p>
                  <p className="text-xs mt-1">Passports from trusted organizations will appear here</p>
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  <div className="space-y-3">
                    {acceptedPassports.map((passport) => (
                      <div
                        key={passport.id}
                        className="p-4 rounded-md border"
                        data-testid={`passport-accepted-${passport.id}`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <div className="p-2 rounded-md bg-muted">
                              <Building2 className="h-5 w-5" />
                            </div>
                            <div>
                              <p className="font-medium">{passport.passportName}</p>
                              <p className="text-sm text-muted-foreground">
                                From: {passport.issuingOrganization}
                              </p>
                            </div>
                          </div>
                          <Badge className={statusColors[passport.status]} variant="outline">
                            {passport.status.replace("_", " ")}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-1 mb-3">
                          {passport.frameworks.map((framework, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {framework}
                            </Badge>
                          ))}
                        </div>
                        <div className="mb-3">
                          <div className="flex items-center justify-between text-sm mb-1">
                            <span className="text-muted-foreground">Trust Score</span>
                            <span className="font-medium">{passport.trustScore}%</span>
                          </div>
                          <Progress value={passport.trustScore} className="h-2" />
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              Received: {format(new Date(passport.receivedDate), "MMM d, yyyy")}
                            </span>
                            <span className="flex items-center gap-1">
                              <Globe className="h-3 w-3" />
                              {passport.jurisdictions.length} jurisdictions
                            </span>
                          </div>
                          {passport.status === "pending_review" && (
                            <Button size="sm" data-testid={`button-review-${passport.id}`} onClick={() => toast({ title: "Review Started", description: `Compliance passport review for ${passport.issuingOrganization} has been opened.` })}>
                              Review
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
