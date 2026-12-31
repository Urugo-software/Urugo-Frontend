import type { ReactNode } from "react";
import { DeveloperPermissionGate } from "@/components/dashboard/admin/developer/DeveloperPermissionGate";

export default function DeveloperToolsLayout({ children }: { children: ReactNode }) {
  return <DeveloperPermissionGate>{children}</DeveloperPermissionGate>;
}
