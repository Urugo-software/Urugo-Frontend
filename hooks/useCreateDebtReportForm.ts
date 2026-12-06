import { useMemo } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import type { DebtCalculationType } from "@/api/renter-history.api";
import { useLandlordLeases } from "@/hooks/query/landlord-leases.hooks";
import { useCreateLandlordDebtReport } from "@/hooks/query/renter-history.hooks";
import {
  extractApiErrorMessage,
  GENUINE_TENANCY_STATUSES,
  parseEvidenceUrlLines,
} from "@/utils/rental-debt";

export interface CreateDebtReportFormValues {
  leaseId: string;
  calculationType: DebtCalculationType;
  unpaidMonths: string;
  claimedAmount: string;
  periodStart: string;
  periodEnd: string;
  explanation: string;
  evidenceText: string;
}

export function useCreateDebtReportForm(open: boolean, onClose: () => void) {
  const t = useTranslations("landlord.renterHistory.live.createModal");
  const leasesQuery = useLandlordLeases({ page: 1, limit: 50 }, open);
  const createReport = useCreateLandlordDebtReport();

  const genuineLeases = useMemo(
    () => (leasesQuery.data?.leases ?? []).filter((l) => GENUINE_TENANCY_STATUSES.has(l.status)),
    [leasesQuery.data],
  );

  const form = useForm<CreateDebtReportFormValues>({
    defaultValues: {
      leaseId: "",
      calculationType: "PARTIAL_AMOUNT",
      unpaidMonths: "1",
      claimedAmount: "",
      periodStart: "",
      periodEnd: "",
      explanation: "",
      evidenceText: "",
    },
  });

  async function onSubmit(values: CreateDebtReportFormValues) {
    const lease = genuineLeases.find((l) => l.id === values.leaseId);
    if (!lease) {
      form.setError("leaseId", { message: t("errors.leaseRequired") });
      return;
    }
    const evidence = parseEvidenceUrlLines(values.evidenceText);
    if (!evidence.valid || evidence.urls.length === 0) {
      form.setError("evidenceText", { message: t("errors.evidenceRequired") });
      return;
    }
    try {
      await createReport.mutateAsync({
        leaseId: lease.id,
        renterId: lease.renterId,
        calculationType: values.calculationType,
        ...(values.calculationType === "FULL_MONTHS"
          ? { unpaidMonths: Number(values.unpaidMonths) || 1, monthlyRent: lease.monthlyRent }
          : { claimedAmount: Number(values.claimedAmount) }),
        periodStart: values.periodStart,
        periodEnd: values.periodEnd,
        explanation: values.explanation.trim(),
        evidenceUrls: evidence.urls,
      });
      toast.success(t("toastCreated"));
      form.reset();
      onClose();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t("errors.submitFailed")));
    }
  }

  return { form, genuineLeases, isLoadingLeases: leasesQuery.isLoading, isSubmitting: createReport.isPending, onSubmit };
}
