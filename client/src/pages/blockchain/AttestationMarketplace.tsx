import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ShoppingCart,
  Award,
  Clock,
  DollarSign,
  Building2,
  Star,
  CheckCircle,
  Globe,
  Shield,
} from "lucide-react";

interface AttestationService {
  id: string;
  serviceName: string;
  description: string;
  category: string;
  pricing: {
    basePrice: number;
    currency: string;
    pricingModel: "fixed" | "hourly" | "project";
  };
  turnaroundDays: number;
  frameworks: string[];
  providerId: string;
  providerName: string;
  popularity: number;
}

interface AttestationProvider {
  id: string;
  name: string;
  description: string;
  rating: number;
  reviewCount: number;
  specializations: string[];
  jurisdictions: string[];
  certifications: string[];
  servicesCount: number;
  completedAttestations: number;
  verified: boolean;
}

interface MarketplaceStats {
  servicesAvailable: number;
  providers: number;
  avgPrice: number;
  avgTurnaround: number;
}

const pricingModelLabels = {
  fixed: "Fixed Price",
  hourly: "Per Hour",
  project: "Per Project",
};

function renderStars(rating: number) {
  return Array.from({ length: 5 }, (_, i) => (
    <Star
      key={i}
      className={`h-4 w-4 ${i < Math.round(rating) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`}
    />
  ));
}

export default function AttestationMarketplace() {
  const [activeTab, setActiveTab] = useState("services");

  const {
    data: servicesData,
    isLoading: isLoadingServices,
    isError: isErrorServices,
  } = useQuery<{
    attestations: AttestationService[];
    stats: MarketplaceStats;
  }>({
    queryKey: ["/api/marketplace/attestations"],
  });

  const {
    data: providersData,
    isLoading: isLoadingProviders,
    isError: isErrorProviders,
  } = useQuery<{
    providers: AttestationProvider[];
  }>({
    queryKey: ["/api/marketplace/providers"],
  });

  const stats = servicesData?.stats ?? {
    servicesAvailable: 0,
    providers: 0,
    avgPrice: 0,
    avgTurnaround: 0,
  };
  const services = servicesData?.attestations ?? [];
  const providers = providersData?.providers ?? [];

  return (
    <div className="space-y-6">
      {" "}
      <div data-testid="header-attestation-marketplace">
        {" "}
        <h1
          className="text-2xl font-semibold flex items-center gap-2"
          data-testid="title-attestation-marketplace"
        >
          {" "}
          <ShoppingCart className="h-8 w-8 text-primary" /> Attestation Services Marketplace
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="description-attestation-marketplace">
          Browse and compare attestation services from
        </p>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-services-available">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Services Available</p>{" "}
                <p className="text-3xl font-bold">{stats.servicesAvailable}</p>{" "}
              </div>{" "}
              <ShoppingCart className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-providers">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Providers</p>{" "}
                <p className="text-3xl font-bold">{stats.providers}</p>{" "}
              </div>{" "}
              <Award className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-avg-price">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Avg Price</p>{" "}
                <p className="text-3xl font-bold">${stats.avgPrice.toLocaleString()}</p>{" "}
              </div>{" "}
              <DollarSign className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-avg-turnaround">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Avg Turnaround</p>{" "}
                <p className="text-3xl font-bold">{stats.avgTurnaround} days</p>{" "}
              </div>{" "}
              <Clock className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <TabsList data-testid="tabs-marketplace">
          {" "}
          <TabsTrigger value="services" data-testid="tab-services">
            {" "}
            <ShoppingCart className="h-4 w-4 mr-2" /> Services
          </TabsTrigger>{" "}
          <TabsTrigger value="providers" data-testid="tab-providers">
            {" "}
            <Building2 className="h-4 w-4 mr-2" /> Providers
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="services" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Shield className="h-5 w-5" /> Attestation Services
              </CardTitle>{" "}
              <CardDescription>
                Available attestation and certification services
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingServices ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-36" />
                  ))}
                </div>
              ) : services.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <ShoppingCart className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No services available</p>{" "}
                  <p className="text-xs mt-1">Check back later for new attestation services</p>{" "}
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {services.map((service) => (
                      <div
                        key={service.id}
                        className="p-4 rounded-md border"
                        data-testid={`service-${service.id}`}
                      >
                        {" "}
                        <div className="flex items-start justify-between gap-2 mb-2">
                          {" "}
                          <div>
                            {" "}
                            <p className="font-medium">{service.serviceName}</p>{" "}
                            <p className="text-sm text-muted-foreground">
                              {service.providerName}
                            </p>{" "}
                          </div>{" "}
                          <Badge variant="outline">{service.category}</Badge>{" "}
                        </div>{" "}
                        <p className="text-sm text-muted-foreground mb-3">{service.description}</p>{" "}
                        <div className="flex flex-wrap gap-1 mb-3">
                          {" "}
                          {service.frameworks.map((framework, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {" "}
                              {framework}
                            </Badge>
                          ))}
                        </div>{" "}
                        <div className="flex items-center justify-between">
                          {" "}
                          <div className="flex items-center gap-4 text-sm">
                            {" "}
                            <span className="flex items-center gap-1 font-medium">
                              {" "}
                              <DollarSign className="h-4 w-4" /> {service.pricing.currency}{" "}
                              {service.pricing.basePrice.toLocaleString()}
                              <span className="text-muted-foreground font-normal">
                                {" "}
                                ({pricingModelLabels[service.pricing.pricingModel]})
                              </span>{" "}
                            </span>{" "}
                            <span className="flex items-center gap-1 text-muted-foreground">
                              {" "}
                              <Clock className="h-4 w-4" /> {service.turnaroundDays} days
                            </span>{" "}
                          </div>{" "}
                          <Button
                            size="sm"
                            data-testid={`button-request-${service.id}`}
                            onClick={() =>
                              window.open(
                                `mailto:sales@halogate.io?subject=Attestation%20Quote%20Request%20—%20${encodeURIComponent(service.name)}`,
                                "_blank",
                              )
                            }
                          >
                            {" "}
                            Request Quote
                          </Button>{" "}
                        </div>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </ScrollArea>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="providers" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Building2 className="h-5 w-5" /> Service Providers
              </CardTitle>{" "}
              <CardDescription>
                Verified attestation and compliance service providers
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingProviders ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-40" />
                  ))}
                </div>
              ) : providers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Building2 className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No providers available</p>{" "}
                  <p className="text-xs mt-1">Providers will appear here once registered</p>{" "}
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {providers.map((provider) => (
                      <div
                        key={provider.id}
                        className="p-4 rounded-md border"
                        data-testid={`provider-${provider.id}`}
                      >
                        {" "}
                        <div className="flex items-start justify-between gap-2 mb-2">
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <div className="p-2 rounded-md bg-muted">
                              {" "}
                              <Building2 className="h-5 w-5" />{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <div className="flex items-center gap-2">
                                {" "}
                                <p className="font-medium">{provider.name}</p>{" "}
                                {provider.verified && (
                                  <CheckCircle className="h-4 w-4 text-green-500" />
                                )}
                              </div>{" "}
                              <div className="flex items-center gap-1 mt-1">
                                {" "}
                                {renderStars(provider.rating)}
                                <span className="text-sm text-muted-foreground ml-2">
                                  {" "}
                                  ({provider.reviewCount} reviews)
                                </span>{" "}
                              </div>{" "}
                            </div>{" "}
                          </div>{" "}
                          <Badge variant="outline">{provider.servicesCount} services</Badge>{" "}
                        </div>{" "}
                        <p className="text-sm text-muted-foreground mb-3">{provider.description}</p>{" "}
                        <div className="flex flex-wrap gap-1 mb-2">
                          {" "}
                          {provider.specializations.map((spec, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {" "}
                              {spec}
                            </Badge>
                          ))}
                        </div>{" "}
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          {" "}
                          <span className="flex items-center gap-1">
                            {" "}
                            <Globe className="h-3 w-3" /> {provider.jurisdictions.length}{" "}
                            jurisdictions
                          </span>{" "}
                          <span className="flex items-center gap-1">
                            {" "}
                            <Award className="h-3 w-3" /> {provider.completedAttestations} completed
                          </span>{" "}
                        </div>{" "}
                        <div className="flex flex-wrap gap-1 mt-2">
                          {" "}
                          {provider.certifications.map((cert, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {" "}
                              {cert}
                            </Badge>
                          ))}
                        </div>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </ScrollArea>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
