import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { AlertTriangle, Send, Loader2, ShieldAlert } from "lucide-react";

const ALERT_TYPES = [
  { value: "suspicious_transaction", label: "Suspicious Transaction" },
  { value: "smart_contract_vulnerability", label: "Smart Contract Vulnerability" },
  { value: "compliance_breach", label: "Compliance Breach" },
  { value: "network_anomaly", label: "Network Anomaly" },
];

const SEVERITY_OPTIONS = [
  { value: "critical", label: "Critical" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

const CHAIN_NETWORKS = [
  { value: "any", label: "Any / Not Specified" },
  { value: "ethereum", label: "Ethereum" },
  { value: "polygon", label: "Polygon" },
  { value: "arbitrum", label: "Arbitrum" },
  { value: "base", label: "Base" },
  { value: "optimism", label: "Optimism" },
  { value: "avalanche", label: "Avalanche" },
  { value: "bnb", label: "BNB Chain" },
  { value: "solana", label: "Solana" },
  { value: "bitcoin", label: "Bitcoin" },
];

export function OnChainIncidentCreator() {
  const [alertType, setAlertType] = useState("");
  const [severity, setSeverity] = useState("");
  const [description, setDescription] = useState("");
  const [chainNetwork, setChainNetwork] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const createIncidentMutation = useMutation({
    mutationFn: async (payload: {
      alertType: string;
      severity: string;
      description: string;
      chainNetwork?: string;
    }) => {
      return apiRequest("POST", "/api/incidents/from-onchain-alert", payload);
    },
    onSuccess: () => {
      toast({
        title: "Incident Created",
        description: "On-chain incident has been reported",
        action: (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLocation("/incidents")}
            data-testid="button-goto-incidents"
          >
            {" "}
            View Incidents
          </Button>
        ),
      });
      setAlertType("");
      setSeverity("");
      setDescription("");
      setChainNetwork("");
    },
    onError: () => {
      toast({
        title: "Failed to create incident",
        description: "Could not report the on-chain incident",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!alertType || !severity || !description.trim()) {
      toast({
        title: "Missing fields",
        description: "Please fill in alert type, severity, and description",
        variant: "destructive",
      });
      return;
    }
    createIncidentMutation.mutate({
      alertType,
      severity,
      description: description.trim(),
      ...(chainNetwork && chainNetwork !== "any" ? { chainNetwork } : {}),
    });
  };

  const isValid = alertType && severity && description.trim();

  return (
    <Card data-testid="card-onchain-incident-creator">
      {" "}
      <CardHeader className="pb-3">
        {" "}
        <CardTitle className="text-base flex items-center gap-2">
          {" "}
          <ShieldAlert className="h-5 w-5 text-primary" /> Report On-Chain Issue
        </CardTitle>{" "}
        <CardDescription>Create an incident from a blockchain</CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent className="space-y-4">
        {" "}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {" "}
          <div className="space-y-2">
            {" "}
            <Label htmlFor="alert-type">Alert Type</Label>{" "}
            <Select value={alertType} onValueChange={setAlertType}>
              {" "}
              <SelectTrigger data-testid="select-alert-type">
                {" "}
                <SelectValue placeholder="Select alert type" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                {ALERT_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {" "}
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>{" "}
            </Select>{" "}
          </div>{" "}
          <div className="space-y-2">
            {" "}
            <Label htmlFor="severity">Severity</Label>{" "}
            <Select value={severity} onValueChange={setSeverity}>
              {" "}
              <SelectTrigger data-testid="select-incident-severity">
                {" "}
                <SelectValue placeholder="Select severity" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                {SEVERITY_OPTIONS.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {" "}
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>{" "}
            </Select>{" "}
          </div>{" "}
        </div>{" "}
        <div className="space-y-2">
          {" "}
          <Label htmlFor="chain-network">Chain Network (optional)</Label>{" "}
          <Select value={chainNetwork} onValueChange={setChainNetwork}>
            {" "}
            <SelectTrigger data-testid="select-chain-network">
              {" "}
              <SelectValue placeholder="Select network" />{" "}
            </SelectTrigger>{" "}
            <SelectContent>
              {" "}
              {CHAIN_NETWORKS.map((n) => (
                <SelectItem key={n.value} value={n.value}>
                  {" "}
                  {n.label}
                </SelectItem>
              ))}
            </SelectContent>{" "}
          </Select>{" "}
        </div>{" "}
        <div className="space-y-2">
          {" "}
          <Label htmlFor="incident-description">Description</Label>{" "}
          <Textarea
            id="incident-description"
            placeholder="Describe the blockchain alert or issue..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="resize-none"
            rows={3}
            data-testid="textarea-incident-description"
          />{" "}
        </div>{" "}
        <Button
          onClick={handleSubmit}
          disabled={!isValid || createIncidentMutation.isPending}
          className="w-full sm:w-auto"
          data-testid="button-submit-incident"
        >
          {" "}
          {createIncidentMutation.isPending ? (
            <>
              {" "}
              <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Creating...
            </>
          ) : (
            <>
              {" "}
              <Send className="h-4 w-4 mr-2" /> Report Incident
            </>
          )}
        </Button>{" "}
      </CardContent>{" "}
    </Card>
  );
}
