import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  TrendingUp,
  Plus,
  Building2,
  DollarSign,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Shield,
  Target,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format, differenceInDays } from "date-fns";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { formatCurrencyCents as formatCurrency } from "@/lib/adminUtils";
import type { PartnerDeal } from "@shared/schema";

const dealStatusColors: Record<string, string> = {
  pending: "bg-amber-500/20 text-amber-600 dark:text-amber-400",
  approved: "bg-blue-500/20 text-blue-600 dark:text-blue-400",
  won: "bg-green-500/20 text-green-600 dark:text-green-400",
  lost: "bg-destructive/20 text-destructive",
};

const dealStatusIcons: Record<string, React.ElementType> = {
  pending: Clock,
  approved: CheckCircle2,
  won: CheckCircle2,
  lost: XCircle,
};

export default function PartnerDealRegistration() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    companyName: "",
    contactName: "",
    contactEmail: "",
    estimatedValue: "",
    expectedCloseDate: "",
    productsInterested: [] as string[],
    notes: "",
  });
  const { toast } = useToast();

  const {
    data: deals = [],
    isLoading,
    isError,
    error,
  } = useQuery<PartnerDeal[]>({
    queryKey: ["/api/my-partner/deals"],
  });

  const registerDealMutation = useMutation({
    mutationFn: async (dealData: typeof formData) => {
      const parsedValue = parseFloat(dealData.estimatedValue);
      const valueInCents = Math.round(parsedValue * 100);
      const res = await apiRequest("POST", "/api/my-partner/deals", {
        companyName: dealData.companyName,
        contactName: dealData.contactName,
        contactEmail: dealData.contactEmail,
        estimatedValue: valueInCents,
        expectedCloseDate: dealData.expectedCloseDate || null,
        productsInterested: dealData.productsInterested,
        notes: dealData.notes || null,
      });
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Deal Registered",
        description: "Your deal submitted for approval.",
      });
      setIsDialogOpen(false);
      setFormData({
        companyName: "",
        contactName: "",
        contactEmail: "",
        estimatedValue: "",
        expectedCloseDate: "",
        productsInterested: [],
        notes: "",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/my-partner/deals"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to register deal",
        variant: "destructive",
      });
    },
  });

  const handleRegisterDeal = () => {
    if (
      !formData.companyName ||
      !formData.contactName ||
      !formData.contactEmail ||
      !formData.estimatedValue
    ) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const parsedValue = parseFloat(formData.estimatedValue);
    if (isNaN(parsedValue) || parsedValue < 0) {
      toast({
        title: "Validation Error",
        description: "Please enter a valid estimated deal value",
        variant: "destructive",
      });
      return;
    }

    registerDealMutation.mutate(formData);
  };

  const handleProductSelect = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      productsInterested: [value],
    }));
  };

  const totalDeals = deals.length;
  const pipelineValue = deals
    .filter((d) => d.status === "pending" || d.status === "approved")
    .reduce((sum, d) => sum + (d.estimatedValue || 0), 0);
  const wonDeals = deals.filter((d) => d.status === "won").length;
  const winRate = totalDeals > 0 ? Math.round((wonDeals / totalDeals) * 100) : 0;

  const getProtectionStatus = (expiry: Date | string | null) => {
    if (!expiry) return { text: "N/A", color: "text-muted-foreground" };
    const expiryDate = new Date(expiry);
    const daysLeft = differenceInDays(expiryDate, new Date());
    if (daysLeft < 0) return { text: "Expired", color: "text-destructive" };
    if (daysLeft < 30) return { text: `${daysLeft}d left`, color: "text-amber-500" };
    return { text: `${daysLeft}d left`, color: "text-green-500" };
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {" "}
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        {" "}
        <Card>
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center gap-2 text-destructive">
              {" "}
              <AlertCircle className="h-5 w-5" />{" "}
              <p>Failed to load deals. Please try again.</p>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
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
          <h1
            className="text-2xl font-bold tracking-tight"
            data-testid="text-deal-registration-title"
          >
            {" "}
            Deal Registration
          </h1>{" "}
          <p className="text-muted-foreground">Register and track your sales opportunities</p>{" "}
        </div>{" "}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          {" "}
          <DialogTrigger asChild>
            <Button data-testid="button-register-deal">
              {" "}
              <Plus className="h-4 w-4 mr-2" /> Register New Deal
            </Button>
          </DialogTrigger>{" "}
          <DialogContent className="max-w-2xl">
            {" "}
            <DialogHeader>
              {" "}
              <DialogTitle>Register New Deal</DialogTitle>{" "}
              <DialogDescription>
                {" "}
                Submit a new opportunity for deal protection and tracking
              </DialogDescription>{" "}
            </DialogHeader>{" "}
            <div className="grid gap-4 py-4">
              {" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="companyName">Company Name</Label>{" "}
                  <Input
                    id="companyName"
                    placeholder="Acme Corp"
                    data-testid="input-company-name"
                    value={formData.companyName}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, companyName: e.target.value }))
                    }
                  />{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="contactName">Contact Name</Label>{" "}
                  <Input
                    id="contactName"
                    placeholder="John Doe"
                    data-testid="input-contact-name"
                    value={formData.contactName}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, contactName: e.target.value }))
                    }
                  />{" "}
                </div>{" "}
              </div>{" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="contactEmail">Contact Email</Label>{" "}
                  <Input
                    id="contactEmail"
                    type="email"
                    placeholder="john@acme.com"
                    data-testid="input-contact-email"
                    value={formData.contactEmail}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, contactEmail: e.target.value }))
                    }
                  />{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="estimatedValue">Estimated Deal Value ($)</Label>{" "}
                  <Input
                    id="estimatedValue"
                    type="number"
                    placeholder="50000"
                    data-testid="input-estimated-value"
                    value={formData.estimatedValue}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, estimatedValue: e.target.value }))
                    }
                  />{" "}
                </div>{" "}
              </div>{" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="expectedClose">Expected Close Date</Label>{" "}
                  <Input
                    id="expectedClose"
                    type="date"
                    data-testid="input-expected-close"
                    value={formData.expectedCloseDate}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, expectedCloseDate: e.target.value }))
                    }
                  />{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label htmlFor="products">Products Interested</Label>{" "}
                  <Select onValueChange={handleProductSelect} data-testid="select-products">
                    {" "}
                    <SelectTrigger>
                      {" "}
                      <SelectValue placeholder="Select products" />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="Starter">Starter</SelectItem>{" "}
                      <SelectItem value="Professional">Professional</SelectItem>{" "}
                      <SelectItem value="Business">Business</SelectItem>{" "}
                      <SelectItem value="Enterprise">Enterprise</SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label htmlFor="notes">Notes</Label>{" "}
                <Textarea
                  id="notes"
                  placeholder="Additional details about the opportunity..."
                  data-testid="textarea-notes"
                  value={formData.notes}
                  onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                />{" "}
              </div>{" "}
            </div>{" "}
            <DialogFooter>
              {" "}
              <Button
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                data-testid="button-cancel"
              >
                {" "}
                Cancel
              </Button>{" "}
              <Button
                onClick={handleRegisterDeal}
                disabled={registerDealMutation.isPending}
                data-testid="button-submit-deal"
              >
                {" "}
                {registerDealMutation.isPending ? "Registering..." : "Register Deal"}
              </Button>{" "}
            </DialogFooter>{" "}
          </DialogContent>{" "}
        </Dialog>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="card-total-deals">
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-primary/10">
                {" "}
                <Building2 className="h-5 w-5 text-primary" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-total-deals">
                  {totalDeals}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Total Deals</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-pipeline-value">
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-blue-500/10">
                {" "}
                <DollarSign className="h-5 w-5 text-blue-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-pipeline-value">
                  {" "}
                  {formatCurrency(pipelineValue)}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Pipeline Value</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-win-rate">
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-green-500/10">
                {" "}
                <Target className="h-5 w-5 text-green-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-win-rate">
                  {winRate}%
                </p>{" "}
                <p className="text-sm text-muted-foreground">Win Rate</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-won-deals">
          {" "}
          <CardContent className="p-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-amber-500/10">
                {" "}
                <TrendingUp className="h-5 w-5 text-amber-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-won-deals">
                  {wonDeals}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Deals Won</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card data-testid="card-registered-deals">
        {" "}
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          {" "}
          <div>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <TrendingUp className="h-5 w-5 text-primary" /> Registered Deals
            </CardTitle>{" "}
            <CardDescription>All your registered opportunities with deal</CardDescription>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>Company</TableHead> <TableHead>Contact</TableHead>{" "}
                <TableHead>Products</TableHead> <TableHead>Value</TableHead>{" "}
                <TableHead>Status</TableHead> <TableHead>Expected Close</TableHead>{" "}
                <TableHead>Protection</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {deals.map((deal) => {
                const StatusIcon = dealStatusIcons[deal.status] || Clock;
                const protection = getProtectionStatus(deal.protectionExpiry);
                return (
                  <TableRow key={deal.id} data-testid={`row-deal-${deal.id}`}>
                    {" "}
                    <TableCell>
                      {" "}
                      <div>
                        {" "}
                        <p className="font-medium" data-testid={`text-company-${deal.id}`}>
                          {" "}
                          {deal.companyName}
                        </p>{" "}
                        <p className="text-sm text-muted-foreground">{deal.contactEmail}</p>{" "}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-contact-${deal.id}`}>
                      {deal.contactName}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <div className="flex flex-wrap gap-1">
                        {" "}
                        {(deal.productsInterested || []).map((product) => (
                          <Badge key={product} variant="outline" className="text-xs">
                            {" "}
                            {product}
                          </Badge>
                        ))}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell className="font-medium" data-testid={`text-value-${deal.id}`}>
                      {" "}
                      {formatCurrency(deal.estimatedValue || 0)}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        className={dealStatusColors[deal.status] || dealStatusColors.pending}
                        data-testid={`badge-status-${deal.id}`}
                      >
                        {" "}
                        <StatusIcon className="h-3 w-3 mr-1" />{" "}
                        {deal.status.charAt(0).toUpperCase() + deal.status.slice(1)}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell
                      className="text-muted-foreground"
                      data-testid={`text-close-date-${deal.id}`}
                    >
                      {" "}
                      {deal.expectedCloseDate
                        ? format(new Date(deal.expectedCloseDate), "MMM d, yyyy")
                        : "N/A"}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Shield className={`h-4 w-4 ${protection.color}`} />{" "}
                        <span
                          className={`text-sm ${protection.color}`}
                          data-testid={`text-protection-${deal.id}`}
                        >
                          {" "}
                          {protection.text}
                        </span>{" "}
                      </div>{" "}
                    </TableCell>{" "}
                  </TableRow>
                );
              })}
              {deals.length === 0 && (
                <TableRow>
                  {" "}
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    {" "}
                    No deals registered yet. Register your first deal to get started.
                  </TableCell>{" "}
                </TableRow>
              )}
            </TableBody>{" "}
          </Table>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Card data-testid="card-deal-protection-info">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Shield className="h-5 w-5 text-primary" /> Deal Protection Policy
          </CardTitle>{" "}
          <CardDescription>Understanding your registered deal protection</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent className="space-y-4">
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {" "}
            <div className="p-4 rounded-lg bg-muted/50">
              {" "}
              <div className="flex items-center gap-2 mb-2">
                {" "}
                <Clock className="h-4 w-4 text-primary" />{" "}
                <span className="font-medium">180 Day Protection</span>{" "}
              </div>{" "}
              <p className="text-sm text-muted-foreground">
                All registered deals receive 180 days of
              </p>{" "}
            </div>{" "}
            <div className="p-4 rounded-lg bg-muted/50">
              {" "}
              <div className="flex items-center gap-2 mb-2">
                {" "}
                <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
                <span className="font-medium">Approval Process</span>{" "}
              </div>{" "}
              <p className="text-sm text-muted-foreground">
                Deals are reviewed within 48 hours
              </p>{" "}
            </div>{" "}
            <div className="p-4 rounded-lg bg-muted/50">
              {" "}
              <div className="flex items-center gap-2 mb-2">
                {" "}
                <AlertCircle className="h-4 w-4 text-amber-500" />{" "}
                <span className="font-medium">Expiry Warning</span>{" "}
              </div>{" "}
              <p className="text-sm text-muted-foreground">
                You'll receive notifications 30 days before
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
