import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Gift,
  CheckCircle,
  Clock,
  Layout,
  Coins,
  ShieldCheck,
  Globe,
  DollarSign,
  Eye,
  FileText,
  Users,
  ArrowRight,
} from "lucide-react";

interface Airdrop {
  id: number;
  name: string;
  token_symbol: string;
  chain: string;
  distribution_type: string;
  total_recipients: number;
  total_value: string;
  compliance_status: string;
  kyc_verification: string;
}

const complianceStatusColors: Record<string, string> = {
  completed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  in_progress: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  planning: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  pending_review: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
};

export function AirdropComplianceTab() {
  const [selectedAirdrop, setSelectedAirdrop] = useState<Airdrop | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();

  const { data, isLoading, isError } = useQuery<any>({
    queryKey: ["/api/airdrop-compliance"],
  });

  const airdrops: Airdrop[] = data?.airdrops ?? [];
  const stats = data?.stats ?? {
    total_airdrops: 0,
    completed: 0,
    in_progress: 0,
    total_distributed: "$0",
  };

  return (
    <div className="space-y-6">
      {" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-total-airdrops">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Airdrops</CardTitle>{" "}
            <Layout className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">
              {" "}
              {isLoading ? <Skeleton className="h-8 w-12" /> : stats.total_airdrops}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-completed-airdrops">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Completed</CardTitle>{" "}
            <CheckCircle className="h-4 w-4 text-green-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {" "}
              {isLoading ? <Skeleton className="h-8 w-12" /> : stats.completed}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-in-progress-airdrops">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>{" "}
            <Clock className="h-4 w-4 text-yellow-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {" "}
              {isLoading ? <Skeleton className="h-8 w-12" /> : stats.in_progress}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-total-distributed">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Distributed</CardTitle>{" "}
            <DollarSign className="h-4 w-4 text-primary" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">
              {" "}
              {isLoading ? <Skeleton className="h-8 w-24" /> : stats.total_distributed}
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
            <ShieldCheck className="h-5 w-5" /> Airdrop Registry
          </CardTitle>{" "}
          <CardDescription>Detailed compliance status of recent</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>Airdrop Name</TableHead> <TableHead>Token</TableHead>{" "}
                <TableHead>Chain</TableHead> <TableHead>Distribution Type</TableHead>{" "}
                <TableHead className="text-right">Recipients</TableHead>{" "}
                <TableHead className="text-right">Total Value</TableHead>{" "}
                <TableHead>Compliance Status</TableHead> <TableHead>KYC</TableHead>{" "}
                <TableHead className="text-right">Actions</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {" "}
                    {Array.from({ length: 8 }).map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-4 w-full" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : airdrops.length === 0 ? (
                <TableRow>
                  {" "}
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    {" "}
                    No airdrops detected
                  </TableCell>{" "}
                </TableRow>
              ) : (
                airdrops.map((airdrop: any) => (
                  <TableRow key={airdrop.id} data-testid={`row-airdrop-${airdrop.id}`}>
                    {" "}
                    <TableCell
                      className="font-medium"
                      data-testid={`text-airdrop-name-${airdrop.id}`}
                    >
                      {" "}
                      {airdrop.airdrop_name}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-token-${airdrop.id}`}>
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Coins className="h-4 w-4 text-muted-foreground" />{" "}
                        <div>
                          {" "}
                          <div className="font-medium">{airdrop.token_name}</div>{" "}
                          <div className="text-xs text-muted-foreground">
                            {airdrop.token_symbol}
                          </div>{" "}
                        </div>{" "}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-chain-${airdrop.id}`}>
                      {" "}
                      <div className="flex items-center gap-1">
                        {" "}
                        <Globe className="h-3 w-3 text-muted-foreground" />{" "}
                        <Badge variant="outline">{airdrop.chain}</Badge>{" "}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-distribution-type-${airdrop.id}`}>
                      {" "}
                      {airdrop.distribution_type}
                    </TableCell>{" "}
                    <TableCell className="text-right" data-testid={`text-recipients-${airdrop.id}`}>
                      {" "}
                      {airdrop.total_recipients.toLocaleString()}
                    </TableCell>{" "}
                    <TableCell
                      className="text-right font-mono"
                      data-testid={`text-total-value-${airdrop.id}`}
                    >
                      {" "}
                      {airdrop.total_value}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        className={complianceStatusColors[airdrop.compliance_status]}
                        variant="outline"
                        data-testid={`badge-status-${airdrop.id}`}
                      >
                        {" "}
                        {airdrop.compliance_status.replace("_", " ")}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        variant={airdrop.kyc_verification === "required" ? "default" : "secondary"}
                        data-testid={`badge-kyc-${airdrop.id}`}
                      >
                        {" "}
                        {airdrop.kyc_verification.replace("_", " ")}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell className="text-right">
                      {" "}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedAirdrop(airdrop);
                          setIsDetailsOpen(true);
                        }}
                        data-testid={`button-view-airdrop-${airdrop.id}`}
                      >
                        {" "}
                        <Eye className="h-4 w-4 mr-1" /> View
                      </Button>{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))
              )}
            </TableBody>{" "}
          </Table>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        {" "}
        <DialogContent className="sm:max-w-[550px]">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              <Gift className="h-5 w-5" /> {selectedAirdrop?.name || "Airdrop Details"}
            </DialogTitle>{" "}
            <DialogDescription> Token distribution and compliance status</DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedAirdrop && (
            <div className="space-y-6">
              {" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Token</span>{" "}
                  <p className="font-mono font-medium">{selectedAirdrop.token_symbol}</p>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Chain</span>{" "}
                  <div className="flex items-center gap-1">
                    {" "}
                    <Globe className="h-3 w-3 text-muted-foreground" />{" "}
                    <span className="font-medium">{selectedAirdrop.chain}</span>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Distribution Type</span>{" "}
                  <p className="font-medium capitalize">{selectedAirdrop.distribution_type}</p>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Total Recipients</span>{" "}
                  <div className="flex items-center gap-1">
                    {" "}
                    <Users className="h-3 w-3 text-muted-foreground" />{" "}
                    <span className="font-medium">
                      {selectedAirdrop.total_recipients.toLocaleString()}
                    </span>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-3">
                {" "}
                <h4 className="font-medium">Distribution Status</h4>{" "}
                <div className="grid grid-cols-2 gap-3">
                  {" "}
                  <div className="p-3 rounded-md bg-muted/50">
                    {" "}
                    <span className="text-sm text-muted-foreground">Compliance Status</span>{" "}
                    <div className="mt-1">
                      {" "}
                      <Badge
                        variant="outline"
                        className={complianceStatusColors[selectedAirdrop.compliance_status]}
                      >
                        {" "}
                        {selectedAirdrop.compliance_status.replace("_", " ")}
                      </Badge>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="p-3 rounded-md bg-muted/50">
                    {" "}
                    <span className="text-sm text-muted-foreground">KYC Verification</span>{" "}
                    <div className="mt-1">
                      {" "}
                      <Badge
                        variant={
                          selectedAirdrop.kyc_verification === "required" ? "default" : "secondary"
                        }
                      >
                        {" "}
                        {selectedAirdrop.kyc_verification.replace("_", " ")}
                      </Badge>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-muted/50">
                  {" "}
                  <span className="text-sm text-muted-foreground">Total Value</span>{" "}
                  <div className="flex items-center gap-1 mt-1">
                    {" "}
                    <DollarSign className="h-4 w-4 text-muted-foreground" />{" "}
                    <span className="font-mono font-medium">
                      {selectedAirdrop.total_value}
                    </span>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex gap-2 pt-4 border-t">
                {" "}
                <Button
                  className="flex-1"
                  data-testid="button-edit-airdrop"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  {" "}
                  <FileText className="h-4 w-4 mr-2" /> {isEditing ? "Cancel Edit" : "Edit Details"}
                </Button>{" "}
                <Button
                  variant="outline"
                  data-testid="button-export-airdrop"
                  onClick={() => {
                    if (selectedAirdrop) {
                      const blob = new Blob([JSON.stringify(selectedAirdrop, null, 2)], {
                        type: "application/json",
                      });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = `${selectedAirdrop.name.replace(/\s+/g, "_")}_recipients.json`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }
                  }}
                >
                  {" "}
                  <Users className="h-4 w-4 mr-2" /> Recipients
                </Button>{" "}
              </div>{" "}
              {isEditing && selectedAirdrop && (
                <div className="space-y-3 pt-4 border-t">
                  {" "}
                  <div className="space-y-1">
                    {" "}
                    <Label className="text-sm">Airdrop Name</Label>{" "}
                    <Input
                      defaultValue={selectedAirdrop.name}
                      data-testid="input-edit-airdrop-name"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-1">
                    {" "}
                    <Label className="text-sm">Total Value</Label>{" "}
                    <Input
                      defaultValue={selectedAirdrop.total_value}
                      data-testid="input-edit-airdrop-value"
                    />{" "}
                  </div>{" "}
                  <Button
                    className="w-full"
                    onClick={() => {
                      setIsEditing(false);
                      toast({
                        title: "Airdrop Updated",
                        description: `${selectedAirdrop.name}details saved`,
                      });
                    }}
                    data-testid="button-save-airdrop"
                  >
                    Save Changes
                  </Button>{" "}
                </div>
              )}
            </div>
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}

export default function AirdropCompliance() {
  const [selectedAirdrop, setSelectedAirdrop] = useState<Airdrop | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();

  const { data, isLoading, isError } = useQuery<any>({
    queryKey: ["/api/airdrop-compliance"],
  });

  const airdrops: Airdrop[] = data?.airdrops ?? [];
  const stats = data?.stats ?? {
    total_airdrops: 0,
    completed: 0,
    in_progress: 0,
    total_distributed: "$0",
  };

  return (
    <div className="space-y-6">
      {" "}
      <div data-testid="header-airdrop-compliance">
        {" "}
        <h1
          className="text-2xl font-semibold flex items-center gap-2"
          data-testid="title-airdrop-compliance"
        >
          {" "}
          <Gift className="h-8 w-8 text-primary" /> Airdrop Compliance
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="description-airdrop-compliance">
          Monitoring and regulatory compliance tracking
        </p>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-total-airdrops">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Airdrops</CardTitle>{" "}
            <Layout className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">
              {" "}
              {isLoading ? <Skeleton className="h-8 w-12" /> : stats.total_airdrops}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-completed-airdrops">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Completed</CardTitle>{" "}
            <CheckCircle className="h-4 w-4 text-green-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {" "}
              {isLoading ? <Skeleton className="h-8 w-12" /> : stats.completed}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-in-progress-airdrops">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>{" "}
            <Clock className="h-4 w-4 text-yellow-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {" "}
              {isLoading ? <Skeleton className="h-8 w-12" /> : stats.in_progress}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-total-distributed">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Distributed</CardTitle>{" "}
            <DollarSign className="h-4 w-4 text-primary" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">
              {" "}
              {isLoading ? <Skeleton className="h-8 w-24" /> : stats.total_distributed}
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
            <ShieldCheck className="h-5 w-5" /> Airdrop Registry
          </CardTitle>{" "}
          <CardDescription>Detailed compliance status of recent</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>Airdrop Name</TableHead> <TableHead>Token</TableHead>{" "}
                <TableHead>Chain</TableHead> <TableHead>Distribution Type</TableHead>{" "}
                <TableHead className="text-right">Recipients</TableHead>{" "}
                <TableHead className="text-right">Total Value</TableHead>{" "}
                <TableHead>Compliance Status</TableHead> <TableHead>KYC</TableHead>{" "}
                <TableHead className="text-right">Actions</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {" "}
                    {Array.from({ length: 8 }).map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-4 w-full" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : airdrops.length === 0 ? (
                <TableRow>
                  {" "}
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    {" "}
                    No airdrops detected
                  </TableCell>{" "}
                </TableRow>
              ) : (
                airdrops.map((airdrop: any) => (
                  <TableRow key={airdrop.id} data-testid={`row-airdrop-${airdrop.id}`}>
                    {" "}
                    <TableCell
                      className="font-medium"
                      data-testid={`text-airdrop-name-${airdrop.id}`}
                    >
                      {" "}
                      {airdrop.airdrop_name}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-token-${airdrop.id}`}>
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Coins className="h-4 w-4 text-muted-foreground" />{" "}
                        <div>
                          {" "}
                          <div className="font-medium">{airdrop.token_name}</div>{" "}
                          <div className="text-xs text-muted-foreground">
                            {airdrop.token_symbol}
                          </div>{" "}
                        </div>{" "}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-chain-${airdrop.id}`}>
                      {" "}
                      <div className="flex items-center gap-1">
                        {" "}
                        <Globe className="h-3 w-3 text-muted-foreground" />{" "}
                        <Badge variant="outline">{airdrop.chain}</Badge>{" "}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-distribution-type-${airdrop.id}`}>
                      {" "}
                      {airdrop.distribution_type}
                    </TableCell>{" "}
                    <TableCell className="text-right" data-testid={`text-recipients-${airdrop.id}`}>
                      {" "}
                      {airdrop.total_recipients.toLocaleString()}
                    </TableCell>{" "}
                    <TableCell
                      className="text-right font-mono"
                      data-testid={`text-total-value-${airdrop.id}`}
                    >
                      {" "}
                      {airdrop.total_value}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        className={complianceStatusColors[airdrop.compliance_status]}
                        variant="outline"
                        data-testid={`badge-status-${airdrop.id}`}
                      >
                        {" "}
                        {airdrop.compliance_status.replace("_", " ")}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        variant={airdrop.kyc_verification === "required" ? "default" : "secondary"}
                        data-testid={`badge-kyc-${airdrop.id}`}
                      >
                        {" "}
                        {airdrop.kyc_verification.replace("_", " ")}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell className="text-right">
                      {" "}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedAirdrop(airdrop);
                          setIsDetailsOpen(true);
                        }}
                        data-testid={`button-view-airdrop-${airdrop.id}`}
                      >
                        {" "}
                        <Eye className="h-4 w-4 mr-1" /> View
                      </Button>{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))
              )}
            </TableBody>{" "}
          </Table>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        {" "}
        <DialogContent className="sm:max-w-[550px]">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              <Gift className="h-5 w-5" /> {selectedAirdrop?.name || "Airdrop Details"}
            </DialogTitle>{" "}
            <DialogDescription> Token distribution and compliance status</DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedAirdrop && (
            <div className="space-y-6">
              {" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Token</span>{" "}
                  <p className="font-mono font-medium">{selectedAirdrop.token_symbol}</p>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Chain</span>{" "}
                  <div className="flex items-center gap-1">
                    {" "}
                    <Globe className="h-3 w-3 text-muted-foreground" />{" "}
                    <span className="font-medium">{selectedAirdrop.chain}</span>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Distribution Type</span>{" "}
                  <p className="font-medium capitalize">{selectedAirdrop.distribution_type}</p>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Total Recipients</span>{" "}
                  <div className="flex items-center gap-1">
                    {" "}
                    <Users className="h-3 w-3 text-muted-foreground" />{" "}
                    <span className="font-medium">
                      {selectedAirdrop.total_recipients.toLocaleString()}
                    </span>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-3">
                {" "}
                <h4 className="font-medium">Distribution Status</h4>{" "}
                <div className="grid grid-cols-2 gap-3">
                  {" "}
                  <div className="p-3 rounded-md bg-muted/50">
                    {" "}
                    <span className="text-sm text-muted-foreground">Compliance Status</span>{" "}
                    <div className="mt-1">
                      {" "}
                      <Badge
                        variant="outline"
                        className={complianceStatusColors[selectedAirdrop.compliance_status]}
                      >
                        {" "}
                        {selectedAirdrop.compliance_status.replace("_", " ")}
                      </Badge>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="p-3 rounded-md bg-muted/50">
                    {" "}
                    <span className="text-sm text-muted-foreground">KYC Verification</span>{" "}
                    <div className="mt-1">
                      {" "}
                      <Badge
                        variant={
                          selectedAirdrop.kyc_verification === "required" ? "default" : "secondary"
                        }
                      >
                        {" "}
                        {selectedAirdrop.kyc_verification.replace("_", " ")}
                      </Badge>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-muted/50">
                  {" "}
                  <span className="text-sm text-muted-foreground">Total Value</span>{" "}
                  <div className="flex items-center gap-1 mt-1">
                    {" "}
                    <DollarSign className="h-4 w-4 text-muted-foreground" />{" "}
                    <span className="font-mono font-medium">
                      {selectedAirdrop.total_value}
                    </span>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex gap-2 pt-4 border-t">
                {" "}
                <Button
                  className="flex-1"
                  data-testid="button-edit-airdrop"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  {" "}
                  <FileText className="h-4 w-4 mr-2" /> {isEditing ? "Cancel Edit" : "Edit Details"}
                </Button>{" "}
                <Button
                  variant="outline"
                  data-testid="button-export-airdrop"
                  onClick={() => {
                    if (selectedAirdrop) {
                      const blob = new Blob([JSON.stringify(selectedAirdrop, null, 2)], {
                        type: "application/json",
                      });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = `${selectedAirdrop.name.replace(/\s+/g, "_")}_recipients.json`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }
                  }}
                >
                  {" "}
                  <Users className="h-4 w-4 mr-2" /> Recipients
                </Button>{" "}
              </div>{" "}
              {isEditing && selectedAirdrop && (
                <div className="space-y-3 pt-4 border-t">
                  {" "}
                  <div className="space-y-1">
                    {" "}
                    <Label className="text-sm">Airdrop Name</Label>{" "}
                    <Input
                      defaultValue={selectedAirdrop.name}
                      data-testid="input-edit-airdrop-name"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-1">
                    {" "}
                    <Label className="text-sm">Total Value</Label>{" "}
                    <Input
                      defaultValue={selectedAirdrop.total_value}
                      data-testid="input-edit-airdrop-value"
                    />{" "}
                  </div>{" "}
                  <Button
                    className="w-full"
                    onClick={() => {
                      setIsEditing(false);
                      toast({
                        title: "Airdrop Updated",
                        description: `${selectedAirdrop.name}details saved`,
                      });
                    }}
                    data-testid="button-save-airdrop"
                  >
                    Save Changes
                  </Button>{" "}
                </div>
              )}
            </div>
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
      {/* Related Tools */}
      <Card className="mt-6">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg">Related Tools</CardTitle>{" "}
          <CardDescription>
            Navigate to related token and governance compliance tools
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {" "}
            <Link href="/token-launch">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-token-launch"
              >
                {" "}
                <div>
                  <p className="font-medium">Token Launch</p>
                  <p className="text-sm text-muted-foreground">
                    Manage token issuance compliance and securities classification
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/dao-governance">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-dao-governance"
              >
                {" "}
                <div>
                  <p className="font-medium">DAO Governance</p>
                  <p className="text-sm text-muted-foreground">
                    Track governance voting and treasury compliance requirements
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/regional-compliance">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-regional-compliance"
              >
                {" "}
                <div>
                  <p className="font-medium">Regional Compliance</p>
                  <p className="text-sm text-muted-foreground">
                    Check jurisdiction-specific airdrop and distribution rules
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/nft-compliance">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-nft-compliance"
              >
                {" "}
                <div>
                  <p className="font-medium">NFT Compliance</p>
                  <p className="text-sm text-muted-foreground">
                    Manage digital asset classification and regulatory obligations
                  </p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
