import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Globe, CheckCircle, Clock, AlertTriangle, ArrowRight } from "lucide-react";
import { Link } from "wouter";

interface Transfer {
  id: number;
  transfer_type: string;
  source_jurisdiction: string;
  destination_jurisdiction: string;
  asset_type: string;
  amount: string;
  travel_rule_status: string;
  fatf_compliant: boolean;
}

interface TransferData {
  transfers: Transfer[];
  stats: { total_transfers: number; compliant: number; pending: number; flagged: number; };
}

export default function CrossBorderTransfers() {
  const { data, isLoading } = useQuery<TransferData>({ queryKey: ['/api/cross-border-transfers'] });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'compliant': return <Badge className="bg-green-500/10 text-green-500">Compliant</Badge>;
      case 'pending_verification': return <Badge className="bg-yellow-500/10 text-yellow-500">Pending</Badge>;
      case 'documentation_required': return <Badge className="bg-orange-500/10 text-orange-500">Docs Required</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6" data-testid="transfers-loading">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32" />)}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" data-testid="cross-border-page">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-page-title">Cross-Border Transfer Rules</h1>
        <p className="text-muted-foreground">FATF Travel Rule compliance monitoring</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="stat-total">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium">Total Transfers</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.stats.total_transfers?.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card data-testid="stat-compliant">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium">Compliant</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">{data?.stats.compliant?.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card data-testid="stat-pending">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-500">{data?.stats.pending}</div>
          </CardContent>
        </Card>
        <Card data-testid="stat-flagged">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium">Flagged</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">{data?.stats.flagged}</div>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Transfer Registry</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>From</TableHead>
                <TableHead>To</TableHead>
                <TableHead>Asset</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Travel Rule</TableHead>
                <TableHead>FATF</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.transfers.map((t) => (
                <TableRow key={t.id} data-testid={`row-transfer-${t.id}`}>
                  <TableCell>{t.transfer_type}</TableCell>
                  <TableCell>{t.source_jurisdiction}</TableCell>
                  <TableCell>{t.destination_jurisdiction}</TableCell>
                  <TableCell><Badge variant="outline">{t.asset_type}</Badge></TableCell>
                  <TableCell className="font-mono">{t.amount}</TableCell>
                  <TableCell>{getStatusBadge(t.travel_rule_status)}</TableCell>
                  <TableCell>{t.fatf_compliant ? <Badge className="bg-green-500/10 text-green-500">Yes</Badge> : <Badge className="bg-red-500/10 text-red-500">No</Badge>}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Related Tools */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg">Related Tools</CardTitle>
          <CardDescription>Explore connected compliance features</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Link href="/travel-rule">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-travel-rule">
                <div><p className="font-medium">Travel Rule</p><p className="text-sm text-muted-foreground">FATF Travel Rule compliance</p></div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/chain-integrations">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-chain-integrations">
                <div><p className="font-medium">Chain Integrations</p><p className="text-sm text-muted-foreground">Connect blockchain infrastructure</p></div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/regional-compliance">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-regional-compliance">
                <div><p className="font-medium">Regional Compliance</p><p className="text-sm text-muted-foreground">Jurisdiction-specific requirements</p></div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/consortium">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-consortium">
                <div><p className="font-medium">VASP Consortium</p><p className="text-sm text-muted-foreground">Virtual asset service provider network</p></div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
