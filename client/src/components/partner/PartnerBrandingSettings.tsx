import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
} from "@/components/ui/form";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Palette,
  Globe2,
  Building2,
  Mail,
  Image,
  Type,
  Eye,
  Save,
  Users,
  ExternalLink,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from "lucide-react";

const brandingSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  contactEmail: z.string().email("Must be a valid email").or(z.literal("")),
  logoUrl: z.string().url("Must be a valid URL").or(z.literal("")).optional(),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color"),
  secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color"),
  customDomain: z.string().optional(),
  trustCenterHeader: z.string().optional(),
  trustCenterFooter: z.string().optional(),
  poweredByText: z.string().optional(),
  showPoweredBy: z.boolean(),
  isActive: z.boolean(),
});

type BrandingFormData = z.infer<typeof brandingSchema>;

interface PartnerBrandingConfig {
  id: string;
  partnerId: string;
  partnerCode: string;
  logoUrl: string | null;
  primaryColor: string | null;
  secondaryColor: string | null;
  companyName: string;
  contactEmail: string | null;
  customDomain: string | null;
  domainVerificationStatus: string | null;
  trustCenterHeader: string | null;
  trustCenterFooter: string | null;
  poweredByText: string | null;
  showPoweredBy: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface BrandedClient {
  id: string;
  companyName: string;
  orgId: string;
  submittedAt: string;
}

function BrandingPreview({
  companyName,
  logoUrl,
  primaryColor,
  secondaryColor,
  trustCenterHeader,
  trustCenterFooter,
  showPoweredBy,
  poweredByText,
}: {
  companyName: string;
  logoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  trustCenterHeader: string;
  trustCenterFooter: string;
  showPoweredBy: boolean;
  poweredByText: string;
}) {
  return (
    <div className="border rounded-lg overflow-hidden bg-white dark:bg-gray-900">
      <div
        className="p-4 text-white"
        style={{ backgroundColor: primaryColor }}
        data-testid="preview-header"
      >
        <div className="flex items-center gap-3">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={companyName}
              className="h-8 w-auto object-contain bg-white rounded p-1"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          ) : (
            <div className="h-8 w-8 rounded bg-white/20 flex items-center justify-center">
              <Building2 className="h-5 w-5 text-white" />
            </div>
          )}
          <span className="font-semibold">{companyName || "Partner Name"}</span>
        </div>
      </div>

      {trustCenterHeader && (
        <div
          className="p-3 text-sm border-b"
          style={{ backgroundColor: `${secondaryColor}20` }}
          data-testid="preview-trust-header"
        >
          {trustCenterHeader}
        </div>
      )}

      <div className="p-6 space-y-4">
        <div className="text-center">
          <h2 className="text-lg font-semibold text-foreground">Trust Center</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Explore our security and compliance documentation
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div
            className="p-3 rounded-lg border text-center"
            style={{ borderColor: `${primaryColor}40` }}
          >
            <div className="text-sm font-medium">Security</div>
            <div className="text-xs text-muted-foreground">SOC 2 Compliant</div>
          </div>
          <div
            className="p-3 rounded-lg border text-center"
            style={{ borderColor: `${primaryColor}40` }}
          >
            <div className="text-sm font-medium">Privacy</div>
            <div className="text-xs text-muted-foreground">GDPR Ready</div>
          </div>
        </div>

        <Button size="sm" className="w-full" style={{ backgroundColor: primaryColor }}>
          View Documents
        </Button>
      </div>

      {trustCenterFooter && (
        <div
          className="p-3 text-sm border-t text-center text-muted-foreground"
          data-testid="preview-trust-footer"
        >
          {trustCenterFooter}
        </div>
      )}

      {showPoweredBy && (
        <div className="p-2 text-center text-xs text-muted-foreground border-t bg-muted/30">
          {poweredByText || "Powered by Griot"}
        </div>
      )}
    </div>
  );
}

function ClientsUsingBranding({
  clients,
  isLoading,
}: {
  clients: BrandedClient[];
  isLoading: boolean;
}) {
  if (isLoading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (clients.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
        <p>No active clients using your branding yet.</p>
        <p className="text-sm mt-1">
          Submit new clients to have them use your branded trust center.
        </p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Client Name</TableHead>
          <TableHead>Added</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {clients.map((client) => (
          <TableRow key={client.id} data-testid={`row-client-${client.id}`}>
            <TableCell className="font-medium">{client.companyName}</TableCell>
            <TableCell className="text-muted-foreground">
              {client.submittedAt ? format(new Date(client.submittedAt), "MMM d, yyyy") : "N/A"}
            </TableCell>
            <TableCell className="text-right">
              <Button
                variant="ghost"
                size="sm"
                data-testid={`button-view-trust-center-${client.id}`}
              >
                <ExternalLink className="h-4 w-4 mr-1" />
                View Trust Center
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function PartnerBrandingSettings() {
  const { toast } = useToast();
  const [showPreview, setShowPreview] = useState(true);

  const { data: brandingConfig, isLoading: configLoading } = useQuery<PartnerBrandingConfig | null>(
    {
      queryKey: ["/api/partner/branding"],
    },
  );

  const { data: clients = [], isLoading: clientsLoading } = useQuery<BrandedClient[]>({
    queryKey: ["/api/partner/branding/clients"],
  });

  const form = useForm<BrandingFormData>({
    resolver: zodResolver(brandingSchema),
    defaultValues: {
      companyName: "",
      contactEmail: "",
      logoUrl: "",
      primaryColor: "#1E3A8A",
      secondaryColor: "#3B82F6",
      customDomain: "",
      trustCenterHeader: "",
      trustCenterFooter: "",
      poweredByText: "Powered by Griot",
      showPoweredBy: true,
      isActive: true,
    },
    values: brandingConfig
      ? {
          companyName: brandingConfig.companyName || "",
          contactEmail: brandingConfig.contactEmail || "",
          logoUrl: brandingConfig.logoUrl || "",
          primaryColor: brandingConfig.primaryColor || "#1E3A8A",
          secondaryColor: brandingConfig.secondaryColor || "#3B82F6",
          customDomain: brandingConfig.customDomain || "",
          trustCenterHeader: brandingConfig.trustCenterHeader || "",
          trustCenterFooter: brandingConfig.trustCenterFooter || "",
          poweredByText: brandingConfig.poweredByText || "Powered by Griot",
          showPoweredBy: brandingConfig.showPoweredBy ?? true,
          isActive: brandingConfig.isActive ?? true,
        }
      : undefined,
  });

  const updateBrandingMutation = useMutation({
    mutationFn: async (data: BrandingFormData) => {
      const response = await apiRequest("/api/partner/branding", {
        method: "PUT",
        body: JSON.stringify(data),
      });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/partner/branding"] });
      toast({
        title: "Branding Updated",
        description: "Your trust center branding has been saved successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update branding settings.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: BrandingFormData) => {
    updateBrandingMutation.mutate(data);
  };

  const watchedValues = form.watch();

  if (configLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-72" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            Co-Branded Trust Center
          </h2>
          <p className="text-muted-foreground mt-1">
            Customize how your clients' trust centers appear with your branding
          </p>
        </div>
        <Badge className="bg-gradient-to-r from-amber-500 to-amber-600 text-white">
          Platinum Feature
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <Card data-testid="card-branding-identity">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5" />
                    Brand Identity
                  </CardTitle>
                  <CardDescription>
                    Configure your company's branding that will appear on client trust centers
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="companyName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Company Name</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Your Company Name"
                            data-testid="input-company-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="contactEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contact Email</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                              {...field}
                              type="email"
                              placeholder="security@yourcompany.com"
                              className="pl-10"
                              data-testid="input-contact-email"
                            />
                          </div>
                        </FormControl>
                        <FormDescription>
                          Displayed as the primary contact for security inquiries
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="logoUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Logo URL</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Image className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                              {...field}
                              placeholder="https://yourcompany.com/logo.png"
                              className="pl-10"
                              data-testid="input-logo-url"
                            />
                          </div>
                        </FormControl>
                        <FormDescription>
                          Recommended size: 200x50px, PNG or SVG format
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <Card data-testid="card-branding-colors">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Palette className="h-5 w-5" />
                    Color Scheme
                  </CardTitle>
                  <CardDescription>
                    Define your brand colors for the trust center theme
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="primaryColor"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Primary Color</FormLabel>
                          <FormControl>
                            <div className="flex gap-2">
                              <Input
                                type="color"
                                {...field}
                                className="w-14 h-10 p-1 cursor-pointer"
                                data-testid="input-primary-color"
                              />
                              <Input
                                value={field.value}
                                onChange={(e) => field.onChange(e.target.value)}
                                placeholder="#1E3A8A"
                                className="flex-1 font-mono"
                                data-testid="input-primary-color-hex"
                              />
                            </div>
                          </FormControl>
                          <FormDescription>Header and accent color</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="secondaryColor"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Secondary Color</FormLabel>
                          <FormControl>
                            <div className="flex gap-2">
                              <Input
                                type="color"
                                {...field}
                                className="w-14 h-10 p-1 cursor-pointer"
                                data-testid="input-secondary-color"
                              />
                              <Input
                                value={field.value}
                                onChange={(e) => field.onChange(e.target.value)}
                                placeholder="#3B82F6"
                                className="flex-1 font-mono"
                                data-testid="input-secondary-color-hex"
                              />
                            </div>
                          </FormControl>
                          <FormDescription>Supporting accent color</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-branding-domain">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe2 className="h-5 w-5" />
                    Custom Domain
                  </CardTitle>
                  <CardDescription>
                    Use your own domain for client trust centers (Platinum exclusive)
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="customDomain"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Custom Domain</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Globe2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                              {...field}
                              placeholder="trust.yourcompany.com"
                              className="pl-10"
                              data-testid="input-custom-domain"
                            />
                          </div>
                        </FormControl>
                        <FormDescription>
                          Point a CNAME record to trust.halogate.app
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {brandingConfig?.domainVerificationStatus && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                      {brandingConfig.domainVerificationStatus === "verified" ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                          <span className="text-sm text-green-600 dark:text-green-400">
                            Domain verified
                          </span>
                        </>
                      ) : brandingConfig.domainVerificationStatus === "pending" ? (
                        <>
                          <AlertCircle className="h-4 w-4 text-amber-500" />
                          <span className="text-sm text-amber-600 dark:text-amber-400">
                            Verification pending
                          </span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-4 w-4 text-red-500" />
                          <span className="text-sm text-red-600 dark:text-red-400">
                            Verification failed
                          </span>
                        </>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card data-testid="card-branding-content">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Type className="h-5 w-5" />
                    Content Customization
                  </CardTitle>
                  <CardDescription>
                    Customize header and footer text for trust centers
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="trustCenterHeader"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Trust Center Header</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            placeholder="Welcome to our security trust portal..."
                            rows={2}
                            data-testid="textarea-trust-header"
                          />
                        </FormControl>
                        <FormDescription>Displayed below the main header bar</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="trustCenterFooter"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Trust Center Footer</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            placeholder="For security inquiries, contact us..."
                            rows={2}
                            data-testid="textarea-trust-footer"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Separator />

                  <div className="flex items-center justify-between">
                    <FormField
                      control={form.control}
                      name="showPoweredBy"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 flex-1">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Show "Powered by" Badge</FormLabel>
                            <FormDescription>Display attribution in the footer</FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="switch-powered-by"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>

                  {watchedValues.showPoweredBy && (
                    <FormField
                      control={form.control}
                      name="poweredByText"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Powered By Text</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="Powered by Griot"
                              data-testid="input-powered-by-text"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  <Separator />

                  <FormField
                    control={form.control}
                    name="isActive"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Enable Branding</FormLabel>
                          <FormDescription>
                            Apply this branding to all your clients' trust centers
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-branding-active"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </CardContent>
                <CardFooter>
                  <Button
                    type="submit"
                    disabled={updateBrandingMutation.isPending}
                    className="w-full"
                    data-testid="button-save-branding"
                  >
                    {updateBrandingMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Save Branding Settings
                      </>
                    )}
                  </Button>
                </CardFooter>
              </Card>
            </form>
          </Form>

          <Card data-testid="card-branded-clients">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Clients Using Your Branding
              </CardTitle>
              <CardDescription>
                All your active clients will automatically display your branding on their trust
                centers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ClientsUsingBranding clients={clients} isLoading={clientsLoading} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="sticky top-4" data-testid="card-branding-preview">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Live Preview
              </CardTitle>
              <CardDescription>
                See how your branding will appear on client trust centers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <BrandingPreview
                companyName={watchedValues.companyName}
                logoUrl={watchedValues.logoUrl || ""}
                primaryColor={watchedValues.primaryColor}
                secondaryColor={watchedValues.secondaryColor}
                trustCenterHeader={watchedValues.trustCenterHeader || ""}
                trustCenterFooter={watchedValues.trustCenterFooter || ""}
                showPoweredBy={watchedValues.showPoweredBy}
                poweredByText={watchedValues.poweredByText || "Powered by Griot"}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
