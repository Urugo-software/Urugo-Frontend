import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  getLeaseStatusTone,
  type BackendLeaseStatus,
} from "@/utils/landlord-tenancies";

interface TenancyLeaseBadgeProps {
  status: BackendLeaseStatus;
}

export function TenancyLeaseBadge({ status }: TenancyLeaseBadgeProps) {
  const t = useTranslations("landlord.tenancies.leaseStatus");
  return <StatusBadge label={t(status)} tone={getLeaseStatusTone(status)} />;
}
