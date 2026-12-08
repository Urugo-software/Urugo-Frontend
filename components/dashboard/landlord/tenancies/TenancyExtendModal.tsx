import { Info } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { LandlordRenterLeaseStatus } from "@/api/landlord-renters.api";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized } from "@/i18n/formatting";
import {
  TenancyExtendFormFields,
  type TenancyExtendFormFieldsProps,
} from "./TenancyExtendFormFields";

export interface TenancyExtendModalProps extends TenancyExtendFormFieldsProps {
  open: boolean;
  currentStatus: LandlordRenterLeaseStatus;
  currentEndDate: string | null;
  renterName: string;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function TenancyExtendModal({
  open,
  currentStatus,
  currentEndDate,
  renterName,
  isSubmitting,
  onClose,
  onConfirm,
  ...formProps
}: TenancyExtendModalProps) {
  const t = useTranslations("landlord.tenancies.extend");
  const locale = useLocale() as AppLocale;
  const isExpired = currentStatus === "EXPIRED";
  const willReactivate = isExpired || currentStatus === "GRACE_PERIOD";
  const dateInvalid =
    !formProps.endDate || (Boolean(formProps.minEndDate) && formProps.endDate < formProps.minEndDate);

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={isExpired ? t("reactivateTitle") : t("title")}
      description={
        currentEndDate
          ? t("descWithEndDate", { name: renterName, date: formatDateLocalized(currentEndDate, locale) })
          : t("descOpenEnded", { name: renterName })
      }
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            className="cursor-pointer rounded-none"
            disabled={isSubmitting}
            onClick={onClose}
          >
            {t("cancel")}
          </Button>
          <Button
            type="button"
            className="cursor-pointer rounded-none"
            disabled={isSubmitting || dateInvalid}
            onClick={onConfirm}
          >
            {isSubmitting ? t("saving") : isExpired ? t("confirmReactivate") : t("confirmExtend")}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {willReactivate && (
          <div className="flex items-start gap-2 border border-amber-200 bg-amber-50/70 p-3 text-xs leading-relaxed text-amber-950">
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <p>{isExpired ? t("expiredReactivateNotice") : t("graceReactivateNotice")}</p>
          </div>
        )}

        <TenancyExtendFormFields {...formProps} isSubmitting={isSubmitting} />
      </div>
    </ModalDialog>
  );
}
