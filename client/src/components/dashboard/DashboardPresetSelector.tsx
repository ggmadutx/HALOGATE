import { useCallback } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  DASHBOARD_PRESETS,
  ACTIVE_PRESETS,
  resolvePreset,
  getRolePersona,
  type DashboardPreset,
  type WidgetConfig,
} from "@/lib/roleConfig";
import { useMissionControlPreferences } from "@/hooks/useMissionControlPreferences";
import { useAuth } from "@/hooks/use-auth";

export function useSelectedPreset() {
  const { user } = useAuth();
  const { preferences, setSelectedPreset } = useMissionControlPreferences();

  const rolePersona = getRolePersona(user?.role || undefined);
  const roleDefaultPreset = resolvePreset(rolePersona.defaultPreset);

  const rawPreset = (preferences.selectedPreset as DashboardPreset) || roleDefaultPreset;
  const selectedPreset = resolvePreset(rawPreset);

  const setPreset = useCallback(
    (preset: DashboardPreset | undefined) => {
      setSelectedPreset(preset);
    },
    [setSelectedPreset]
  );

  const resetToRoleDefault = useCallback(() => {
    setSelectedPreset(undefined);
  }, [setSelectedPreset]);

  return {
    selectedPreset,
    setSelectedPreset: setPreset,
    resetToRoleDefault,
    roleDefaultPreset,
    isUsingRoleDefault: !preferences.selectedPreset,
  };
}

export function getActiveWidgets(preset: DashboardPreset): WidgetConfig[] {
  const resolved = resolvePreset(preset);
  const presetConfig = DASHBOARD_PRESETS[resolved];
  return presetConfig?.widgets || DASHBOARD_PRESETS.compliance_governance.widgets;
}

export function DashboardPresetSelector() {
  const { selectedPreset, setSelectedPreset, roleDefaultPreset, isUsingRoleDefault } =
    useSelectedPreset();

  const currentPreset = DASHBOARD_PRESETS[selectedPreset];

  const handlePresetSelect = (presetId: DashboardPreset) => {
    if (presetId === roleDefaultPreset && isUsingRoleDefault) {
      return;
    }
    if (presetId === roleDefaultPreset) {
      setSelectedPreset(undefined);
    } else {
      setSelectedPreset(presetId);
    }
  };

  if (!currentPreset) return null;

  const CurrentIcon = currentPreset.icon;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="gap-2 h-8 px-3"
          data-testid="dashboard-preset-selector"
        >
          <CurrentIcon className="h-4 w-4" />
          <span className="hidden sm:inline text-sm font-medium">
            {currentPreset.label}
          </span>
          <ChevronDown className="h-3 w-3 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        {ACTIVE_PRESETS.map((presetId) => {
          const preset = DASHBOARD_PRESETS[presetId];
          if (!preset) return null;
          const PresetIcon = preset.icon;
          const isSelected = presetId === selectedPreset;
          const isRoleDefault = presetId === roleDefaultPreset;

          return (
            <DropdownMenuItem
              key={presetId}
              onClick={() => handlePresetSelect(presetId)}
              className={cn(
                "flex items-start gap-3 py-2.5 cursor-pointer",
                isSelected && "bg-accent/50"
              )}
              data-testid={`preset-option-${presetId}`}
            >
              <PresetIcon className={cn("h-4 w-4 mt-0.5 shrink-0", isSelected && "text-primary")} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "text-sm font-medium",
                      isSelected && "text-primary"
                    )}
                  >
                    {preset.label}
                  </span>
                  {isRoleDefault && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                      Default
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground line-clamp-1">
                  {preset.description}
                </p>
              </div>
              {isSelected && (
                <Check className="h-4 w-4 shrink-0 text-primary mt-0.5" />
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
