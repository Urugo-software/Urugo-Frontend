"use client";

import { useState } from "react";
import { Flag } from "lucide-react";
import { useTranslations } from "next-intl";
import { resolveReportTargetIds } from "@/utils/property-report";
import { ReportPropertyModal } from "./ReportPropertyModal";

interface PropertyReportActionProps {
  property: {
    id: string;
    propertyId?: string;
    listingType?: "STANDALONE_PROPERTY" | "SIMILAR_BUILDING" | "UNIT";
    unitId?: string | null;
    headline: string;
  };
}

export function PropertyReportAction({ property }: PropertyReportActionProps) {
  const t = useTranslations("properties.details.leads.report");
  const [open, setOpen] = useState(false);
  const target = resolveReportTargetIds(property);

  return (
    <div className="mt-4 border-t border-line pt-3 text-center">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-faint transition-colors hover:text-ink hover:underline"
      >
        <Flag aria-hidden="true" className="size-3.5" />
        <span>{t("trigger")}</span>
      </button>

      <ReportPropertyModal
        open={open}
        onClose={() => setOpen(false)}
        propertyId={target.propertyId}
        unitId={target.unitId}
        propertyTitle={property.headline}
      />
    </div>
  );
}
