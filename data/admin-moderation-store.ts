import {
  INITIAL_MODERATION_REPORTS,
  type ModerationDecisionAction,
  type ModerationListingStatus,
  type PropertyModerationReport,
  type PropertyReportStatus,
} from "./admin-moderation-fixtures";

let state: PropertyModerationReport[] = INITIAL_MODERATION_REPORTS;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function subscribeModerationReports(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getModerationReportsSnapshot(): PropertyModerationReport[] {
  return state;
}

/**
 * Simulated in-memory decision application.
 * Never calls a backend API or physically deletes any property record.
 */
export function applyModerationDecision(input: {
  reportId: string;
  action: ModerationDecisionAction;
  reason: string;
  actorName?: string;
}): void {
  const actor = input.actorName ?? "Urugo Development Admin";
  const timestamp = new Date().toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const nextStatusMap: Record<ModerationDecisionAction, PropertyReportStatus> = {
    DISMISS: "Dismissed",
    REQUEST_CLARIFICATION: "Under Review",
    PAUSE_LISTING: "Resolved",
    REMOVE_LISTING: "Resolved",
  };

  const nextListingMap: Partial<Record<ModerationDecisionAction, ModerationListingStatus>> = {
    PAUSE_LISTING: "Paused",
    REMOVE_LISTING: "Removed",
  };

  const target = state.find((r) => r.id === input.reportId);
  if (!target) return;

  const entry = {
    id: `mh-${Date.now()}`,
    action: input.action,
    actorName: actor,
    reason: input.reason.trim(),
    timestamp,
  };

  const nextListing = nextListingMap[input.action];
  state = state.map((r) => {
    if (r.id === input.reportId) {
      return {
        ...r,
        status: nextStatusMap[input.action],
        listingStatus: nextListing ?? r.listingStatus,
        lastAction: input.action,
        history: [entry, ...r.history],
      };
    }
    if (nextListing && r.propertyId === target.propertyId) {
      return { ...r, listingStatus: nextListing };
    }
    return r;
  });
  emit();
}
