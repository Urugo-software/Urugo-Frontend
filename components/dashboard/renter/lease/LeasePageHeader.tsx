import { useTranslations } from "next-intl";
import type { LeaseAgreementDto } from "@/api/lease-agreements.api";
import type { RenterLeaseDetailDto } from "@/api/renter.api";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { getStatusTranslationKey } from "@/i18n/status-map";
import {
  formatLeasePropertyAddress,
  mapBackendLeaseStatusToLabel,
} from "@/utils/renter-core";

interface Props {
  lease: RenterLeaseDetailDto;
  agreement?: LeaseAgreementDto | null;
}

export function LeasePageHeader({ lease, agreement }: Props) {
  const t = useTranslations("renter.lease");
  const tStatuses = useTranslations("common.statuses");
  const normalizedStatus = mapBackendLeaseStatusToLabel(lease.status);
  const statusKey = getStatusTranslationKey(normalizedStatus);
  const translatedStatus = statusKey ? tStatuses(statusKey) : normalizedStatus;
  const unitName = agreement?.lease.unit?.displayName;
  const address = formatLeasePropertyAddress(lease.property);

  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3 border-b border-line pb-5">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
          {t("title")}
        </h2>
        <p className="mt-1 text-sm text-body">
          {unitName
            ? t("subtitle", {
                property: lease.property.title,
                unit: unitName,
              })
            : address
              ? `${lease.property.title} — ${address}`
              : lease.property.title}
        </p>
      </div>
      <StatusBadge
        label={t("leaseBadge", { status: translatedStatus })}
        tone={lease.isActive || lease.status === "ACTIVE" ? "success" : "warning"}
        className="text-sm"
      />
    </div>
  );
}
