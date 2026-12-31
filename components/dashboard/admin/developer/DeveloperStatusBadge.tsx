"use client";

import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import type { DeveloperHealthState, DeveloperServiceHealthStatus } from "@/lib/api/admin-developer.api";

type BadgeState = DeveloperHealthState | DeveloperServiceHealthStatus | "configured" | "unconfigured";

const STATE_TONE: Record<BadgeState, StatusTone> = {
  ok: "success",
  healthy: "success",
  configured: "success",
  degraded: "warning",
  error: "danger",
  unavailable: "danger",
  disabled: "neutral",
  unknown: "neutral",
  not_checked: "neutral",
  unconfigured: "neutral",
};

interface DeveloperStatusBadgeProps {
  state: BadgeState;
  label: string;
}

export function DeveloperStatusBadge({ state, label }: DeveloperStatusBadgeProps) {
  return <StatusBadge label={label} tone={STATE_TONE[state]} />;
}
