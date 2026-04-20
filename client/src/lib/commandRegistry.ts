/**
 * Halogate Command Palette Registry (client adapter)
 *
 * Bridges three independent registries into the ⌘K palette:
 *   1. `COMMAND_ACTIONS` from shared/command-actions (static action registry)
 *   2. `GRIOT_ACTIONS`   from shared/griot-actions   (AI action catalogue)
 *   3. Open work items   from `/api/work-items`     (live, tenant-scoped)
 *
 * Modules can also register extra ad-hoc command items at runtime via
 * `registerCommandItems()` — useful when a feature wants a one-off entry
 * point without touching the shared registry.
 */

import {
  AlertTriangle,
  Bell,
  Building2,
  ClipboardList,
  Clock,
  Database,
  FileSearch,
  FileText,
  Handshake,
  Inbox,
  Shield,
  ShieldAlert,
  Sparkles,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { CommandActionDef, CommandPortal } from "@shared/command-actions";
import { GRIOT_ACTIONS, type GriotActionDef, type GriotActionModule } from "@shared/griot-actions";
import type { WorkItem, WorkItemPriority, WorkItemSource } from "@shared/work-items";

// ---------- Work item visuals ----------

export const WORK_ITEM_ICONS: Record<WorkItemSource, LucideIcon> = {
  incident: AlertTriangle,
  dsar: Users,
  evidence_review: FileText,
  vendor_review: Building2,
  breach_notification: ShieldAlert,
  remediation_task: ClipboardList,
  training_overdue: ClipboardList,
  access_request: Shield,
  mdf_request: Handshake,
  partner_application: Handshake,
  demo_request: Users,
  commission_approval: ClipboardList,
  regulatory_impact: FileText,
  deadline: Clock,
};

export const WORK_ITEM_PRIORITY_DOT: Record<WorkItemPriority, string> = {
  critical: "bg-red-500",
  high: "bg-orange-500",
  medium: "bg-amber-500",
  low: "bg-blue-400",
};

export function workItemIcon(source: WorkItemSource): LucideIcon {
  return WORK_ITEM_ICONS[source] ?? Inbox;
}

// ---------- Griot module → home route ----------
// When the palette runs a Griot action it deep-links the user to the module
// home where the per-record Griot button lives. Keeping this map here (rather
// than in shared/) avoids hard-coding client routes into the shared package.
const GRIOT_MODULE_HOME: Record<GriotActionModule, string> = {
  policy: "/policies",
  dsar: "/dsar",
  evidence: "/evidence-library",
  vendor: "/vendor-management",
  pia: "/pia",
  dpia: "/dpia",
  incident: "/incident-hub",
  regulatory: "/regulatory-intelligence",
  control: "/controls-library",
  training: "/training",
  data_inventory: "/data-inventory",
  destruction: "/destruction-certificates",
  breach: "/breach-management",
  remediation: "/remediation-dashboard",
};

// Griot actions are exposed in the customer portal (and to platform staff
// who can act on behalf of tenants). They are draft-assist only when reached
// through the palette — actual write-back happens on the destination page.
const GRIOT_PORTALS: CommandPortal[] = ["customer"];

/**
 * Adapt a GriotActionDef into a CommandActionDef so the palette can render
 * it alongside the static action registry without special-casing.
 *
 * The resulting action navigates to the module's home page and surfaces a
 * `?griotAction=<id>` query param so the destination can auto-open the
 * relevant Griot panel if it wants to. Modules that don't read the param
 * still land on the right page.
 */
export function griotActionToCommand(action: GriotActionDef): CommandActionDef {
  const home = GRIOT_MODULE_HOME[action.module];
  const navigateTo = `${home}?griotAction=${encodeURIComponent(action.id)}`;
  return {
    id: `griot.${action.id}`,
    label: action.label,
    description: action.description,
    keywords: [
      "griot",
      "ai",
      action.module,
      ...action.id.split(/[._]/),
      ...action.label.toLowerCase().split(/\s+/),
    ],
    portals: GRIOT_PORTALS,
    roles: ["customer", "platform-staff"],
    iconName: "Sparkles",
    kind: "execute",
    navigateTo,
    griotActionId: action.id,
  };
}

let cachedGriotCommands: CommandActionDef[] | null = null;
export function getGriotCommandActions(): CommandActionDef[] {
  if (!cachedGriotCommands) {
    cachedGriotCommands = Object.values(GRIOT_ACTIONS).map(griotActionToCommand);
  }
  return cachedGriotCommands;
}

// ---------- Runtime extension API ----------
// Lets a module add a custom command item (e.g. "Open partner Coach Mode")
// without touching shared registries. The palette merges these into the
// visible actions on every render.
const runtimeActions: CommandActionDef[] = [];

export function registerCommandItems(items: CommandActionDef[]): () => void {
  for (const item of items) runtimeActions.push(item);
  return () => {
    for (const item of items) {
      const idx = runtimeActions.indexOf(item);
      if (idx >= 0) runtimeActions.splice(idx, 1);
    }
  };
}

export function getRuntimeCommandActions(): CommandActionDef[] {
  return runtimeActions.slice();
}

// ---------- Work item icon export for palette badges ----------

export const GRIOT_ICON: LucideIcon = Sparkles;
export const ACTION_FALLBACK_ICON: LucideIcon = Zap;
export const RECENT_ICON: LucideIcon = Bell;
export const RECORD_FALLBACK_ICON: LucideIcon = Database;
export const SEARCH_ICON: LucideIcon = FileSearch;
