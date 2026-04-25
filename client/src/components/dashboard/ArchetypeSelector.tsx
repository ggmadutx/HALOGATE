import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { ARCHETYPE_LIST, type ArchetypeId, type CustomerArchetype } from "@/lib/customerArchetypes";
import { featureRegistry } from "@/lib/featureRegistry";
import { useCustomerArchetype } from "@/hooks/useCustomerArchetype";
import { ChevronRight, Sparkles, X } from "lucide-react";

function ArchetypeCard({
  archetype,
  isSelected,
  onSelect,
}: {
  archetype: CustomerArchetype;
  isSelected: boolean;
  onSelect: (id: ArchetypeId) => void;
}) {
  const Icon = archetype.icon;
  return (
    <button
      type="button"
      onClick={() => onSelect(archetype.id)}
      className={cn(
        "flex flex-col items-start gap-3 p-4 rounded-xl border-2 transition-all text-left w-full",
        "hover:shadow-md hover:scale-[1.01]",
        isSelected
          ? `${archetype.borderColor} ${archetype.bgColor} shadow-sm`
          : "border-border hover:border-primary/30",
      )}
      data-testid={`archetype-card-${archetype.id}`}
    >
      <div className="flex items-center gap-3 w-full">
        <div className={cn("p-2 rounded-lg", archetype.bgColor)}>
          <Icon className={cn("h-5 w-5", archetype.color)} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm">{archetype.title}</h3>
          <p className="text-xs text-muted-foreground truncate">{archetype.subtitle}</p>
        </div>
        {isSelected && (
          <Badge variant="default" className="text-[10px] shrink-0">
            Active
          </Badge>
        )}
      </div>
      <p className="text-xs text-muted-foreground line-clamp-2">{archetype.description}</p>
      <div className="flex flex-wrap gap-1">
        {archetype.frameworks.slice(0, 3).map((fw) => (
          <Badge key={fw} variant="outline" className="text-[10px] font-normal">
            {fw}
          </Badge>
        ))}
        {archetype.frameworks.length > 3 && (
          <Badge variant="outline" className="text-[10px] font-normal">
            +{archetype.frameworks.length - 3}
          </Badge>
        )}
      </div>
    </button>
  );
}

export function ArchetypeSelectorDialog({ trigger }: { trigger?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const { selectedArchetype, setSelectedArchetype } = useCustomerArchetype();

  const handleSelect = (id: ArchetypeId) => {
    setSelectedArchetype(id);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" data-testid="button-select-archetype">
            <Sparkles className="h-4 w-4 mr-1.5" />
            Personalize
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>What best describes your organization?</DialogTitle>
          <DialogDescription>
            Select your primary compliance focus to personalize your dashboard, sidebar, and
            recommended workflows.
          </DialogDescription>
        </DialogHeader>
        <div className="grid sm:grid-cols-2 gap-3 mt-2">
          {ARCHETYPE_LIST.map((archetype) => (
            <ArchetypeCard
              key={archetype.id}
              archetype={archetype}
              isSelected={selectedArchetype === archetype.id}
              onSelect={handleSelect}
            />
          ))}
        </div>
        {selectedArchetype && (
          <div className="flex justify-end pt-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSelectedArchetype(null);
                setOpen(false);
              }}
              className="text-muted-foreground"
              data-testid="button-clear-archetype"
            >
              <X className="h-3.5 w-3.5 mr-1" />
              Clear personalization
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function ArchetypeBanner() {
  const [, setLocation] = useLocation();
  const { archetype, selectedArchetype } = useCustomerArchetype();

  if (!archetype || !selectedArchetype) return null;

  const Icon = archetype.icon;

  return (
    <Card
      className={cn(
        "border",
        archetype.borderColor,
        `bg-gradient-to-r ${archetype.gradientFrom} to-transparent`,
      )}
      data-testid="card-archetype-banner"
    >
      <CardContent className="py-4">
        <div className="flex items-center gap-4">
          <div className={cn("p-2.5 rounded-xl", archetype.bgColor)}>
            <Icon className={cn("h-6 w-6", archetype.color)} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold">{archetype.title}</h3>
              <Badge variant="outline" className="text-[10px]">
                {archetype.subtitle}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-0.5">
              {archetype.journeyPhases.length} phases • {archetype.primaryFeatureIds.length} key
              features • {archetype.frameworks.join(", ")}
            </p>
          </div>
          <ArchetypeSelectorDialog
            trigger={
              <Button variant="outline" size="sm" data-testid="button-change-archetype">
                Change
              </Button>
            }
          />
        </div>
      </CardContent>
    </Card>
  );
}

export function ArchetypeQuickActions() {
  const [, setLocation] = useLocation();
  const { archetype } = useCustomerArchetype();

  if (!archetype) return null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" data-testid="section-quick-actions">
      {archetype.quickActions.map((action) => (
        <button
          key={action.featureId}
          type="button"
          onClick={() => {
            const feature = featureRegistry.find((f) => f.id === action.featureId);
            if (feature) {
              setLocation(feature.url);
            } else {
              setLocation("/dashboard");
            }
          }}
          className={cn(
            "flex flex-col items-start gap-1.5 p-3 rounded-lg border transition-all text-left",
            "hover:shadow-sm hover:border-primary/30 hover:bg-accent/50",
          )}
          data-testid={`quick-action-${action.featureId}`}
        >
          <span className="text-sm font-medium">{action.label}</span>
          <span className="text-xs text-muted-foreground line-clamp-2">{action.description}</span>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground mt-auto self-end" />
        </button>
      ))}
    </div>
  );
}

export function ArchetypeOnboardingPrompt() {
  const { selectedArchetype } = useCustomerArchetype();

  if (selectedArchetype) return null;

  return (
    <Card
      className="border-dashed border-2 border-primary/30 bg-primary/5"
      data-testid="card-archetype-prompt"
    >
      <CardContent className="py-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="p-2.5 rounded-xl bg-primary/10">
            <Sparkles className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold">Personalize your experience</h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              Tell us about your organization to see relevant features, guided journeys, and quick
              actions tailored to your compliance needs.
            </p>
          </div>
          <ArchetypeSelectorDialog
            trigger={
              <Button data-testid="button-personalize-prompt">
                <Sparkles className="h-4 w-4 mr-1.5" />
                Get Started
              </Button>
            }
          />
        </div>
      </CardContent>
    </Card>
  );
}
