import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Clock, 
  FileText, 
  Shield,
  CheckCircle2,
  AlertTriangle,
  Download,
  Send,
  Archive,
  Trash2,
  Edit,
  PawPrint,
  Heart,
  Activity,
  Syringe,
  Pill,
  Stethoscope,
  Camera,
  FileWarning,
  History,
  Lock,
  Eye,
  MessageSquare,
  CreditCard,
  ArrowLeft,
  ChevronRight
} from "lucide-react";

// Types
interface Patient {
  id: string;
  name: string;
  species: string;
  breed: string;
  age: string;
  sex: string;
  weight: string;
  microchipId?: string;
  color: string;
  status: "active" | "deceased" | "transferred";
  lastVisit: string;
  vaccinations: { name: string; date: string; dueDate: string }[];
}

interface Visit {
  id: string;
  date: string;
  reason: string;
  veterinarian: string;
  diagnosis: string;
  treatment: string;
  medications: string[];
  cost: number;
  notes: string;
}

interface ConsentRecord {
  id: string;
  type: string;
  grantedDate: string;
  status: "active" | "withdrawn";
  method: string;
}

interface DSARHistory {
  id: string;
  requestDate: string;
  type: string;
  status: "completed" | "pending" | "denied";
  completedDate?: string;
  respondedBy?: string;
}

interface CommunicationLog {
  id: string;
  date: string;
  type: "email" | "sms" | "phone" | "mail";
  subject: string;
  status: "sent" | "delivered" | "failed";
}

// Mock data for a specific client
const mockClient = {
  id: "client-001",
  name: "Sarah Johnson",
  email: "sarah.johnson@email.com",
  phone: "(512) 555-0123",
  address: "1234 Oak Street, Austin, TX 78701",
  dateOfBirth: "1985-03-15",
  createdDate: "2019-06-01",
  lastVisit: "2024-03-10",
  status: "active" as const,
  preferredContact: "email",
  emergencyContact: "Mike Johnson (512) 555-0456",
  paymentMethod: "Visa ending in 4242",
  balance: 0,
  totalSpent: 4580.00,
  notes: "Prefers morning appointments. Allergic to latex - use nitrile gloves."
};

const mockPatients: Patient[] = [
  {
    id: "pet-001",
    name: "Max",
    species: "Canine",
    breed: "Golden Retriever",
    age: "5 years",
    sex: "Male (Neutered)",
    weight: "72 lbs",
    microchipId: "985112000456789",
    color: "Golden",
    status: "active",
    lastVisit: "2024-03-10",
    vaccinations: [
      { name: "Rabies", date: "2023-03-15", dueDate: "2026-03-15" },
      { name: "DHPP", date: "2024-01-10", dueDate: "2025-01-10" },
      { name: "Bordetella", date: "2024-02-20", dueDate: "2024-08-20" }
    ]
  },
  {
    id: "pet-002",
    name: "Luna",
    species: "Feline",
    breed: "Domestic Shorthair",
    age: "3 years",
    sex: "Female (Spayed)",
    weight: "9 lbs",
    microchipId: "985112000789456",
    color: "Tabby",
    status: "active",
    lastVisit: "2024-02-15",
    vaccinations: [
      { name: "Rabies", date: "2023-08-20", dueDate: "2024-08-20" },
      { name: "FVRCP", date: "2024-02-15", dueDate: "2025-02-15" }
    ]
  }
];

const mockVisits: Visit[] = [
  {
    id: "visit-001",
    date: "2024-03-10",
    reason: "Annual Wellness Exam",
    veterinarian: "Dr. Jennifer Smith",
    diagnosis: "Healthy, mild dental tartar",
    treatment: "Physical exam, dental cleaning recommended",
    medications: [],
    cost: 125.00,
    notes: "Weight stable. Recommend dental cleaning within 6 months."
  },
  {
    id: "visit-002",
    date: "2024-01-10",
    reason: "Vaccination Update",
    veterinarian: "Dr. Andrew Johnson",
    diagnosis: "Healthy",
    treatment: "DHPP booster administered",
    medications: ["DHPP Vaccine"],
    cost: 85.00,
    notes: "No adverse reactions. Schedule rabies booster for 2026."
  },
  {
    id: "visit-003",
    date: "2023-11-05",
    reason: "Limping - left front leg",
    veterinarian: "Dr. Jennifer Smith",
    diagnosis: "Minor soft tissue strain",
    treatment: "Rest, NSAIDs for 7 days",
    medications: ["Carprofen 75mg - 14 tablets"],
    cost: 210.00,
    notes: "Follow up if not improved in 1 week. X-rays if worsens."
  }
];

const mockConsents: ConsentRecord[] = [
  {
    id: "consent-001",
    type: "Marketing Communications",
    grantedDate: "2019-06-01",
    status: "active",
    method: "Written form at registration"
  },
  {
    id: "consent-002",
    type: "SMS Appointment Reminders",
    grantedDate: "2019-06-01",
    status: "active",
    method: "Written form at registration"
  },
  {
    id: "consent-003",
    type: "Email Vaccination Reminders",
    grantedDate: "2019-06-01",
    status: "active",
    method: "Written form at registration"
  },
  {
    id: "consent-004",
    type: "Third-Party Lab Data Sharing",
    grantedDate: "2023-01-15",
    status: "active",
    method: "Digital signature - treatment consent"
  }
];

const mockDSARHistory: DSARHistory[] = [
  {
    id: "dsar-001",
    requestDate: "2023-08-15",
    type: "Data Export",
    status: "completed",
    completedDate: "2023-08-18",
    respondedBy: "Mary Kennedy"
  }
];

const mockCommunications: CommunicationLog[] = [
  {
    id: "comm-001",
    date: "2024-03-08",
    type: "sms",
    subject: "Appointment Reminder - Max wellness exam",
    status: "delivered"
  },
  {
    id: "comm-002",
    date: "2024-02-01",
    type: "email",
    subject: "Vaccination Due Reminder - Luna",
    status: "delivered"
  },
  {
    id: "comm-003",
    date: "2024-01-15",
    type: "email",
    subject: "Invoice #2024-0089",
    status: "delivered"
  }
];

export default function ClientRecordDetail() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const { clientId } = useParams();
  const [activeTab, setActiveTab] = useState("overview");
  const [showDSARDialog, setShowDSARDialog] = useState(false);
  const [showArchiveDialog, setShowArchiveDialog] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  const client = mockClient;

  // Calculate retention info
  const lastVisitDate = new Date(client.lastVisit);
  const retentionEndDate = new Date(lastVisitDate);
  retentionEndDate.setFullYear(retentionEndDate.getFullYear() + 5);
  const daysUntilRetention = Math.ceil((retentionEndDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  const handleInitiateDSAR = (type: string) => {
    setShowDSARDialog(false);
    toast({
      title: "DSAR Initiated",
      description: `${type} request has been queued for processing.`,
    });
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Back Navigation */}
        <Button 
          variant="ghost" 
          onClick={() => navigate("/dashboard")}
          className="mb-4"
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>

        {/* Client Header */}
        <Card className="bg-card/50 backdrop-blur">
          <CardContent className="pt-6">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
                  <User className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-bold">{client.name}</h1>
                    <Badge className="bg-green-500/20 text-green-400">Active Client</Badge>
                  </div>
                  <p className="text-muted-foreground">Client since {new Date(client.createdDate).toLocaleDateString()}</p>
                  <div className="flex flex-wrap items-center gap-4 mt-2 text-sm">
                    <span className="flex items-center gap-1">
                      <Mail className="w-4 h-4" />
                      {client.email}
                    </span>
                    <span className="flex items-center gap-1">
                      <Phone className="w-4 h-4" />
                      {client.phone}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {client.address}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setShowDSARDialog(true)} data-testid="button-dsar">
                  <FileWarning className="w-4 h-4 mr-2" />
                  Process DSAR
                </Button>
                <Button variant="outline" size="sm" data-testid="button-export" onClick={() => { const blob = new Blob(["Client Record Export\n\nGenerated: " + new Date().toISOString()], { type: "text/plain" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "client-records-export.txt"; a.click(); URL.revokeObjectURL(url); }}>
                  <Download className="w-4 h-4 mr-2" />
                  Export Records
                </Button>
                <Button variant="outline" size="sm" onClick={() => setShowArchiveDialog(true)} data-testid="button-archive">
                  <Archive className="w-4 h-4 mr-2" />
                  Archive
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-card/50 backdrop-blur">
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Patients</p>
                  <p className="text-2xl font-bold">{mockPatients.length}</p>
                </div>
                <PawPrint className="w-6 h-6 text-primary opacity-80" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card/50 backdrop-blur">
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Visits</p>
                  <p className="text-2xl font-bold">{mockVisits.length}</p>
                </div>
                <Stethoscope className="w-6 h-6 text-blue-400 opacity-80" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card/50 backdrop-blur">
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Last Visit</p>
                  <p className="text-lg font-bold">{new Date(client.lastVisit).toLocaleDateString()}</p>
                </div>
                <Calendar className="w-6 h-6 text-green-400 opacity-80" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card/50 backdrop-blur">
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Retention Until</p>
                  <p className="text-lg font-bold">{retentionEndDate.toLocaleDateString()}</p>
                </div>
                <Clock className="w-6 h-6 text-yellow-400 opacity-80" />
              </div>
              <p className="text-xs text-muted-foreground mt-1">{daysUntilRetention} days</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid grid-cols-6 w-full max-w-3xl">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="patients" data-testid="tab-patients">Patients</TabsTrigger>
            <TabsTrigger value="visits" data-testid="tab-visits">Visits</TabsTrigger>
            <TabsTrigger value="consents" data-testid="tab-consents">Consents</TabsTrigger>
            <TabsTrigger value="communications" data-testid="tab-communications">Comms</TabsTrigger>
            <TabsTrigger value="compliance" data-testid="tab-compliance">Compliance</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Client Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Email</span>
                    <span>{client.email}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Phone</span>
                    <span>{client.phone}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Address</span>
                    <span className="text-right">{client.address}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Preferred Contact</span>
                    <span className="capitalize">{client.preferredContact}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Emergency Contact</span>
                    <span>{client.emergencyContact}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Account Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Client Since</span>
                    <span>{new Date(client.createdDate).toLocaleDateString()}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Payment Method</span>
                    <span className="flex items-center gap-1">
                      <CreditCard className="w-4 h-4" />
                      {client.paymentMethod}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Current Balance</span>
                    <span className={client.balance > 0 ? "text-red-400" : "text-green-400"}>
                      ${client.balance.toFixed(2)}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Lifetime Spend</span>
                    <span className="font-medium">${client.totalSpent.toFixed(2)}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {client.notes && (
              <Card className="bg-yellow-500/10 border-yellow-500/30">
                <CardContent className="py-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-yellow-400 mt-0.5" />
                    <div>
                      <p className="font-medium">Important Notes</p>
                      <p className="text-sm text-muted-foreground">{client.notes}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Patients Tab */}
          <TabsContent value="patients" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              {mockPatients.map((patient) => (
                <Card key={patient.id} className="hover-elevate cursor-pointer" onClick={() => setSelectedPatient(patient)}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                          <PawPrint className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{patient.name}</CardTitle>
                          <CardDescription>{patient.breed}</CardDescription>
                        </div>
                      </div>
                      <Badge className={patient.status === "active" ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"}>
                        {patient.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-muted-foreground">Species:</span> {patient.species}
                      </div>
                      <div>
                        <span className="text-muted-foreground">Age:</span> {patient.age}
                      </div>
                      <div>
                        <span className="text-muted-foreground">Sex:</span> {patient.sex}
                      </div>
                      <div>
                        <span className="text-muted-foreground">Weight:</span> {patient.weight}
                      </div>
                      {patient.microchipId && (
                        <div className="col-span-2">
                          <span className="text-muted-foreground">Microchip:</span>{" "}
                          <span className="font-mono text-xs">{patient.microchipId}</span>
                        </div>
                      )}
                    </div>
                    
                    <Separator className="my-3" />
                    
                    <div>
                      <p className="text-sm font-medium mb-2">Vaccinations</p>
                      <div className="space-y-1">
                        {patient.vaccinations.map((vax, idx) => {
                          const dueDate = new Date(vax.dueDate);
                          const isOverdue = dueDate < new Date();
                          const isDueSoon = !isOverdue && dueDate < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
                          
                          return (
                            <div key={idx} className="flex items-center justify-between text-sm">
                              <span>{vax.name}</span>
                              <span className={`text-xs ${isOverdue ? 'text-red-400' : isDueSoon ? 'text-yellow-400' : 'text-muted-foreground'}`}>
                                Due: {new Date(vax.dueDate).toLocaleDateString()}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Visits Tab */}
          <TabsContent value="visits" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Visit History</CardTitle>
                <CardDescription>Complete medical visit records</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockVisits.map((visit) => (
                    <Card key={visit.id} className="bg-card/30">
                      <CardContent className="p-4">
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Calendar className="w-4 h-4 text-muted-foreground" />
                              <span className="font-medium">{new Date(visit.date).toLocaleDateString()}</span>
                              <Badge variant="outline">{visit.reason}</Badge>
                            </div>
                            
                            <div className="grid md:grid-cols-2 gap-4 text-sm">
                              <div>
                                <p className="text-muted-foreground">Veterinarian</p>
                                <p>{visit.veterinarian}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Diagnosis</p>
                                <p>{visit.diagnosis}</p>
                              </div>
                              <div className="md:col-span-2">
                                <p className="text-muted-foreground">Treatment</p>
                                <p>{visit.treatment}</p>
                              </div>
                              {visit.medications.length > 0 && (
                                <div className="md:col-span-2">
                                  <p className="text-muted-foreground">Medications</p>
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {visit.medications.map((med, idx) => (
                                      <Badge key={idx} variant="secondary" className="text-xs">
                                        <Pill className="w-3 h-3 mr-1" />
                                        {med}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                            
                            {visit.notes && (
                              <p className="text-sm text-muted-foreground mt-2 pt-2 border-t">
                                <strong>Notes:</strong> {visit.notes}
                              </p>
                            )}
                          </div>
                          
                          <div className="text-right">
                            <p className="font-bold text-lg">${visit.cost.toFixed(2)}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Consents Tab */}
          <TabsContent value="consents" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Consent Records</CardTitle>
                <CardDescription>Data processing and communication consents</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockConsents.map((consent) => (
                    <div key={consent.id} className="flex items-center justify-between p-3 bg-card/30 rounded-lg">
                      <div className="flex items-center gap-3">
                        {consent.status === "active" ? (
                          <CheckCircle2 className="w-5 h-5 text-green-400" />
                        ) : (
                          <AlertTriangle className="w-5 h-5 text-yellow-400" />
                        )}
                        <div>
                          <p className="font-medium">{consent.type}</p>
                          <p className="text-sm text-muted-foreground">
                            {consent.method} • {new Date(consent.grantedDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Badge className={consent.status === "active" ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}>
                        {consent.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Communications Tab */}
          <TabsContent value="communications" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Communication History</CardTitle>
                <CardDescription>All client communications for audit trail</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockCommunications.map((comm) => (
                    <div key={comm.id} className="flex items-center justify-between p-3 bg-card/30 rounded-lg">
                      <div className="flex items-center gap-3">
                        {comm.type === "email" && <Mail className="w-5 h-5 text-blue-400" />}
                        {comm.type === "sms" && <MessageSquare className="w-5 h-5 text-green-400" />}
                        {comm.type === "phone" && <Phone className="w-5 h-5 text-yellow-400" />}
                        <div>
                          <p className="font-medium">{comm.subject}</p>
                          <p className="text-sm text-muted-foreground">
                            {comm.type.toUpperCase()} • {new Date(comm.date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Badge className={comm.status === "delivered" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}>
                        {comm.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Compliance Tab */}
          <TabsContent value="compliance" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Data Retention Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Last Visit</span>
                    <span>{new Date(client.lastVisit).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Retention Period</span>
                    <span>5 years (State requirement)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Earliest Archive Date</span>
                    <span>{retentionEndDate.toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Days Remaining</span>
                    <span className="font-bold">{daysUntilRetention}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">DSAR History</CardTitle>
                </CardHeader>
                <CardContent>
                  {mockDSARHistory.length > 0 ? (
                    <div className="space-y-3">
                      {mockDSARHistory.map((dsar) => (
                        <div key={dsar.id} className="flex items-center justify-between p-3 bg-card/30 rounded-lg">
                          <div>
                            <p className="font-medium">{dsar.type}</p>
                            <p className="text-sm text-muted-foreground">
                              Requested: {new Date(dsar.requestDate).toLocaleDateString()}
                            </p>
                          </div>
                          <Badge className="bg-green-500/20 text-green-400">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            {dsar.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-center py-4">No DSAR requests on record</p>
                  )}
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Data Privacy Compliance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-green-500/10 rounded-lg border border-green-500/30">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-400" />
                      <span>All required consents on file</span>
                    </div>
                    <Badge className="bg-green-500/20 text-green-400">Compliant</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-green-500/10 rounded-lg border border-green-500/30">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-400" />
                      <span>Records within retention period</span>
                    </div>
                    <Badge className="bg-green-500/20 text-green-400">Compliant</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-green-500/10 rounded-lg border border-green-500/30">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-400" />
                      <span>No pending DSAR requests</span>
                    </div>
                    <Badge className="bg-green-500/20 text-green-400">Compliant</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* DSAR Dialog */}
        <Dialog open={showDSARDialog} onOpenChange={setShowDSARDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Process Data Subject Access Request</DialogTitle>
              <DialogDescription>
                Select the type of DSAR to process for {client.name}
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4">
              <Card 
                className="hover-elevate cursor-pointer p-4" 
                onClick={() => handleInitiateDSAR("Data Export")}
              >
                <Download className="w-8 h-8 text-primary mb-2" />
                <p className="font-medium">Data Export</p>
                <p className="text-sm text-muted-foreground">Export all client data</p>
              </Card>
              <Card 
                className="hover-elevate cursor-pointer p-4" 
                onClick={() => handleInitiateDSAR("Data Deletion")}
              >
                <Trash2 className="w-8 h-8 text-red-400 mb-2" />
                <p className="font-medium">Data Deletion</p>
                <p className="text-sm text-muted-foreground">Request data erasure</p>
              </Card>
              <Card 
                className="hover-elevate cursor-pointer p-4" 
                onClick={() => handleInitiateDSAR("Data Correction")}
              >
                <Edit className="w-8 h-8 text-yellow-400 mb-2" />
                <p className="font-medium">Data Correction</p>
                <p className="text-sm text-muted-foreground">Update incorrect data</p>
              </Card>
              <Card 
                className="hover-elevate cursor-pointer p-4" 
                onClick={() => handleInitiateDSAR("Processing Restriction")}
              >
                <Lock className="w-8 h-8 text-blue-400 mb-2" />
                <p className="font-medium">Restrict Processing</p>
                <p className="text-sm text-muted-foreground">Limit data usage</p>
              </Card>
            </div>
          </DialogContent>
        </Dialog>

        {/* Archive Dialog */}
        <Dialog open={showArchiveDialog} onOpenChange={setShowArchiveDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Archive Client Records</DialogTitle>
              <DialogDescription>
                This will archive all records for {client.name}. Records will be retained per policy but removed from active view.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-yellow-400 mt-0.5" />
                  <div>
                    <p className="font-medium">Retention Notice</p>
                    <p className="text-sm text-muted-foreground">
                      Records must be retained until {retentionEndDate.toLocaleDateString()} per state requirements.
                      Archiving will move records to cold storage but not delete them.
                    </p>
                  </div>
                </div>
              </div>
              
              <div>
                <Label>Reason for Archive</Label>
                <Select>
                  <SelectTrigger data-testid="select-archive-reason">
                    <SelectValue placeholder="Select reason" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="inactive">Client Inactive</SelectItem>
                    <SelectItem value="transferred">Transferred to Another Practice</SelectItem>
                    <SelectItem value="deceased">Patient(s) Deceased</SelectItem>
                    <SelectItem value="request">Client Request</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>Send Pre-Archive Notification?</Label>
                <Select>
                  <SelectTrigger data-testid="select-notification">
                    <SelectValue placeholder="Select option" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="yes">Yes, notify client by email</SelectItem>
                    <SelectItem value="no">No notification needed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowArchiveDialog(false)}>Cancel</Button>
              <Button 
                onClick={() => {
                  setShowArchiveDialog(false);
                  toast({
                    title: "Archive Scheduled",
                    description: "Client records have been scheduled for archival.",
                  });
                }}
                data-testid="button-confirm-archive"
              >
                Archive Records
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
