"use client";

import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import type { DeveloperHealthState } from "@/lib/api/admin-developer.api";

const STATE_TONE: Record<DeveloperHealthState | "configured" | "unconfigured", StatusTone> = {
  ok: "success",
  configured: "success",
  degraded: "warning",
  error: "danger",
  disabled: "neutral",
  unknown: "neutral",
  unconfigured: "neutral",
};

interface DeveloperStatusBadgeProps {
  state: DeveloperHealthState | "configured" | "unconfigured";
  label: string;
}

export function DeveloperStatusBadge({ state, label }: DeveloperStatusBadgeProps) {
  return <StatusBadge label={label} tone={STATE_TONE[state]} />;
}
