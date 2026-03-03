import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  MapPin,
  BookOpen,
  Clock,
  Pill,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Users,
  Calendar,
  Shield,
  Zap,
  ExternalLink,
} from "lucide-react";

interface StateRequirement {
  state: string;
  recordRetention: {
    period: string;
    notes: string;
  };
  ceCredits: {
    dvmHours: number;
    rvtHours: number;
    renewalPeriod: string;
    specialRequirements: string[];
  };
  controlledSubstances: {
    pdmpRequired: boolean;
    pdmpQueryFrequency: string;
    separateLogging: string[];
    additionalRequirements: string[];
  };
  licenseRenewal: {
    frequency: string;
    fees: {
      dvm: number;
      rvt: number;
      facility: number;
    };
    processingTime: string;
    renewalUrl?: string;
  };
  importantNotes: string[];
}

const stateComplianceData: Record<string, StateRequirement> = {
  TX: {
    state: "Texas",
    recordRetention: {
      period: "Indefinite for active patients; 5 years after last treatment",
      notes: "Records must be legible and maintained in original or certified copy form. Veterinary Board may require longer retention.",
    },
    ceCredits: {
      dvmHours: 20,
      rvtHours: 10,
      renewalPeriod: "2 years",
      specialRequirements: [
        "2 hours in animal abuse recognition",
        "Courses must be from AVMA or approved providers",
      ],
    },
    controlledSubstances: {
      pdmpRequired: true,
      pdmpQueryFrequency: "Before dispensing controlled substances",
      separateLogging: ["Schedule II drugs"],
      additionalRequirements: [
        "DEA Form 106 for loss or theft",
        "Physical inventory count annually",
        "Reconciliation of use vs. dispensing",
        "Secure storage required (Schedule II separate safe)",
      ],
    },
    licenseRenewal: {
      frequency: "Every 2 years",
      fees: { dvm: 150, rvt: 75, facility: 250 },
      processingTime: "2-4 weeks",
      renewalUrl: "https://www.veterinary.texas.gov/",
    },
    importantNotes: [
      "PDMP queries must be performed and documented before dispensing any controlled substance",
      "Schedule II substances require separate detailed record keeping",
      "Animal abuse reporting is mandatory and a continuing education requirement",
      "Veterinarians must maintain records of all controlled substance transactions",
    ],
  },
  CA: {
    state: "California",
    recordRetention: {
      period: "7 years from last patient contact",
      notes: "Medical records must be maintained in a secure location accessible during business hours. Minors' records retained until age 18 + 1 year.",
    },
    ceCredits: {
      dvmHours: 36,
      rvtHours: 20,
      renewalPeriod: "2 years (cumulative)",
      specialRequirements: [
        "4 hours in pain management",
        "2 hours in veterinary law and ethics",
        "Approved provider course requirements vary",
      ],
    },
    controlledSubstances: {
      pdmpRequired: true,
      pdmpQueryFrequency: "Before dispensing or administering any controlled substance",
      separateLogging: ["Schedule II", "Schedule III"],
      additionalRequirements: [
        "California-specific CURES PDMP system registration",
        "Two-person verification for Schedule II dispensing recommended",
        "Annual inventory documentation",
        "Loss/theft reports to DEA and California Board",
        "Pharmacy-level record keeping requirements",
      ],
    },
    licenseRenewal: {
      frequency: "Every 2 years",
      fees: { dvm: 330, rvt: 155, facility: 200 },
      processingTime: "4-6 weeks",
      renewalUrl: "https://www.veterinary.ca.gov/",
    },
    importantNotes: [
      "California has strict opioid prescribing and dispensing requirements",
      "CURES (Controlled Substance Utilization Review and Evaluation System) is mandatory",
      "Veterinarians must counsel patients on opioid usage, risks, and alternatives",
      "Pain management education required for license renewal",
      "Board may require additional documentation for controlled substance handling",
    ],
  },
  FL: {
    state: "Florida",
    recordRetention: {
      period: "Minimum 5 years after treatment",
      notes: "Records must include diagnosis, treatment, and medication information. Electronic records acceptable with backup systems.",
    },
    ceCredits: {
      dvmHours: 30,
      rvtHours: 20,
      renewalPeriod: "3 years",
      specialRequirements: [
        "2 hours minimum in controlled substance management",
        "2 hours in veterinary law",
        "Courses from FL Board-approved providers only",
      ],
    },
    controlledSubstances: {
      pdmpRequired: true,
      pdmpQueryFrequency: "Prior to initial dispensing/prescribing",
      separateLogging: ["Schedule II drugs"],
      additionalRequirements: [
        "Florida PDMP registration and query documentation",
        "Controlled substance inventory audits quarterly",
        "Secure storage with limited access",
        "DEA Form 106 reporting within 1 business day of discovery",
        "Dispensing by DVM or RVT under veterinarian supervision",
      ],
    },
    licenseRenewal: {
      frequency: "Every 3 years",
      fees: { dvm: 300, rvt: 150, facility: 275 },
      processingTime: "3-5 weeks",
      renewalUrl: "https://flveterinaryboard.org/",
    },
    importantNotes: [
      "Florida has strict regulations on prescription and dispensing practices",
      "Board Rule 61G18 governs all controlled substance handling",
      "Veterinarians must consult PDMP before dispensing any opioids",
      "Written protocols for controlled substance handling required",
      "Annual training on controlled substance compliance recommended",
    ],
  },
  NY: {
    state: "New York",
    recordRetention: {
      period: "7 years minimum from last treatment date",
      notes: "Records of controlled substance use must be retained for 10 years minimum. Records must be available to DEA and state inspection.",
    },
    ceCredits: {
      dvmHours: 45,
      rvtHours: 24,
      renewalPeriod: "3 years",
      specialRequirements: [
        "Infection control education required",
        "Approved course providers list maintained by NY Veterinary Board",
        "Specific focus areas change annually",
      ],
    },
    controlledSubstances: {
      pdmpRequired: true,
      pdmpQueryFrequency: "Before initial dispensing and periodically thereafter",
      separateLogging: ["Schedule II", "Schedule III containing opioids"],
      additionalRequirements: [
        "New York State PDMP (Prescription Drug Monitoring Program) registration mandatory",
        "Separate locked storage for Schedule II drugs (separate from other schedules)",
        "Biennial physical count verification",
        "Loss or suspected loss must be reported to DEA and NY Board within 1 business day",
        "Written security plan required and updated annually",
      ],
    },
    licenseRenewal: {
      frequency: "Every 3 years",
      fees: { dvm: 350, rvt: 175, facility: 300 },
      processingTime: "4-6 weeks",
      renewalUrl: "https://www.op.nysed.gov/prof/vet/",
    },
    importantNotes: [
      "New York State veterinary board is part of the Department of Education",
      "Continuing education requirements are among the highest in the nation",
      "Controlled substance record retention (10 years) exceeds federal requirement",
      "Board conducts regular compliance audits of controlled substance handling",
      "Detailed written protocols for all staff handling controlled substances required",
    ],
  },
  PA: {
    state: "Pennsylvania",
    recordRetention: {
      period: "5 years from date of last professional service",
      notes: "Records must be accessible during business hours. Controlled substance records must be retained for 7 years.",
    },
    ceCredits: {
      dvmHours: 30,
      rvtHours: 16,
      renewalPeriod: "2 years",
      specialRequirements: [
        "2 hours in opioid education and disposal",
        "1 hour in animal welfare",
        "Approved continuing education providers through PA Veterinary Board",
      ],
    },
    controlledSubstances: {
      pdmpRequired: true,
      pdmpQueryFrequency: "Before initial dispensing/prescribing of controlled substances",
      separateLogging: ["Schedule II drugs"],
      additionalRequirements: [
        "Pennsylvania PDMP (PA-STOP) registration and query documentation",
        "Secure locked storage with access log",
        "Annual physical inventory verification",
        "Loss/theft must be reported to DEA and PA Board within 1 business day",
        "Staff authorized to handle controlled substances must be identified in records",
      ],
    },
    licenseRenewal: {
      frequency: "Every 2 years",
      fees: { dvm: 200, rvt: 100, facility: 225 },
      processingTime: "2-4 weeks",
      renewalUrl: "https://www.dos.pa.gov/Business/Professions/Pages/Veterinary.aspx",
    },
    importantNotes: [
      "Pennsylvania requires specific opioid disposal and education protocols",
      "PA-STOP program integration is mandatory for controlled substance dispensing",
      "Board enforces strict penalties for non-compliance with PDMP requirements",
      "Veterinarians must document all PDMP queries in patient records",
      "Annual review of controlled substance handling procedures recommended",
    ],
  },
};

const US_STATES = [
  { code: "TX", name: "Texas" },
  { code: "CA", name: "California" },
  { code: "FL", name: "Florida" },
  { code: "NY", name: "New York" },
  { code: "PA", name: "Pennsylvania" },
];

export function StateComplianceGuidance() {
  const [selectedState, setSelectedState] = useState<string>("TX");
  const requirement = stateComplianceData[selectedState];

  if (!requirement) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* State Selector */}
      <div className="flex items-end gap-4">
        <div className="flex-1">
          <label className="text-sm font-medium mb-2 block">Select State</label>
          <Select value={selectedState} onValueChange={setSelectedState}>
            <SelectTrigger data-testid="select-state-compliance" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {US_STATES.map((state) => (
                <SelectItem key={state.code} value={state.code}>
                  {state.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Important Notes Banner */}
      {requirement.importantNotes.length > 0 && (
        <Card className="bg-blue-500/10 border-blue-500/30">
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <AlertTriangle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="space-y-2 flex-1">
                <p className="font-semibold text-sm">Important Compliance Notes</p>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  {requirement.importantNotes.map((note, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="text-blue-400 flex-shrink-0">•</span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Tabs */}
      <Tabs defaultValue="ce-credits" className="w-full">
        <TabsList className="grid grid-cols-2 sm:grid-cols-4 w-full gap-1">
          <TabsTrigger value="ce-credits" className="flex items-center gap-2" data-testid="tab-ce-requirements">
            <BookOpen className="w-4 h-4" />
            <span className="hidden sm:inline">CE Credits</span>
          </TabsTrigger>
          <TabsTrigger value="retention" className="flex items-center gap-2" data-testid="tab-retention">
            <FileText className="w-4 h-4" />
            <span className="hidden sm:inline">Retention</span>
          </TabsTrigger>
          <TabsTrigger value="controlled" className="flex items-center gap-2" data-testid="tab-controlled">
            <Pill className="w-4 h-4" />
            <span className="hidden sm:inline">Controlled</span>
          </TabsTrigger>
          <TabsTrigger value="renewal" className="flex items-center gap-2" data-testid="tab-renewal">
            <Calendar className="w-4 h-4" />
            <span className="hidden sm:inline">Renewal</span>
          </TabsTrigger>
        </TabsList>

        {/* CE Credits Tab */}
        <TabsContent value="ce-credits">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                Continuing Education (CE) Requirements
              </CardTitle>
              <CardDescription>
                Mandatory continuing education hours for {requirement.state} license renewal
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* CE Overview */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="bg-card/50">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">DVM Requirements</p>
                        <p className="text-3xl font-bold">{requirement.ceCredits.dvmHours}</p>
                        <p className="text-xs text-muted-foreground mt-1">hours per renewal</p>
                      </div>
                      <Users className="w-8 h-8 text-primary opacity-60" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card/50">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">RVT Requirements</p>
                        <p className="text-3xl font-bold">{requirement.ceCredits.rvtHours}</p>
                        <p className="text-xs text-muted-foreground mt-1">hours per renewal</p>
                      </div>
                      <Users className="w-8 h-8 text-blue-400 opacity-60" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Renewal Period */}
              <div className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-orange-400" />
                  <span className="font-medium">Renewal Period</span>
                </div>
                <p className="text-lg font-semibold">{requirement.ceCredits.renewalPeriod}</p>
              </div>

              {/* Special Requirements */}
              {requirement.ceCredits.specialRequirements.length > 0 && (
                <div className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle className="w-5 h-5 text-yellow-400" />
                    <span className="font-medium">Special Requirements</span>
                  </div>
                  <ul className="space-y-2">
                    {requirement.ceCredits.specialRequirements.map((req, idx) => (
                      <li key={idx} className="flex gap-3">
                        <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                        <span className="text-sm">{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Record Retention Tab */}
        <TabsContent value="retention">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Record Retention Requirements
              </CardTitle>
              <CardDescription>
                Legal retention periods and standards for {requirement.state}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="border-l-4 border-primary p-4 bg-primary/5 rounded">
                <p className="font-semibold text-lg mb-2">{requirement.recordRetention.period}</p>
                <p className="text-sm text-muted-foreground">{requirement.recordRetention.notes}</p>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Record Management Requirements
                </h4>
                <ul className="space-y-2 text-sm">
                  <li className="flex gap-3">
                    <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>Records must be legible (original or certified copies)</span>
                  </li>
                  <li className="flex gap-3">
                    <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>Must include diagnosis, treatment, and medication information</span>
                  </li>
                  <li className="flex gap-3">
                    <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>Electronic records acceptable with backup systems</span>
                  </li>
                  <li className="flex gap-3">
                    <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>Records must be accessible during business hours for inspection</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Controlled Substances Tab */}
        <TabsContent value="controlled">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Pill className="w-5 h-5" />
                Controlled Substance Compliance
              </CardTitle>
              <CardDescription>
                PDMP and additional requirements for {requirement.state}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* PDMP Info */}
              <div className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    PDMP Requirements
                  </span>
                  <Badge variant={requirement.controlledSubstances.pdmpRequired ? "default" : "secondary"}>
                    {requirement.controlledSubstances.pdmpRequired ? "Required" : "Not Required"}
                  </Badge>
                </div>
                {requirement.controlledSubstances.pdmpRequired && (
                  <p className="text-sm text-muted-foreground">
                    Query Frequency: <span className="font-semibold">{requirement.controlledSubstances.pdmpQueryFrequency}</span>
                  </p>
                )}
              </div>

              {/* Separate Logging */}
              {requirement.controlledSubstances.separateLogging.length > 0 && (
                <div className="border rounded-lg p-4 space-y-3">
                  <span className="font-medium flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-orange-400" />
                    Separate Detailed Logging Required
                  </span>
                  <ul className="space-y-2">
                    {requirement.controlledSubstances.separateLogging.map((item, idx) => (
                      <li key={idx} className="flex gap-2 text-sm">
                        <Badge className="flex-shrink-0">{item}</Badge>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Additional Requirements */}
              {requirement.controlledSubstances.additionalRequirements.length > 0 && (
                <div className="border rounded-lg p-4 space-y-3">
                  <span className="font-medium flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Additional Requirements
                  </span>
                  <ul className="space-y-2">
                    {requirement.controlledSubstances.additionalRequirements.map((req, idx) => (
                      <li key={idx} className="flex gap-3 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* License Renewal Tab */}
        <TabsContent value="renewal">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                License Renewal Information
              </CardTitle>
              <CardDescription>
                Renewal frequency and fees for {requirement.state}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Renewal Frequency */}
              <div className="border rounded-lg p-4 space-y-3">
                <p className="text-sm text-muted-foreground">Renewal Frequency</p>
                <p className="text-2xl font-bold">{requirement.licenseRenewal.frequency}</p>
              </div>

              {/* Processing Time */}
              <div className="border rounded-lg p-4 space-y-3">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Expected Processing Time
                </p>
                <p className="text-lg font-semibold">{requirement.licenseRenewal.processingTime}</p>
              </div>

              {/* Fees */}
              <div className="space-y-3">
                <p className="font-semibold">Renewal Fees</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Card className="bg-card/50">
                    <CardContent className="pt-6">
                      <p className="text-sm text-muted-foreground mb-2">DVM License</p>
                      <p className="text-2xl font-bold">${requirement.licenseRenewal.fees.dvm}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-card/50">
                    <CardContent className="pt-6">
                      <p className="text-sm text-muted-foreground mb-2">RVT License</p>
                      <p className="text-2xl font-bold">${requirement.licenseRenewal.fees.rvt}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-card/50">
                    <CardContent className="pt-6">
                      <p className="text-sm text-muted-foreground mb-2">Facility Permit</p>
                      <p className="text-2xl font-bold">${requirement.licenseRenewal.fees.facility}</p>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Renewal URL */}
              {requirement.licenseRenewal.renewalUrl && (
                <div className="border rounded-lg p-4 space-y-3">
                  <p className="text-sm font-medium">Official Renewal Portal</p>
                  <a
                    href={requirement.licenseRenewal.renewalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-primary hover:underline text-sm"
                    data-testid="link-renewal-url"
                  >
                    {requirement.licenseRenewal.renewalUrl}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
