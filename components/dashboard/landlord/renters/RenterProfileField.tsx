import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface RenterProfileFieldProps {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}

export function RenterProfileField({ icon: Icon, label, children }: RenterProfileFieldProps) {
  return (
    <div className="min-w-0 space-y-1">
      <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-faint">
        <Icon aria-hidden="true" className="size-3.5 shrink-0" />
        <span>{label}</span>
      </dt>
      <dd className="min-w-0 text-sm font-medium text-ink">{children}</dd>
    </div>
  );
}
