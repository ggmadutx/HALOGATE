import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Award,
  Crown,
  Target,
  TrendingUp,
  DollarSign,
  Users,
  CheckCircle2,
  ArrowUp,
  Star,
  Percent,
  Gift,
  GraduationCap,
  Calendar,
} from "lucide-react";
import { formatCurrencyCents as formatCurrency } from "@/lib/adminUtils";

interface TierBenefits {
  discount: number;
  mdf: number;
  bountyRate: number;
  residualRate: number;
  support: string;
  training: string;
  coMarketing: boolean;
  dedicatedManager: boolean;
}

interface Tier {
  name: string;
  arrRequirement: number;
  clientsRequirement: number;
  benefits: TierBenefits;
}

const tiers: Tier[] = [
  {
    name: "Registered",
    arrRequirement: 0,
    clientsRequirement: 0,
    benefits: {
      discount: 15,
      mdf: 0,
      bountyRate: 15,
      residualRate: 2,
      support: "Email",
      training: "Self-service",
      coMarketing: false,
      dedicatedManager: false,
    },
  },
  {
    name: "Silver",
    arrRequirement: 25000000,
    clientsRequirement: 3,
    benefits: {
      discount: 25,
      mdf: 2,
      bountyRate: 20,
      residualRate: 3,
      support: "Priority Email",
      training: "Online courses",
      coMarketing: false,
      dedicatedManager: false,
    },
  },
  {
    name: "Gold",
    arrRequirement: 75000000,
    clientsRequirement: 10,
    benefits: {
      discount: 35,
      mdf: 4,
      bountyRate: 25,
      residualRate: 4,
      support: "Phone + Email",
      training: "Certification tracks",
      coMarketing: true,
      dedicatedManager: false,
    },
  },
  {
    name: "Platinum",
    arrRequirement: 200000000,
    clientsRequirement: 25,
    benefits: {
      discount: 40,
      mdf: 6,
      bountyRate: 30,
      residualRate: 5,
      support: "Priority Dedicated",
      training: "Custom workshops",
      coMarketing: true,
      dedicatedManager: true,
    },
  },
];

const tierColors: Record<string, string> = {
  Registered: "bg-muted text-muted-foreground",
  Silver: "bg-slate-400/20 text-slate-600 dark:text-foreground/80",
  Gold: "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400",
  Platinum: "bg-purple-500/20 text-purple-600 dark:text-purple-400",
};

interface PartnerInfo {
  tier?: string;
  totalRevenue?: number;
  activeSeats?: number;
}

export default function PartnerTierProgress({
  partnerInfo,
  isLoadingPartner = false,
}: {
  partnerInfo?: PartnerInfo;
  isLoadingPartner?: boolean;
}) {
  const currentTier = partnerInfo?.tier
    ? partnerInfo.tier.charAt(0).toUpperCase() + partnerInfo.tier.slice(1).toLowerCase()
    : "Registered";
  const currentArr = partnerInfo?.totalRevenue ?? 0;
  const currentClients = partnerInfo?.activeSeats ?? 0;

  const currentTierIndex = tiers.findIndex((t) => t.name === currentTier);
  const currentTierData = tiers[Math.max(0, currentTierIndex)];
  const nextTierData =
    currentTierIndex >= 0 && currentTierIndex < tiers.length - 1
      ? tiers[currentTierIndex + 1]
      : null;

  const arrProgress = nextTierData
    ? Math.min(100, (currentArr / nextTierData.arrRequirement) * 100)
    : 100;
  const clientsProgress = nextTierData
    ? Math.min(100, (currentClients / nextTierData.clientsRequirement) * 100)
    : 100;

  if (isLoadingPartner) {
    return (
      <div className="space-y-6">
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {" "}
          <Skeleton className="h-64" /> <Skeleton className="h-64" />{" "}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-tier-progress-title">
            {" "}
            Tier Progress
          </h1>{" "}
          <p className="text-muted-foreground">Track your advancement through partner tiers</p>{" "}
        </div>{" "}
        <Badge
          className={`${tierColors[currentTier]} text-lg px-4 py-2`}
          data-testid="badge-current-tier"
        >
          {" "}
          <Crown className="h-4 w-4 mr-2" /> {currentTier} Partner
        </Badge>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {" "}
        <Card data-testid="card-current-benefits">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Award className="h-5 w-5 text-primary" /> Current Tier Benefits
            </CardTitle>{" "}
            <CardDescription>Your {currentTier} tier benefits</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            <div className="grid grid-cols-2 gap-4">
              {" "}
              <div className="p-4 rounded-lg bg-muted/50">
                {" "}
                <div className="flex items-center gap-2 mb-2">
                  {" "}
                  <Percent className="h-4 w-4 text-primary" />{" "}
                  <span className="text-sm text-muted-foreground">Partner Discount</span>{" "}
                </div>{" "}
                <p className="text-2xl font-bold" data-testid="text-discount">
                  {" "}
                  {currentTierData.benefits.discount}%
                </p>{" "}
              </div>{" "}
              <div className="p-4 rounded-lg bg-muted/50">
                {" "}
                <div className="flex items-center gap-2 mb-2">
                  {" "}
                  <Gift className="h-4 w-4 text-primary" />{" "}
                  <span className="text-sm text-muted-foreground">MDF Rate</span>{" "}
                </div>{" "}
                <p className="text-2xl font-bold" data-testid="text-mdf">
                  {" "}
                  {currentTierData.benefits.mdf}%
                </p>{" "}
              </div>{" "}
              <div className="p-4 rounded-lg bg-muted/50">
                {" "}
                <div className="flex items-center gap-2 mb-2">
                  {" "}
                  <DollarSign className="h-4 w-4 text-green-500" />{" "}
                  <span className="text-sm text-muted-foreground">Bounty Rate</span>{" "}
                </div>{" "}
                <p className="text-2xl font-bold" data-testid="text-bounty">
                  {" "}
                  {currentTierData.benefits.bountyRate}%
                </p>{" "}
              </div>{" "}
              <div className="p-4 rounded-lg bg-muted/50">
                {" "}
                <div className="flex items-center gap-2 mb-2">
                  {" "}
                  <TrendingUp className="h-4 w-4 text-blue-500" />{" "}
                  <span className="text-sm text-muted-foreground">Residual Rate</span>{" "}
                </div>{" "}
                <p className="text-2xl font-bold" data-testid="text-residual">
                  {" "}
                  {currentTierData.benefits.residualRate}%
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="space-y-2 pt-4 border-t">
              {" "}
              <div className="flex items-center justify-between">
                {" "}
                <span className="text-muted-foreground">Support Level</span>{" "}
                <span className="font-medium">{currentTierData.benefits.support}</span>{" "}
              </div>{" "}
              <div className="flex items-center justify-between">
                {" "}
                <span className="text-muted-foreground">Training Access</span>{" "}
                <span className="font-medium">{currentTierData.benefits.training}</span>{" "}
              </div>{" "}
              <div className="flex items-center justify-between">
                {" "}
                <span className="text-muted-foreground">Co-Marketing</span>{" "}
                {currentTierData.benefits.coMarketing ? (
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                ) : (
                  <span className="text-muted-foreground">--</span>
                )}
              </div>{" "}
              <div className="flex items-center justify-between">
                {" "}
                <span className="text-muted-foreground">Dedicated Manager</span>{" "}
                {currentTierData.benefits.dedicatedManager ? (
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                ) : (
                  <span className="text-muted-foreground">--</span>
                )}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        {nextTierData ? (
          <Card data-testid="card-next-tier-progress">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Target className="h-5 w-5 text-primary" /> Progress to {nextTierData.name}
              </CardTitle>{" "}
              <CardDescription>Requirements for your next tier advancement</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-6">
              {" "}
              <div className="space-y-4">
                {" "}
                <div className="space-y-2">
                  {" "}
                  <div className="flex items-center justify-between text-sm">
                    {" "}
                    <span className="flex items-center gap-2">
                      {" "}
                      <DollarSign className="h-4 w-4 text-muted-foreground" /> Annual Revenue
                    </span>{" "}
                    <span className="font-medium">
                      {" "}
                      {formatCurrency(currentArr)} / {formatCurrency(nextTierData.arrRequirement)}
                    </span>{" "}
                  </div>{" "}
                  <Progress value={arrProgress} className="h-3" data-testid="progress-arr" />{" "}
                  <p className="text-xs text-muted-foreground">
                    {" "}
                    {formatCurrency(nextTierData.arrRequirement - currentArr)} more to reach{" "}
                    {nextTierData.name}
                  </p>{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <div className="flex items-center justify-between text-sm">
                    {" "}
                    <span className="flex items-center gap-2">
                      {" "}
                      <Users className="h-4 w-4 text-muted-foreground" /> Active Clients
                    </span>{" "}
                    <span className="font-medium">
                      {" "}
                      {currentClients} / {nextTierData.clientsRequirement}
                    </span>{" "}
                  </div>{" "}
                  <Progress
                    value={clientsProgress}
                    className="h-3"
                    data-testid="progress-clients"
                  />{" "}
                  <p className="text-xs text-muted-foreground">
                    {" "}
                    {nextTierData.clientsRequirement - currentClients} more clients needed
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                {" "}
                <div className="flex items-center gap-2 mb-3">
                  {" "}
                  <Star className="h-5 w-5 text-primary" />{" "}
                  <span className="font-medium">Unlock at {nextTierData.name}</span>{" "}
                </div>{" "}
                <ul className="space-y-2 text-sm">
                  {" "}
                  <li className="flex items-center gap-2">
                    {" "}
                    <ArrowUp className="h-3 w-3 text-green-500" /> +
                    {nextTierData.benefits.discount - currentTierData.benefits.discount}% Partner
                    Discount
                  </li>{" "}
                  <li className="flex items-center gap-2">
                    {" "}
                    <ArrowUp className="h-3 w-3 text-green-500" /> +
                    {nextTierData.benefits.bountyRate - currentTierData.benefits.bountyRate}% Bounty
                    Rate
                  </li>{" "}
                  <li className="flex items-center gap-2">
                    {" "}
                    <ArrowUp className="h-3 w-3 text-green-500" /> +
                    {nextTierData.benefits.mdf - currentTierData.benefits.mdf}% MDF Rate
                  </li>{" "}
                  {nextTierData.benefits.coMarketing && !currentTierData.benefits.coMarketing && (
                    <li className="flex items-center gap-2">
                      {" "}
                      <CheckCircle2 className="h-3 w-3 text-green-500" /> Co-Marketing Programs
                    </li>
                  )}
                </ul>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>
        ) : (
          <Card data-testid="card-max-tier">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Crown className="h-5 w-5 text-primary" /> Maximum Tier Achieved
              </CardTitle>{" "}
              <CardDescription>Congratulations on reaching Platinum status</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="text-center py-8">
              {" "}
              <div className="p-6 rounded-full bg-purple-500/10 inline-block mb-4">
                {" "}
                <Crown className="h-16 w-16 text-purple-500" />{" "}
              </div>{" "}
              <p className="text-lg font-medium mb-2">You've reached the highest tier</p>{" "}
              <p className="text-muted-foreground">
                Enjoy all the exclusive benefits of Platinum
              </p>{" "}
            </CardContent>{" "}
          </Card>
        )}
      </div>{" "}
      <Card data-testid="card-tier-comparison">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <GraduationCap className="h-5 w-5 text-primary" /> Tier Comparison
          </CardTitle>{" "}
          <CardDescription>Compare benefits across all partner tiers</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>Tier</TableHead> <TableHead>Requirements</TableHead>{" "}
                <TableHead className="text-center">Discount</TableHead>{" "}
                <TableHead className="text-center">MDF</TableHead>{" "}
                <TableHead className="text-center">Bounty</TableHead>{" "}
                <TableHead className="text-center">Residual</TableHead>{" "}
                <TableHead>Support</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {tiers.map((tier) => {
                const isCurrentTier = tier.name === currentTier;
                return (
                  <TableRow
                    key={tier.name}
                    className={isCurrentTier ? "bg-primary/5" : ""}
                    data-testid={`row-tier-${tier.name.toLowerCase()}`}
                  >
                    {" "}
                    <TableCell>
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Badge className={tierColors[tier.name]}> {tier.name}</Badge>{" "}
                        {isCurrentTier && (
                          <Badge variant="outline" className="text-xs">
                            Current
                          </Badge>
                        )}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell className="text-sm text-muted-foreground">
                      {" "}
                      {tier.arrRequirement > 0 ? (
                        <>
                          {" "}
                          {formatCurrency(tier.arrRequirement)} ARR + {tier.clientsRequirement}{" "}
                          clients
                        </>
                      ) : (
                        "Entry level"
                      )}
                    </TableCell>{" "}
                    <TableCell className="text-center font-medium">
                      {" "}
                      {tier.benefits.discount}%
                    </TableCell>{" "}
                    <TableCell className="text-center font-medium"> {tier.benefits.mdf}%</TableCell>{" "}
                    <TableCell className="text-center font-medium">
                      {" "}
                      {tier.benefits.bountyRate}%
                    </TableCell>{" "}
                    <TableCell className="text-center font-medium">
                      {" "}
                      {tier.benefits.residualRate}%
                    </TableCell>{" "}
                    <TableCell className="text-sm"> {tier.benefits.support}</TableCell>{" "}
                  </TableRow>
                );
              })}
            </TableBody>{" "}
          </Table>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="card-tier-history">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Calendar className="h-5 w-5 text-primary" /> Tier History
          </CardTitle>{" "}
          <CardDescription>Your partnership tier changes over time</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div
            className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground"
            data-testid="text-no-tier-history"
          >
            {" "}
            <Award className="h-10 w-10 mb-3 opacity-40" />{" "}
            <p className="text-sm">
              Tier change history will appear here as your partnership grows.
            </p>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
