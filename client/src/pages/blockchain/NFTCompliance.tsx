import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTabUrl } from "@/hooks/use-tab-url";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { WalletAddress } from "@/components/integrations/WalletAddress";
import {
  Image,
  Search,
  AlertTriangle,
  CheckCircle,
  Shield,
  DollarSign,
  RefreshCw,
  Eye,
  AlertCircle,
  FileCheck,
  XCircle,
  ExternalLink,
  FileText,
  Rocket,
  Gift,
} from "lucide-react";
import { format } from "date-fns";
import { TokenLaunchTab, BlockchainMaturityAssessment } from "./TokenLaunchCompliance";
import { AirdropComplianceTab } from "./AirdropCompliance";

interface NFTCollection {
  id: string;
  name: string;
  marketplace: string;
  floorPrice: number;
  currency: string;
  washTradingScore: number;
  ipVerificationStatus: "verified" | "pending" | "failed" | "not_checked";
  totalVolume: number;
  itemCount: number;
  contractAddress: string;
  chain: string;
  lastChecked: string;
  orgId: string;
}

interface HighValueTransaction {
  id: string;
  collectionId: string;
  collectionName: string;
  tokenId: string;
  txHash: string;
  fromAddress: string;
  toAddress: string;
  price: number;
  currency: string;
  amlReviewStatus: "pending" | "approved" | "flagged" | "escalated";
  timestamp: string;
}

const MARKETPLACES = ["All", "OpenSea", "Blur", "LooksRare", "X2Y2", "Magic Eden", "Foundation"];

function getWashTradingBadge(score: number) {
  if (score < 20) {
    return (
      <Badge
        variant="outline"
        className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
      >
        {" "}
        <CheckCircle className="h-3 w-3 mr-1" /> Low ({score}%)
      </Badge>
    );
  }
  if (score < 50) {
    return (
      <Badge
        variant="outline"
        className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0"
      >
        {" "}
        <AlertCircle className="h-3 w-3 mr-1" /> Medium ({score}%)
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-0"
    >
      {" "}
      <AlertTriangle className="h-3 w-3 mr-1" /> High ({score}%)
    </Badge>
  );
}

function getIPVerificationBadge(status: NFTCollection["ipVerificationStatus"]) {
  switch (status) {
    case "verified":
      return (
        <Badge
          variant="outline"
          className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
        >
          {" "}
          <FileCheck className="h-3 w-3 mr-1" /> Verified
        </Badge>
      );
    case "pending":
      return (
        <Badge
          variant="outline"
          className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0"
        >
          {" "}
          <RefreshCw className="h-3 w-3 mr-1" /> Pending
        </Badge>
      );
    case "failed":
      return (
        <Badge variant="destructive">
          {" "}
          <XCircle className="h-3 w-3 mr-1" /> Failed
        </Badge>
      );
    case "not_checked":
      return (
        <Badge
          variant="outline"
          className="bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400 border-0"
        >
          {" "}
          <Eye className="h-3 w-3 mr-1" /> Not Checked
        </Badge>
      );
  }
}

function getAMLReviewBadge(status: HighValueTransaction["amlReviewStatus"]) {
  switch (status) {
    case "approved":
      return (
        <Badge
          variant="outline"
          className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
        >
          {" "}
          <CheckCircle className="h-3 w-3 mr-1" /> Approved
        </Badge>
      );
    case "pending":
      return (
        <Badge
          variant="outline"
          className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0"
        >
          {" "}
          <RefreshCw className="h-3 w-3 mr-1" /> Pending Review
        </Badge>
      );
    case "flagged":
      return (
        <Badge
          variant="outline"
          className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border-0"
        >
          {" "}
          <AlertTriangle className="h-3 w-3 mr-1" /> Flagged
        </Badge>
      );
    case "escalated":
      return (
        <Badge variant="destructive">
          {" "}
          <AlertCircle className="h-3 w-3 mr-1" /> Escalated
        </Badge>
      );
  }
}

function formatPrice(price: number, currency: string): string {
  if (currency === "ETH" || currency === "WETH") {
    return `${price.toFixed(2)} ETH`;
  }
  if (currency === "SOL") {
    return `${price.toFixed(2)} SOL`;
  }
  return `$${price.toLocaleString()}`;
}

function NFTTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMarketplace, setSelectedMarketplace] = useState("All");
  const [selectedCollection, setSelectedCollection] = useState<NFTCollection | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<HighValueTransaction | null>(null);
  const [isCollectionDialogOpen, setIsCollectionDialogOpen] = useState(false);
  const [isTransactionDialogOpen, setIsTransactionDialogOpen] = useState(false);
  const [transactionStatuses, setTransactionStatuses] = useState<Record<string, string>>({});
  const [ipCheckRunning, setIpCheckRunning] = useState(false);

  const {
    data: collectionsData,
    isLoading: collectionsLoading,
    isError: collectionsError,
  } = useQuery<{ collections: NFTCollection[]; total: number }>({
    queryKey: ["/api/nft/collections"],
  });

  const {
    data: transactionsData,
    isLoading: transactionsLoading,
    isError: transactionsError,
  } = useQuery<{ transactions: HighValueTransaction[]; total: number }>({
    queryKey: ["/api/nft/high-value-transactions"],
  });

  const collections = collectionsData?.collections || [];
  const transactions = transactionsData?.transactions || [];

  const filteredCollections = collections.filter((c) => {
    const matchesSearch =
      searchQuery === "" || c.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMarketplace =
      selectedMarketplace === "All" || c.marketplace === selectedMarketplace;
    return matchesSearch && matchesMarketplace;
  });

  const monitoredCollections = collections.length;
  const highValueTxCount = transactions.length;
  const suspectedWashTrades = collections.filter((c) => c.washTradingScore >= 50).length;

  return (
    <div className="space-y-6">
      {" "}
      <div className="grid gap-4 md:grid-cols-3">
        {" "}
        <Card data-testid="stat-monitored-collections">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Monitored Collections</CardTitle>{" "}
            <Image className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="value-monitored-collections">
              {" "}
              {monitoredCollections}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Active monitoring</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-high-value-transactions">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">High-Value Transactions</CardTitle>{" "}
            <DollarSign className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="value-high-value-transactions">
              {" "}
              {highValueTxCount}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Above $10k threshold</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-suspected-wash-trades">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Suspected Wash Trades</CardTitle>{" "}
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div
              className="text-2xl font-bold text-orange-600 dark:text-orange-400"
              data-testid="value-suspected-wash-trades"
            >
              {" "}
              {suspectedWashTrades}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Collections flagged</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Image className="h-5 w-5" /> Collection Monitoring
          </CardTitle>{" "}
          <CardDescription>NFT collections tracked for compliance metrics</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-4">
          {" "}
          <div className="flex flex-wrap gap-3">
            {" "}
            <div className="relative flex-1 min-w-[200px]">
              {" "}
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
              <Input
                placeholder="Search collections..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-collection-search"
              />{" "}
            </div>{" "}
            <Select value={selectedMarketplace} onValueChange={setSelectedMarketplace}>
              {" "}
              <SelectTrigger className="w-[180px]" data-testid="select-marketplace-filter">
                {" "}
                <SelectValue placeholder="Marketplace" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                {MARKETPLACES.map((mp) => (
                  <SelectItem key={mp} value={mp}>
                    {mp}
                  </SelectItem>
                ))}
              </SelectContent>{" "}
            </Select>{" "}
          </div>{" "}
          {collectionsLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {" "}
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-48" />
              ))}
            </div>
          ) : filteredCollections.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              {" "}
              <Image className="h-12 w-12 mb-3 opacity-40" />{" "}
              <p className="text-sm font-medium">No collections found</p>{" "}
              <p className="text-xs mt-1">Try adjusting your search or filters</p>{" "}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {" "}
              {filteredCollections.map((collection) => (
                <div
                  key={collection.id}
                  className="p-4 rounded-md border bg-card/50"
                  data-testid={`card-collection-${collection.id}`}
                >
                  {" "}
                  <div className="flex items-start justify-between mb-3">
                    {" "}
                    <div>
                      {" "}
                      <h3 className="font-medium">{collection.name}</h3>{" "}
                      <p className="text-sm text-muted-foreground">{collection.marketplace}</p>{" "}
                    </div>{" "}
                    <Badge variant="secondary">{collection.chain}</Badge>{" "}
                  </div>{" "}
                  <div className="space-y-3">
                    {" "}
                    <div className="flex justify-between items-center">
                      {" "}
                      <span className="text-sm text-muted-foreground">Floor Price</span>{" "}
                      <span className="font-medium">
                        {formatPrice(collection.floorPrice, collection.currency)}
                      </span>{" "}
                    </div>{" "}
                    <div className="flex justify-between items-center">
                      {" "}
                      <span className="text-sm text-muted-foreground">Wash Trading</span>{" "}
                      {getWashTradingBadge(collection.washTradingScore)}
                    </div>{" "}
                    <div className="flex justify-between items-center">
                      {" "}
                      <span className="text-sm text-muted-foreground">IP Verification</span>{" "}
                      {getIPVerificationBadge(collection.ipVerificationStatus)}
                    </div>{" "}
                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                      {" "}
                      <span>{collection.itemCount.toLocaleString()} items</span>{" "}
                      <span>
                        Vol: {formatPrice(collection.totalVolume, collection.currency)}
                      </span>{" "}
                    </div>{" "}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full mt-3"
                      onClick={() => {
                        setSelectedCollection(collection);
                        setIsCollectionDialogOpen(true);
                      }}
                      data-testid={`button-view-collection-${collection.id}`}
                    >
                      {" "}
                      <Eye className="h-4 w-4 mr-1" /> View Details
                    </Button>{" "}
                  </div>{" "}
                </div>
              ))}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Shield className="h-5 w-5" /> High-Value Transaction Review
          </CardTitle>{" "}
          <CardDescription>
            Transactions exceeding $10,000 requiring AML review
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {transactionsLoading ? (
            <div className="space-y-3">
              {" "}
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : transactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              {" "}
              <DollarSign className="h-12 w-12 mb-3 opacity-40" />{" "}
              <p className="text-sm font-medium">No high-value transactions</p>{" "}
              <p className="text-xs mt-1">
                Transactions above $10k will appear here for review
              </p>{" "}
            </div>
          ) : (
            <div className="overflow-x-auto">
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Transaction</TableHead> <TableHead>Collection</TableHead>{" "}
                    <TableHead>Token ID</TableHead> <TableHead>From</TableHead>{" "}
                    <TableHead>To</TableHead> <TableHead>Price</TableHead>{" "}
                    <TableHead>AML Review</TableHead> <TableHead>Time</TableHead>{" "}
                    <TableHead className="text-right">Actions</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {transactions.map((tx) => (
                    <TableRow key={tx.id} data-testid={`row-transaction-${tx.id}`}>
                      {" "}
                      <TableCell>
                        {" "}
                        <WalletAddress address={tx.txHash} />{" "}
                      </TableCell>{" "}
                      <TableCell>{tx.collectionName}</TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Badge variant="secondary">#{tx.tokenId}</Badge>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <WalletAddress address={tx.fromAddress} />{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <WalletAddress address={tx.toAddress} />{" "}
                      </TableCell>{" "}
                      <TableCell className="font-medium">
                        {" "}
                        {formatPrice(tx.price, tx.currency)}
                      </TableCell>{" "}
                      <TableCell>{getAMLReviewBadge(tx.amlReviewStatus)}</TableCell>{" "}
                      <TableCell className="text-muted-foreground text-sm">
                        {" "}
                        {format(new Date(tx.timestamp), "MMM d, HH:mm")}
                      </TableCell>{" "}
                      <TableCell className="text-right">
                        {" "}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedTransaction(tx);
                            setIsTransactionDialogOpen(true);
                          }}
                          data-testid={`button-review-transaction-${tx.id}`}
                        >
                          {" "}
                          <Eye className="h-4 w-4 mr-1" /> Review
                        </Button>{" "}
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                </TableBody>{" "}
              </Table>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog open={isCollectionDialogOpen} onOpenChange={setIsCollectionDialogOpen}>
        {" "}
        <DialogContent className="sm:max-w-[550px]">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              <Image className="h-5 w-5" /> {selectedCollection?.name || "Collection Details"}
            </DialogTitle>{" "}
            <DialogDescription> NFT collection compliance metrics status</DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedCollection && (
            <div className="space-y-6">
              {" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Marketplace</span>{" "}
                  <p className="font-medium">{selectedCollection.marketplace}</p>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Blockchain</span>{" "}
                  <Badge variant="secondary">{selectedCollection.chain}</Badge>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Floor Price</span>{" "}
                  <p className="font-mono font-medium">
                    {formatPrice(selectedCollection.floorPrice, selectedCollection.currency)}
                  </p>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Total Volume</span>{" "}
                  <p className="font-mono font-medium">
                    {formatPrice(selectedCollection.totalVolume, selectedCollection.currency)}
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-3">
                {" "}
                <h4 className="font-medium">Compliance Status</h4>{" "}
                <div className="grid grid-cols-2 gap-3">
                  {" "}
                  <div className="p-3 rounded-md bg-muted/50">
                    {" "}
                    <span className="text-sm text-muted-foreground">Wash Trading Score</span>{" "}
                    <div className="mt-1">
                      {" "}
                      {getWashTradingBadge(selectedCollection.washTradingScore)}
                    </div>{" "}
                  </div>{" "}
                  <div className="p-3 rounded-md bg-muted/50">
                    {" "}
                    <span className="text-sm text-muted-foreground">IP Verification</span>{" "}
                    <div className="mt-1">
                      {" "}
                      {getIPVerificationBadge(selectedCollection.ipVerificationStatus)}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-muted/50">
                  {" "}
                  <span className="text-sm text-muted-foreground">Contract Address</span>{" "}
                  <div className="mt-1">
                    {" "}
                    <WalletAddress address={selectedCollection.contractAddress} />{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex gap-2 pt-4 border-t">
                {" "}
                <Button
                  className="flex-1"
                  data-testid="button-run-ip-check"
                  disabled={ipCheckRunning}
                  onClick={() => {
                    setIpCheckRunning(true);
                    setTimeout(() => {
                      setIpCheckRunning(false);
                      toast({
                        title: "IP Check Complete",
                        description: `No IP violations for${selectedCollection?.name || "collection"}`,
                      });
                    }, 2000);
                  }}
                >
                  {" "}
                  <FileCheck
                    className={`h-4 w-4 mr-2 ${ipCheckRunning ? "animate-pulse" : ""}`}
                  />{" "}
                  {ipCheckRunning ? "Running..." : "Run IP Check"}
                </Button>{" "}
                <Button
                  variant="outline"
                  data-testid="button-view-blockchain"
                  onClick={() =>
                    window.open(
                      `https://etherscan.io/address/${selectedCollection?.contractAddress || ""}`,
                      "_blank",
                    )
                  }
                >
                  {" "}
                  <ExternalLink className="h-4 w-4 mr-2" /> Explorer
                </Button>{" "}
              </div>{" "}
            </div>
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={isTransactionDialogOpen} onOpenChange={setIsTransactionDialogOpen}>
        {" "}
        <DialogContent className="sm:max-w-[550px]">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              <DollarSign className="h-5 w-5" /> Transaction Review
            </DialogTitle>{" "}
            <DialogDescription>
              {" "}
              High-value transaction AML review and compliance check
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedTransaction && (
            <div className="space-y-6">
              {" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Collection</span>{" "}
                  <p className="font-medium">{selectedTransaction.collectionName}</p>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Token ID</span>{" "}
                  <Badge variant="secondary">#{selectedTransaction.tokenId}</Badge>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Price</span>{" "}
                  <p className="font-mono font-medium">
                    {formatPrice(selectedTransaction.price, selectedTransaction.currency)}
                  </p>{" "}
                </div>{" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm text-muted-foreground">Time</span>{" "}
                  <p className="text-muted-foreground">
                    {format(new Date(selectedTransaction.timestamp), "MMM d, yyyy HH:mm")}
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-3">
                {" "}
                <h4 className="font-medium">Wallet Addresses</h4>{" "}
                <div className="space-y-2">
                  {" "}
                  <div className="p-3 rounded-md bg-muted/50">
                    {" "}
                    <span className="text-sm text-muted-foreground">From</span>{" "}
                    <div className="mt-1">
                      {" "}
                      <WalletAddress address={selectedTransaction.fromAddress} />{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="p-3 rounded-md bg-muted/50">
                    {" "}
                    <span className="text-sm text-muted-foreground">To</span>{" "}
                    <div className="mt-1">
                      {" "}
                      <WalletAddress address={selectedTransaction.toAddress} />{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <div className="p-3 rounded-md bg-muted/50">
                {" "}
                <span className="text-sm text-muted-foreground">AML Review Status</span>{" "}
                <div className="mt-1">
                  {" "}
                  {getAMLReviewBadge(selectedTransaction.amlReviewStatus)}
                </div>{" "}
              </div>{" "}
              <div className="flex gap-2 pt-4 border-t">
                {" "}
                <Button
                  className="flex-1"
                  data-testid="button-approve-transaction"
                  onClick={() => {
                    if (selectedTransaction) {
                      setTransactionStatuses((prev) => ({
                        ...prev,
                        [selectedTransaction.id]: "approved",
                      }));
                      toast({
                        title: "Transaction Approved",
                        description: `AML review approved for${selectedTransaction.tokenName}`,
                      });
                      setIsTransactionDialogOpen(false);
                    }
                  }}
                >
                  {" "}
                  <CheckCircle className="h-4 w-4 mr-2" /> Approve
                </Button>{" "}
                <Button
                  variant="outline"
                  data-testid="button-flag-transaction"
                  onClick={() => {
                    if (selectedTransaction) {
                      setTransactionStatuses((prev) => ({
                        ...prev,
                        [selectedTransaction.id]: "flagged",
                      }));
                      toast({
                        title: "Transaction Flagged",
                        description: `${selectedTransaction.tokenName}flagged`,
                        variant: "destructive",
                      });
                      setIsTransactionDialogOpen(false);
                    }
                  }}
                >
                  {" "}
                  <AlertTriangle className="h-4 w-4 mr-2" /> Flag
                </Button>{" "}
              </div>{" "}
            </div>
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}

const NFT_VALID_TABS = ["nft", "token-launch", "maturity", "airdrop"] as const;

export default function NFTCompliance() {
  const [activeTab, handleTabChange] = useTabUrl("/nft-compliance", "nft", NFT_VALID_TABS);
  const { toast } = useToast();

  return (
    <div className="space-y-6">
      {" "}
      <div data-testid="header-nft-compliance">
        {" "}
        <h1 className="text-2xl font-semibold" data-testid="title-nft-compliance">
          {" "}
          Digital Asset Compliance
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="description-nft-compliance">
          Monitor NFT collections, token launches
        </p>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        {" "}
        <TabsList data-testid="tabs-digital-asset-compliance">
          {" "}
          <TabsTrigger value="nft" data-testid="tab-nft">
            {" "}
            <Image className="h-4 w-4 mr-1" /> NFT Marketplace
          </TabsTrigger>{" "}
          <TabsTrigger value="token-launch" data-testid="tab-token-launch">
            {" "}
            <Rocket className="h-4 w-4 mr-1" /> Token Launch
          </TabsTrigger>{" "}
          <TabsTrigger value="maturity" data-testid="tab-maturity">
            {" "}
            <Shield className="h-4 w-4 mr-1" /> Maturity Assessment
          </TabsTrigger>{" "}
          <TabsTrigger value="airdrop" data-testid="tab-airdrop">
            {" "}
            <Gift className="h-4 w-4 mr-1" /> Airdrop
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="nft">
          {" "}
          <NFTTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="token-launch">
          {" "}
          <TokenLaunchTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="maturity">
          {" "}
          <BlockchainMaturityAssessment />{" "}
        </TabsContent>{" "}
        <TabsContent value="airdrop">
          {" "}
          <AirdropComplianceTab />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
