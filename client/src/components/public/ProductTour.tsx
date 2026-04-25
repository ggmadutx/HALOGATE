import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  FileText,
  Shield,
  BarChart3,
  Bell,
  Users,
  Zap,
  Play,
  X,
  ExternalLink,
  Download,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface TourStep {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: React.ReactNode;
  benefits: string[];
  screenshot: string;
  demoData?: {
    metric?: string;
    value?: string;
    change?: string;
  };
  interactiveDemo?: React.ReactNode;
}

const tourSteps: TourStep[] = [
  {
    id: "dashboard",
    title: "Compliance Dashboard",
    description:
      "Get a real-time view of your compliance posture across MiCA, DORA, and Travel Rule requirements.",
    category: "Overview",
    icon: <BarChart3 className="h-6 w-6" />,
    benefits: [
      "See overall compliance score at a glance",
      "Track progress towards MiCA authorization",
      "Identify critical gaps requiring immediate attention",
      "Monitor upcoming deadlines and tasks",
    ],
    screenshot: "/tour/dashboard.png",
    demoData: {
      metric: "Overall Compliance Score",
      value: "78%",
      change: "+12% from last month",
    },
  },
  {
    id: "controls",
    title: "Control Library",
    description:
      "Access 300+ pre-built controls mapped to MiCA, DORA, Travel Rule, and other crypto regulations.",
    category: "Core Features",
    icon: <Shield className="h-6 w-6" />,
    benefits: [
      "Pre-mapped controls for MiCA Articles 64-87",
      "DORA ICT risk framework templates",
      "Automatic control updates when regulations change",
      "Customizable to your business model",
    ],
    screenshot: "/tour/controls.png",
    demoData: {
      metric: "Controls Satisfied",
      value: "120/154",
      change: "34 controls remaining",
    },
  },
  {
    id: "evidence",
    title: "Evidence Management",
    description:
      "Centralized vault for all compliance documentation with version control and audit trails.",
    category: "Core Features",
    icon: <FileText className="h-6 w-6" />,
    benefits: [
      "Automated evidence collection from integrations",
      "Blockchain-anchored timestamps for immutability",
      "Version control for all documents",
      "NCA-ready export in 1 click",
    ],
    screenshot: "/tour/evidence.png",
    demoData: {
      metric: "Evidence Items",
      value: "487",
      change: "32 added this week",
    },
  },
  {
    id: "incidents",
    title: "Incident Response",
    description:
      "DORA-compliant incident management with automated severity classification and 4-hour notification tracking.",
    category: "Automation",
    icon: <Bell className="h-6 w-6" />,
    benefits: [
      "AI-powered severity classification (major/significant/minor)",
      "4-hour countdown timer for major incidents",
      "Pre-filled NCA notification templates",
      "Post-incident review workflow",
    ],
    screenshot: "/tour/incidents.png",
    demoData: {
      metric: "Average Response Time",
      value: "23 minutes",
      change: "vs. 4-hour requirement",
    },
  },
  {
    id: "vendors",
    title: "Third-Party Risk",
    description:
      "Comprehensive vendor risk management with automated SOC 2 collection and contract tracking.",
    category: "Risk Management",
    icon: <Users className="h-6 w-6" />,
    benefits: [
      "Third-party risk register with criticality scoring",
      "Automated SOC 2 report collection and renewal tracking",
      "Contract clause verification (audit rights, exit plans)",
      "Sub-processor visibility",
    ],
    screenshot: "/tour/vendors.png",
    demoData: {
      metric: "Vendors Tracked",
      value: "24",
      change: "8 critical, 16 standard",
    },
  },
  {
    id: "automation",
    title: "Workflow Automation",
    description:
      "Automate repetitive compliance tasks and evidence collection with smart integrations.",
    category: "Automation",
    icon: <Zap className="h-6 w-6" />,
    benefits: [
      "Auto-collect logs from AWS, GCP, Azure",
      "Sync policies from Confluence, Notion, Google Docs",
      "Automated control testing and evidence generation",
      "Schedule recurring compliance tasks",
    ],
    screenshot: "/tour/automation.png",
    demoData: {
      metric: "Time Saved",
      value: "400+ hours",
      change: "per authorization cycle",
    },
  },
];

interface MockDashboardProps {
  step: TourStep;
}

function MockDashboard({ step }: MockDashboardProps) {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  if (step.id === "dashboard") {
    return (
      <div className="bg-gray-50 rounded-lg p-6 space-y-4">
        {/* Score Card */}
        <div
          className={cn(
            "bg-white rounded-lg p-6 border-2 transition-all cursor-pointer",
            hoveredCard === "score" ? "border-blue-500 shadow-lg scale-105" : "border-gray-200",
          )}
          onMouseEnter={() => setHoveredCard("score")}
          onMouseLeave={() => setHoveredCard(null)}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-gray-600">Overall Compliance Score</p>
              <p className="text-4xl font-bold text-blue-600">78%</p>
            </div>
            <div className="text-right">
              <Badge className="bg-green-100 text-green-700">+12% this month</Badge>
            </div>
          </div>
          <Progress value={78} className="h-2" />
        </div>

        {/* Category Breakdown */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { name: "MiCA Controls", value: 75, status: "good" },
            { name: "DORA ICT", value: 82, status: "excellent" },
            { name: "Travel Rule", value: 68, status: "warning" },
          ].map((category) => (
            <div
              key={category.name}
              className={cn(
                "bg-white rounded-lg p-4 border-2 transition-all cursor-pointer",
                hoveredCard === category.name ? "border-blue-500 shadow-lg" : "border-gray-200",
              )}
              onMouseEnter={() => setHoveredCard(category.name)}
              onMouseLeave={() => setHoveredCard(null)}
            >
              <p className="text-xs text-gray-600 mb-1">{category.name}</p>
              <p className="text-2xl font-bold">{category.value}%</p>
              <Progress value={category.value} className="h-1 mt-2" />
            </div>
          ))}
        </div>

        {/* Upcoming Tasks */}
        <div
          className={cn(
            "bg-white rounded-lg p-4 border-2 transition-all cursor-pointer",
            hoveredCard === "tasks" ? "border-blue-500 shadow-lg" : "border-gray-200",
          )}
          onMouseEnter={() => setHoveredCard("tasks")}
          onMouseLeave={() => setHoveredCard(null)}
        >
          <p className="font-medium mb-2">Upcoming Deadlines</p>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Penetration test due</span>
              <span className="text-orange-600 font-medium">14 days</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Policy review: ICT Risk Management</span>
              <span className="text-gray-600">21 days</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step.id === "controls") {
    return (
      <div className="bg-gray-50 rounded-lg p-6 space-y-3">
        {[
          { id: "MiCA-ICT-001", name: "Smart Contract Security Testing", status: "satisfied" },
          { id: "MiCA-ICT-004", name: "Access Control Management", status: "satisfied" },
          { id: "MiCA-ICT-006", name: "Transaction Security", status: "in_progress" },
          { id: "DORA-ICT-RMF-05", name: "ICT Third-Party Risk", status: "not_started" },
        ].map((control) => (
          <div
            key={control.id}
            className={cn(
              "bg-white rounded-lg p-4 border-2 transition-all cursor-pointer",
              hoveredCard === control.id ? "border-blue-500 shadow-lg" : "border-gray-200",
            )}
            onMouseEnter={() => setHoveredCard(control.id)}
            onMouseLeave={() => setHoveredCard(null)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {control.status === "satisfied" && (
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                )}
                {control.status === "in_progress" && (
                  <div className="h-5 w-5 rounded-full border-4 border-yellow-500 border-t-transparent animate-spin" />
                )}
                {control.status === "not_started" && (
                  <div className="h-5 w-5 rounded-full border-2 border-gray-300" />
                )}
                <div>
                  <p className="font-medium text-sm">{control.id}</p>
                  <p className="text-xs text-gray-600">{control.name}</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-gray-400" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (step.id === "evidence") {
    return (
      <div className="bg-gray-50 rounded-lg p-6 space-y-3">
        {[
          {
            name: "2025_Q4_Penetration_Test_Report.pdf",
            date: "2025-12-15",
            size: "2.4 MB",
            verified: true,
          },
          {
            name: "ICT_Risk_Management_Policy_v2.3.pdf",
            date: "2025-12-01",
            size: "1.1 MB",
            verified: true,
          },
          { name: "AWS_SOC2_Report_2025.pdf", date: "2025-11-20", size: "8.7 MB", verified: true },
          {
            name: "Incident_Response_Playbook_v1.5.pdf",
            date: "2025-11-10",
            size: "0.8 MB",
            verified: false,
          },
        ].map((doc) => (
          <div
            key={doc.name}
            className={cn(
              "bg-white rounded-lg p-4 border-2 transition-all cursor-pointer",
              hoveredCard === doc.name ? "border-blue-500 shadow-lg" : "border-gray-200",
            )}
            onMouseEnter={() => setHoveredCard(doc.name)}
            onMouseLeave={() => setHoveredCard(null)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FileText className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-medium text-sm">{doc.name}</p>
                  <p className="text-xs text-gray-600">
                    {doc.date} • {doc.size}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {doc.verified && (
                  <Badge className="bg-green-100 text-green-700 text-xs">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Verified
                  </Badge>
                )}
                <Download className="h-4 w-4 text-gray-400" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="bg-gray-50 rounded-lg p-8 flex items-center justify-center min-h-[300px]">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-4">
          {step.icon}
        </div>
        <p className="text-gray-600">Interactive demo for this feature</p>
        <p className="text-sm text-gray-500 mt-2">Available in full platform</p>
      </div>
    </div>
  );
}

interface ProductTourProps {
  onClose?: () => void;
}

export default function ProductTour({ onClose }: ProductTourProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

  const handleClose = () => {
    setIsOpen(false);
    onClose?.();
  };

  const step = tourSteps[currentStep];
  const progress = ((currentStep + 1) / tourSteps.length) * 100;

  const handleNext = () => {
    setCompletedSteps(new Set(completedSteps).add(currentStep));
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleJumpTo = (index: number) => {
    setCurrentStep(index);
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      data-testid="product-tour-modal"
    >
      <div className="bg-background rounded-lg shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col border">
        {/* Header */}
        <div className="border-b p-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
                {step.icon}
              </div>
              <div>
                <Badge variant="outline" className="mb-1">
                  {step.category}
                </Badge>
                <h2 className="text-2xl font-bold text-foreground">{step.title}</h2>
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClose}
            data-testid="button-close-tour"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Progress Bar */}
        <div className="px-6 pt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">
              Step {currentStep + 1} of {tourSteps.length}
            </span>
            <span className="text-sm font-medium text-primary">
              {Math.round(progress)}% Complete
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
            {/* Left Column: Description & Benefits */}
            <div className="space-y-6">
              <div>
                <p className="text-lg text-muted-foreground leading-relaxed">{step.description}</p>
              </div>

              {step.demoData && (
                <Card className="border-2 border-primary/20 bg-primary/5">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground mb-1">{step.demoData.metric}</p>
                      <p className="text-4xl font-bold text-primary mb-1">{step.demoData.value}</p>
                      <p className="text-sm text-green-600 dark:text-green-400">
                        {step.demoData.change}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div>
                <h3 className="font-semibold mb-3 flex items-center text-foreground">
                  <CheckCircle2 className="h-5 w-5 mr-2 text-green-600 dark:text-green-400" />
                  Key Benefits
                </h3>
                <ul className="space-y-2">
                  {step.benefits.map((benefit, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                      <span className="text-muted-foreground">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Step Navigation Dots */}
              <div className="pt-4">
                <p className="text-xs text-muted-foreground mb-2">Jump to step:</p>
                <div className="flex flex-wrap gap-2">
                  {tourSteps.map((s, index) => (
                    <button
                      key={s.id}
                      onClick={() => handleJumpTo(index)}
                      className={cn(
                        "w-10 h-10 rounded-full border-2 flex items-center justify-center text-xs font-medium transition-all",
                        index === currentStep
                          ? "border-primary bg-primary text-primary-foreground"
                          : completedSteps.has(index)
                            ? "border-green-600 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                            : "border-muted-foreground/30 bg-background text-muted-foreground hover:border-muted-foreground/50",
                      )}
                      title={s.title}
                      data-testid={`button-step-${index + 1}`}
                    >
                      {index + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Demo */}
            <div>
              <div className="sticky top-0">
                <div className="bg-muted rounded-lg p-2 mb-2">
                  <p className="text-xs text-center text-muted-foreground">Interactive Demo</p>
                </div>
                <MockDashboard step={step} />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t p-6 bg-muted/30">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 0}
              data-testid="button-previous-step"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Previous
            </Button>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => window.open("/request-demo", "_blank")}
                data-testid="button-book-demo-tour"
              >
                Book Live Demo
                <ExternalLink className="ml-2 h-4 w-4" />
              </Button>

              {currentStep === tourSteps.length - 1 ? (
                <Button
                  onClick={() => {
                    setCompletedSteps(new Set(completedSteps).add(currentStep));
                    handleClose();
                  }}
                  className="bg-primary hover:bg-primary/90"
                  data-testid="button-get-started-tour"
                >
                  Get Started Free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button onClick={handleNext} data-testid="button-next-step">
                  Next
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </div>
          </div>

          {currentStep === tourSteps.length - 1 && (
            <div className="mt-4 text-center">
              <p className="text-sm text-muted-foreground">
                Tour completed! Ready to streamline your compliance?
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
