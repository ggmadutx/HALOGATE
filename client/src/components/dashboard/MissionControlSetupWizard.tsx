/**
 * Mission Control Setup Wizard
 *
 * Lightweight 5-step wizard for initial mission control configuration
 * Steps:
 * 1. Welcome
 * 2. Customize Domains
 * 3. Pin Favorites
 * 4. Enable Notifications
 * 5. Complete
 */

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Rocket, Sparkles, Star, Bell, CheckCircle2, ChevronRight, ChevronLeft } from "lucide-react";
import { featureRegistry, type FeatureDomain } from "@/lib/featureRegistry";

interface SetupWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (preferences: WizardPreferences) => void;
}

interface WizardPreferences {
  expandedDomains: string[];
  pinnedFeatures: string[];
  notificationsEnabled: boolean;
}

const DOMAIN_INFO = {
  blockchain_web3: {
    name: "Blockchain & Web3",
    description: "Travel Rule, VASP licensing, smart contract security, wallet monitoring",
    icon: "🔗",
  },
  program_core: {
    name: "Program Core",
    description: "DSARs, policies, privacy notices, consent management",
    icon: "🛡️",
  },
  automation_intelligence: {
    name: "Automation & Intelligence",
    description: "AI Copilot, workflows, playbooks, automated responses",
    icon: "🤖",
  },
  governance_evidence: {
    name: "Governance & Evidence",
    description: "Audit readiness, controls, evidence collection, RCSA",
    icon: "📋",
  },
};

export function MissionControlSetupWizard({ isOpen, onClose, onComplete }: SetupWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [expandedDomains, setExpandedDomains] = useState<string[]>(["blockchain_web3"]);
  const [pinnedFeatures, setPinnedFeatures] = useState<string[]>([]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const totalSteps = 5;

  const handleNext = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    onComplete({
      expandedDomains,
      pinnedFeatures,
      notificationsEnabled,
    });
  };

  const toggleDomain = (domain: string) => {
    setExpandedDomains(prev =>
      prev.includes(domain)
        ? prev.filter(d => d !== domain)
        : [...prev, domain]
    );
  };

  const toggleFeature = (featureId: string) => {
    setPinnedFeatures(prev =>
      prev.includes(featureId)
        ? prev.filter(f => f !== featureId)
        : [...prev, featureId]
    );
  };

  const popularFeatures = featureRegistry.slice(0, 8);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Rocket className="h-5 w-5 text-primary" />
            Setup Mission Control
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            Step {currentStep + 1} of {totalSteps}
          </p>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Progress Bar */}
          <div className="flex gap-2">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  "h-2 flex-1 rounded-full transition-colors",
                  i <= currentStep ? "bg-primary" : "bg-muted"
                )}
              />
            ))}
          </div>

          {/* Step Content */}
          {currentStep === 0 && <WelcomeStep />}
          {currentStep === 1 && (
            <CustomizeDomainsStep
              expandedDomains={expandedDomains}
              onToggleDomain={toggleDomain}
            />
          )}
          {currentStep === 2 && (
            <PinFavoritesStep
              pinnedFeatures={pinnedFeatures}
              popularFeatures={popularFeatures}
              onToggleFeature={toggleFeature}
            />
          )}
          {currentStep === 3 && (
            <EnableNotificationsStep
              enabled={notificationsEnabled}
              onToggle={setNotificationsEnabled}
            />
          )}
          {currentStep === 4 && (
            <CompleteStep
              preferences={{ expandedDomains, pinnedFeatures, notificationsEnabled }}
            />
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-4">
            <Button
              variant="outline"
              onClick={handlePrev}
              disabled={currentStep === 0}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>
            <Button onClick={handleNext}>
              {currentStep === totalSteps - 1 ? (
                <>
                  Complete Setup
                  <CheckCircle2 className="h-4 w-4 ml-1" />
                </>
              ) : (
                <>
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function WelcomeStep() {
  return (
    <div className="text-center space-y-4 py-8">
      <div className="flex justify-center">
        <div className="rounded-full bg-primary/10 p-6">
          <Sparkles className="h-12 w-12 text-primary" />
        </div>
      </div>
      <h2 className="text-2xl font-bold">Welcome to Mission Control!</h2>
      <p className="text-muted-foreground max-w-md mx-auto">
        Let's personalize your experience in just a few quick steps. You can always change these settings later.
      </p>
      <div className="grid grid-cols-2 gap-4 pt-4 max-w-md mx-auto text-sm">
        <div className="flex items-start gap-2">
          <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
          <span>Customize your workspace</span>
        </div>
        <div className="flex items-start gap-2">
          <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
          <span>Pin favorite features</span>
        </div>
        <div className="flex items-start gap-2">
          <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
          <span>Set up notifications</span>
        </div>
        <div className="flex items-start gap-2">
          <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
          <span>Takes less than 2 minutes</span>
        </div>
      </div>
    </div>
  );
}

function CustomizeDomainsStep({
  expandedDomains,
  onToggleDomain,
}: {
  expandedDomains: string[];
  onToggleDomain: (domain: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold">Customize Your Domains</h3>
        <p className="text-sm text-muted-foreground">
          Select which domains you'd like expanded by default. You can always change this later.
        </p>
      </div>
      <div className="space-y-2">
        {Object.entries(DOMAIN_INFO).map(([key, info]) => (
          <button
            key={key}
            onClick={() => onToggleDomain(key)}
            className={cn(
              "w-full text-left p-4 rounded-lg border-2 transition-all",
              expandedDomains.includes(key)
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50"
            )}
          >
            <div className="flex items-start gap-3">
              <div className="text-2xl">{info.icon}</div>
              <div className="flex-1">
                <div className="font-medium">{info.name}</div>
                <div className="text-sm text-muted-foreground">{info.description}</div>
              </div>
              {expandedDomains.includes(key) && (
                <CheckCircle2 className="h-5 w-5 text-primary" />
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function PinFavoritesStep({
  pinnedFeatures,
  popularFeatures,
  onToggleFeature,
}: {
  pinnedFeatures: string[];
  popularFeatures: any[];
  onToggleFeature: (featureId: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold">Pin Your Favorites</h3>
        <p className="text-sm text-muted-foreground">
          Select features you use frequently for quick access. Here are some popular choices:
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {popularFeatures.map((feature) => (
          <button
            key={feature.id}
            onClick={() => onToggleFeature(feature.id)}
            className={cn(
              "p-3 rounded-lg border-2 transition-all text-left",
              pinnedFeatures.includes(feature.id)
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50"
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-medium text-sm">{feature.title}</div>
                <div className="text-xs text-muted-foreground line-clamp-2">{feature.description}</div>
              </div>
              {pinnedFeatures.includes(feature.id) && (
                <Star className="h-4 w-4 text-primary fill-primary flex-shrink-0" />
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function EnableNotificationsStep({
  enabled,
  onToggle,
}: {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
}) {
  return (
    <div className="space-y-4 py-4">
      <div className="text-center">
        <div className="flex justify-center mb-4">
          <div className="rounded-full bg-primary/10 p-6">
            <Bell className="h-12 w-12 text-primary" />
          </div>
        </div>
        <h3 className="text-lg font-semibold">Enable Smart Notifications</h3>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Get notified about critical items like overdue DSARs, approaching audit deadlines, and compliance gaps.
        </p>
      </div>

      <div className="space-y-3 max-w-md mx-auto">
        <div className="flex items-center justify-between p-4 rounded-lg border">
          <div className="flex-1">
            <div className="font-medium">Priority Action Alerts</div>
            <div className="text-sm text-muted-foreground">Critical items that need attention</div>
          </div>
          <Button
            variant={enabled ? "default" : "outline"}
            size="sm"
            onClick={() => onToggle(!enabled)}
          >
            {enabled ? "Enabled" : "Disabled"}
          </Button>
        </div>

        <p className="text-xs text-center text-muted-foreground">
          You can customize notification settings anytime in your preferences.
        </p>
      </div>
    </div>
  );
}

function CompleteStep({
  preferences,
}: {
  preferences: WizardPreferences;
}) {
  return (
    <div className="text-center space-y-4 py-8">
      <div className="flex justify-center">
        <div className="rounded-full bg-green-500/10 p-6">
          <CheckCircle2 className="h-12 w-12 text-green-500" />
        </div>
      </div>
      <h2 className="text-2xl font-bold">You're All Set!</h2>
      <p className="text-muted-foreground max-w-md mx-auto">
        Your mission control is configured and ready to use.
      </p>
      <div className="bg-muted/50 rounded-lg p-4 max-w-md mx-auto text-sm text-left space-y-2">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-green-500" />
          <span>{preferences.expandedDomains.length} domain{preferences.expandedDomains.length !== 1 ? 's' : ''} expanded by default</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-green-500" />
          <span>{preferences.pinnedFeatures.length} feature{preferences.pinnedFeatures.length !== 1 ? 's' : ''} pinned</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-green-500" />
          <span>Notifications {preferences.notificationsEnabled ? 'enabled' : 'disabled'}</span>
        </div>
      </div>
    </div>
  );
}
