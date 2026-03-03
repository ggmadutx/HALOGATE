import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Check, AlertCircle, CreditCard, ExternalLink } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface BillingAccount {
  id: string;
  isBusinessCustomer: boolean;
  companyName: string;
  billingEmail: string;
  companyAddress: string;
  city: string;
  stateProvince?: string;
  postalCode: string;
  countryCode: string;
  taxId?: string;
  taxIdType?: string;
  taxIdValidated: boolean;
  taxExempt: boolean;
  taxExemptReason?: string;
  defaultTaxRate: string;
  preferredCurrency: string;
  invoiceNotes?: string;
  poNumber?: string;
}

interface BillingSummary {
  plan?: string;
  status?: string;
  nextBillingDate?: string;
  amount?: string;
  currency?: string;
}

const TAX_ID_TYPES = [
  { value: "EU_VAT", label: "EU VAT ID" },
  { value: "UK_VAT", label: "UK VAT ID" },
  { value: "US_EIN", label: "US EIN" },
  { value: "CA_GST", label: "Canada GST/HST" },
];

export default function BillingSettings() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [validating, setValidating] = useState(false);
  const [openingPortal, setOpeningPortal] = useState(false);
  const [billingAccount, setBillingAccount] = useState<BillingAccount | null>(null);
  const [billingSummary, setBillingSummary] = useState<BillingSummary | null>(null);
  const [vatValidation, setVatValidation] = useState<any>(null);

  const [formData, setFormData] = useState({
    isBusinessCustomer: true,
    companyName: "",
    billingEmail: "",
    companyAddress: "",
    city: "",
    stateProvince: "",
    postalCode: "",
    countryCode: "US",
    taxId: "",
    taxIdType: "",
    invoiceNotes: "",
    poNumber: "",
  });

  useEffect(() => {
    fetchBillingAccount();
    fetchBillingSummary();
  }, []);

  const fetchBillingAccount = async () => {
    try {
      const response = await fetch("/api/billing/account", {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        if (data.billingAccount) {
          setBillingAccount(data.billingAccount);
          setFormData({
            isBusinessCustomer: data.billingAccount.isBusinessCustomer,
            companyName: data.billingAccount.companyName || "",
            billingEmail: data.billingAccount.billingEmail || "",
            companyAddress: data.billingAccount.companyAddress || "",
            city: data.billingAccount.city || "",
            stateProvince: data.billingAccount.stateProvince || "",
            postalCode: data.billingAccount.postalCode || "",
            countryCode: data.billingAccount.countryCode || "US",
            taxId: data.billingAccount.taxId || "",
            taxIdType: data.billingAccount.taxIdType || "",
            invoiceNotes: data.billingAccount.invoiceNotes || "",
            poNumber: data.billingAccount.poNumber || "",
          });
        }
      }
    } catch (error) {
      console.error("Failed to fetch billing account:", error);
      toast({
        title: "Error",
        description: "Failed to load billing account",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchBillingSummary = async () => {
    try {
      const response = await fetch("/api/billing/summary", {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setBillingSummary(data);
      }
    } catch (error) {
      console.error("Failed to fetch billing summary:", error);
    }
  };

  const handleManageSubscription = async () => {
    setOpeningPortal(true);
    try {
      const response = await fetch("/api/billing/paddle-portal", {
        method: "POST",
        credentials: "include",
      });

      const data = await response.json();
      if (data.url) {
        window.open(data.url, "_blank");
      } else {
        toast({
          title: "Portal Unavailable",
          description: data.error || "Subscription management portal is not available yet",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Failed to open subscription portal:", error);
      toast({
        title: "Error",
        description: "Failed to open subscription management portal",
        variant: "destructive",
      });
    } finally {
      setOpeningPortal(false);
    }
  };

  const validateVATID = async () => {
    if (!formData.taxId || !formData.taxIdType) {
      toast({
        title: "Missing Information",
        description: "Please enter a VAT ID and type",
        variant: "destructive",
      });
      return;
    }

    setValidating(true);
    try {
      const response = await fetch("/api/billing/validate-vat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          countryCode: formData.countryCode,
          vatNumber: formData.taxId,
          taxIdType: formData.taxIdType,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setVatValidation(data.validation);
        toast({
          title: data.validation.valid ? "VAT ID Valid" : "VAT ID Invalid",
          description: data.validation.valid
            ? `${data.validation.companyName || "Company"} verified`
            : "VAT ID could not be verified",
          variant: data.validation.valid ? "default" : "destructive",
        });
      } else {
        toast({
          title: "Validation Failed",
          description: data.error || "Could not validate VAT ID",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("VAT validation error:", error);
      toast({
        title: "Error",
        description: "Failed to validate VAT ID",
        variant: "destructive",
      });
    } finally {
      setValidating(false);
    }
  };

  const handleSave = async () => {
    if (!formData.companyName || !formData.billingEmail || !formData.companyAddress) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/billing/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (data.success) {
        setBillingAccount(data.billingAccount);
        toast({
          title: "Billing Account Saved",
          description: "Your billing information has been updated",
        });

        if (data.taxTreatment) {
          const { taxExempt, taxExemptReason, defaultTaxRate } = data.taxTreatment;
          if (taxExempt) {
            toast({
              title: "Tax Exempt - Reverse Charge Applies",
              description: `As a business customer, you are responsible for accounting for VAT in your jurisdiction. (${taxExemptReason})`,
            });
          } else if (defaultTaxRate > 0) {
            toast({
              title: "Tax Rate Applied",
              description: `A ${defaultTaxRate}% tax rate will be applied to your invoices`,
            });
          }
        }
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to save billing account",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Save error:", error);
      toast({
        title: "Error",
        description: "Failed to save billing account",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-billing-title">Billing Settings</h1>
        <p className="text-muted-foreground mt-2" data-testid="text-billing-description">
          Manage your subscription, billing information, and payment preferences
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
          <div>
            <CardTitle>Subscription Status</CardTitle>
            <CardDescription>
              Your current plan and subscription details
            </CardDescription>
          </div>
          <Button
            variant="outline"
            onClick={handleManageSubscription}
            disabled={openingPortal}
            data-testid="button-manage-subscription"
          >
            {openingPortal ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <ExternalLink className="mr-2 h-4 w-4" />
            )}
            Manage Subscription
          </Button>
        </CardHeader>
        <CardContent>
          {billingSummary ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Plan</p>
                <p className="font-medium" data-testid="text-subscription-plan">
                  {billingSummary.plan || "No active plan"}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Status</p>
                <p className="font-medium" data-testid="text-subscription-status">
                  {billingSummary.status || "Inactive"}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Next Billing Date</p>
                <p className="font-medium" data-testid="text-next-billing-date">
                  {billingSummary.nextBillingDate || "N/A"}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Amount</p>
                <p className="font-medium" data-testid="text-billing-amount">
                  {billingSummary.amount
                    ? `${billingSummary.amount} ${billingSummary.currency || "USD"}`
                    : "N/A"}
                </p>
              </div>
            </div>
          ) : (
            <Alert>
              <CreditCard className="h-4 w-4" />
              <AlertDescription>
                No active subscription found. Contact sales to get started with a plan.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Company Information</CardTitle>
          <CardDescription>
            Your billing address and contact information
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="isBusinessCustomer"
              checked={formData.isBusinessCustomer}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, isBusinessCustomer: checked as boolean })
              }
              data-testid="checkbox-business-customer"
            />
            <Label htmlFor="isBusinessCustomer">
              This is a business account (for VAT/tax purposes)
            </Label>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="companyName">Company Name *</Label>
              <Input
                id="companyName"
                value={formData.companyName}
                onChange={(e) =>
                  setFormData({ ...formData, companyName: e.target.value })
                }
                placeholder="Acme Corporation"
                data-testid="input-company-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="billingEmail">Billing Email *</Label>
              <Input
                id="billingEmail"
                type="email"
                value={formData.billingEmail}
                onChange={(e) =>
                  setFormData({ ...formData, billingEmail: e.target.value })
                }
                placeholder="billing@company.com"
                data-testid="input-billing-email"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="companyAddress">Street Address *</Label>
            <Input
              id="companyAddress"
              value={formData.companyAddress}
              onChange={(e) =>
                setFormData({ ...formData, companyAddress: e.target.value })
              }
              placeholder="123 Main Street"
              data-testid="input-company-address"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="city">City *</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) =>
                  setFormData({ ...formData, city: e.target.value })
                }
                placeholder="San Francisco"
                data-testid="input-city"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="stateProvince">State/Province</Label>
              <Input
                id="stateProvince"
                value={formData.stateProvince}
                onChange={(e) =>
                  setFormData({ ...formData, stateProvince: e.target.value })
                }
                placeholder="CA"
                data-testid="input-state-province"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="postalCode">Postal Code *</Label>
              <Input
                id="postalCode"
                value={formData.postalCode}
                onChange={(e) =>
                  setFormData({ ...formData, postalCode: e.target.value })
                }
                placeholder="94102"
                data-testid="input-postal-code"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="countryCode">Country *</Label>
            <Select
              value={formData.countryCode}
              onValueChange={(value) =>
                setFormData({ ...formData, countryCode: value })
              }
            >
              <SelectTrigger data-testid="select-country">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="US">United States</SelectItem>
                <SelectItem value="GB">United Kingdom</SelectItem>
                <SelectItem value="DE">Germany</SelectItem>
                <SelectItem value="FR">France</SelectItem>
                <SelectItem value="CA">Canada</SelectItem>
                <SelectItem value="AU">Australia</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {formData.isBusinessCustomer && (
        <Card>
          <CardHeader>
            <CardTitle>Tax Information</CardTitle>
            <CardDescription>
              VAT ID or Tax ID for business customers (optional but recommended)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="taxIdType">Tax ID Type</Label>
                <Select
                  value={formData.taxIdType}
                  onValueChange={(value) =>
                    setFormData({ ...formData, taxIdType: value })
                  }
                >
                  <SelectTrigger data-testid="select-tax-id-type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {TAX_ID_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="taxId">Tax ID / VAT Number</Label>
                <div className="flex gap-2">
                  <Input
                    id="taxId"
                    value={formData.taxId}
                    onChange={(e) =>
                      setFormData({ ...formData, taxId: e.target.value })
                    }
                    placeholder="DE123456789"
                    data-testid="input-tax-id"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={validateVATID}
                    disabled={validating || !formData.taxId}
                    data-testid="button-validate-vat"
                  >
                    {validating ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Validate"
                    )}
                  </Button>
                </div>
              </div>
            </div>

            {vatValidation && (
              <Alert variant={vatValidation.valid ? "default" : "destructive"}>
                {vatValidation.valid ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <AlertCircle className="h-4 w-4" />
                )}
                <AlertDescription>
                  {vatValidation.valid
                    ? `VAT ID verified: ${vatValidation.companyName || "Valid"}`
                    : "VAT ID could not be verified"}
                  {vatValidation.valid && billingAccount?.taxExempt && (
                    <div className="mt-2 text-sm">
                      <strong>EU/UK Reverse Charge Applies:</strong> You are responsible for
                      accounting for VAT in your jurisdiction.
                    </div>
                  )}
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Invoice Preferences</CardTitle>
          <CardDescription>
            Additional details to include on your invoices
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="poNumber">Purchase Order Number (Optional)</Label>
            <Input
              id="poNumber"
              value={formData.poNumber}
              onChange={(e) =>
                setFormData({ ...formData, poNumber: e.target.value })
              }
              placeholder="PO-2026-001"
              data-testid="input-po-number"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="invoiceNotes">Invoice Notes (Optional)</Label>
            <Textarea
              id="invoiceNotes"
              value={formData.invoiceNotes}
              onChange={(e) =>
                setFormData({ ...formData, invoiceNotes: e.target.value })
              }
              placeholder="Custom notes to appear on all invoices"
              rows={3}
              data-testid="input-invoice-notes"
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4">
        <Button variant="outline" onClick={() => window.history.back()} data-testid="button-cancel">
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={saving} data-testid="button-save-billing">
          {saving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Save Billing Settings"
          )}
        </Button>
      </div>
    </div>
  );
}
