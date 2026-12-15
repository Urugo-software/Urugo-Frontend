import { useEffect, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import type { DebtCalculationType } from "@/api/renter-history.api";
import { useLandlordLeases } from "@/hooks/query/landlord-leases.hooks";
import { useCreateLandlordDebtReport } from "@/hooks/query/renter-history.hooks";
import {
  ENDED_TENANCY_STATUSES,
  extractApiErrorMessage,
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

const DEFAULT_VALUES: CreateDebtReportFormValues = {
  leaseId: "",
  calculationType: "PARTIAL_AMOUNT",
  unpaidMonths: "1",
  claimedAmount: "",
  periodStart: "",
  periodEnd: "",
  explanation: "",
  evidenceText: "",
};

export function useCreateDebtReportForm(
  open: boolean,
  onClose: () => void,
  initialLeaseId?: string,
) {
  const t = useTranslations("landlord.renterHistory.live.createModal");
  const leasesQuery = useLandlordLeases({ page: 1, limit: 50 }, open);
  const createReport = useCreateLandlordDebtReport();

  const endedLeases = useMemo(
    () => (leasesQuery.data?.leases ?? []).filter((l) => ENDED_TENANCY_STATUSES.has(l.status)),
    [leasesQuery.data],
  );

  const form = useForm<CreateDebtReportFormValues>({
    defaultValues: DEFAULT_VALUES,
  });

  useEffect(() => {
    if (!open) {
      form.reset(DEFAULT_VALUES);
      return;
    }
    if (initialLeaseId && endedLeases.some((l) => l.id === initialLeaseId)) {
      form.setValue("leaseId", initialLeaseId);
    }
  }, [open, initialLeaseId, endedLeases, form]);

  const selectedLeaseId = useWatch({ control: form.control, name: "leaseId" });
  const unpaidMonthsRaw = useWatch({ control: form.control, name: "unpaidMonths" });
  const selectedLease = useMemo(
    () => endedLeases.find((l) => l.id === selectedLeaseId) ?? null,
    [endedLeases, selectedLeaseId],
  );

  const parsedMonths = Number(unpaidMonthsRaw);
  const calculatedPreviewRwf =
    selectedLease && Number.isInteger(parsedMonths) && parsedMonths >= 1 && parsedMonths <= 120
      ? selectedLease.monthlyRent * parsedMonths
      : null;

  async function onSubmit(values: CreateDebtReportFormValues) {
    const lease = endedLeases.find((l) => l.id === values.leaseId);
    if (!lease) {
      form.setError("leaseId", { message: t("errors.leaseRequired") });
      return;
    }

    if (!values.periodStart) {
      form.setError("periodStart", { message: t("errors.periodRequired") });
      return;
    }
    if (!values.periodEnd) {
      form.setError("periodEnd", { message: t("errors.periodRequired") });
      return;
    }
    if (new Date(values.periodStart) >= new Date(values.periodEnd)) {
      form.setError("periodEnd", { message: t("errors.periodOrder") });
      return;
    }

    if (values.calculationType === "FULL_MONTHS") {
      const months = Number(values.unpaidMonths);
      if (!Number.isInteger(months) || months < 1 || months > 120) {
        form.setError("unpaidMonths", { message: t("errors.monthsInvalid") });
        return;
      }
    } else {
      const amount = Number(values.claimedAmount);
      if (!Number.isInteger(amount) || amount <= 0) {
        form.setError("claimedAmount", { message: t("errors.amountRequired") });
        return;
      }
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
          ? { unpaidMonths: Number(values.unpaidMonths), monthlyRent: lease.monthlyRent }
          : { claimedAmount: Number(values.claimedAmount) }),
        periodStart: values.periodStart,
        periodEnd: values.periodEnd,
        explanation: values.explanation.trim(),
        evidenceUrls: evidence.urls,
      });
      toast.success(t("toastCreated"));
      form.reset(DEFAULT_VALUES);
      onClose();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t("errors.submitFailed")));
    }
  }

  return {
    form,
    endedLeases,
    selectedLease,
    calculatedPreviewRwf,
    isLoadingLeases: leasesQuery.isLoading,
    isSubmitting: createReport.isPending,
    onSubmit,
  };
}
