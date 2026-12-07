"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Calendar, Check, Clock, Mail, Phone, X } from "lucide-react";
import { DashboardSearchInput } from "@/components/shared/DashboardSearchInput";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Pagination } from "@/components/shared/Pagination";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { PropertyGalleryLightbox } from "@/components/platform/properties/propertyDescription/PropertyGalleryLightbox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useDecideLandlordViewing, useLandlordViewings } from "@/hooks/query/landlord-viewings.hooks";
import type { ViewingRequest, ViewingStatus } from "@/types/landlord";
import type { PropertyImage } from "@/types/properties";
import { toKigaliDateTimeIso } from "@/utils/viewing-date";

const SEED_VIEWING_IDS = new Set(["view-201", "view-202"]);

const ITEMS_PER_PAGE = 6;
const TABS: Array<"All" | ViewingStatus> = [
  "All",
  "Pending",
  "Confirmed",
  "Passed",
  "Rescheduled",
  "Rejected",
];
const VIEWING_TONE: Record<ViewingStatus, StatusTone> = {
  Pending: "warning",
  Confirmed: "success",
  Passed: "neutral",
  Rescheduled: "info",
  Rejected: "danger",
};

interface RescheduleValues {
  preferredDate: string;
  preferredTime: string;
}

interface RejectValues {
  reason: string;
}

export function LandlordViewingsView() {
  const t = useTranslations("landlord.viewings");
  const tSeed = useTranslations("landlord.seed.viewings");
  const tStatuses = useTranslations("common.statuses");
  const tTypes = useTranslations("landlord.viewings.listingTypes");
  const containerRef = useRef<HTMLDivElement>(null);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | ViewingStatus>("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [gallery, setGallery] = useState<{ images: PropertyImage[]; index: number } | null>(null);
  const viewingsQuery = useLandlordViewings({
    page: currentPage,
    limit: ITEMS_PER_PAGE,
    status: statusFilter === "All" ? undefined : statusFilter,
    search: search.trim() || undefined,
  });
  const decisionMutation = useDecideLandlordViewing();
  const viewings = viewingsQuery.data?.items ?? [];
  const [rescheduleTarget, setRescheduleTarget] =
    useState<ViewingRequest | null>(null);
  const [rejectTarget, setRejectTarget] = useState<ViewingRequest | null>(null);

  const rescheduleForm = useForm<RescheduleValues>({
    defaultValues: { preferredDate: "", preferredTime: "10:00" },
  });
  const rejectForm = useForm<RejectValues>({
    defaultValues: { reason: "" },
  });

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setCurrentPage(1);
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const page = viewingsQuery.data?.pagination.page ?? currentPage;
  const totalPages = viewingsQuery.data?.pagination.totalPages ?? 0;
  const totalItems = viewingsQuery.data?.pagination.total ?? 0;

  const openReschedule = (req: ViewingRequest) => {
    rescheduleForm.reset({
      preferredDate: req.preferredDate,
      preferredTime: req.preferredTime,
    });
    setRescheduleTarget(req);
  };

  const saveDecision = async (req: ViewingRequest, action: "CONFIRM" | "ACCEPT" | "REJECT" | "DECLINE" | "RESCHEDULE" | "PROPOSE", values?: { reason?: string; date?: string; time?: string }) => {
    const source = req.source ?? "SCHEDULE";
    const decision = source === "SCHEDULE"
      ? action === "CONFIRM"
        ? { source, action: "CONFIRM" as const }
        : action === "REJECT"
          ? { source, action: "REJECT" as const, reason: values?.reason ?? "" }
          : { source, action: "RESCHEDULE" as const, proposedDate: toKigaliDateTimeIso(values?.date ?? "", values?.time ?? "") }
      : action === "ACCEPT"
        ? { source, action: "ACCEPT" as const }
        : action === "DECLINE"
          ? { source, action: "DECLINE" as const, reason: values?.reason ?? "" }
          : { source, action: "PROPOSE" as const, proposedDate: toKigaliDateTimeIso(values?.date ?? "", values?.time ?? "") };
    await decisionMutation.mutateAsync({ id: req.id, decision });
  };

  const tabLabel = (tab: "All" | ViewingStatus) => {
    if (tab === "All") return t("tabAll");
    if (tab === "Pending") return tStatuses("pending");
    if (tab === "Confirmed") return tStatuses("confirmed");
    if (tab === "Passed") return tStatuses("passed");
    if (tab === "Rescheduled") return tStatuses("rescheduled");
    return tStatuses("rejected");
  };

  return (
    <div
      ref={containerRef}
      className="min-h-0 flex-1 space-y-6 overflow-y-auto p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24"
    >
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {t("title")}
        </h2>
        <p className="mt-1 text-sm text-body">{t("subtitle")}</p>
      </div>

      <div className="flex flex-col gap-3 border border-line bg-white p-3 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
        <DashboardSearchInput
          value={searchInput}
          onChange={(val) => {
            setSearchInput(val);
          }}
          placeholder={t("searchPlaceholder")}
          label={t("searchAria")}
          className="w-full lg:max-w-md"
        />

        <div
          role="tablist"
          aria-label={t("filterAria")}
          className="flex flex-wrap gap-1.5"
        >
          {TABS.map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setStatusFilter(tab);
                  setCurrentPage(1);
                }}
                className={`h-9 cursor-pointer border px-3 text-xs font-semibold transition-colors ${
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-white text-body hover:bg-surface hover:text-ink"
                }`}
              >
                {tabLabel(tab)}
              </button>
            );
          })}
        </div>
      </div>

      {viewingsQuery.isLoading ? (
        <p role="status" className="border border-line bg-white p-6 text-sm text-body">{t("loading")}</p>
      ) : viewingsQuery.isError ? (
        <div role="alert" className="border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
          <p>{t("loadError")}</p>
          <Button type="button" variant="outline" className="mt-3 cursor-pointer rounded-none" onClick={() => void viewingsQuery.refetch()}>{t("retry")}</Button>
        </div>
      ) : viewings.length === 0 ? (
        <EmptyStateBox
          icon={Calendar}
          title={t("emptyTitle")}
          description={t("emptyDesc")}
          action={
            search || statusFilter !== "All" ? (
              <Button
                type="button"
                variant="outline"
                className="cursor-pointer rounded-none"
                onClick={() => {
                  setSearchInput("");
                  setSearch("");
                  setStatusFilter("All");
                  setCurrentPage(1);
                }}
              >
                {t("clearFilters")}
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {viewings.map((req) => {
              const summary = req.listingSummary ?? {
                propertyId: req.propertyId,
                propertyName: req.propertyName,
                propertyMode: null,
                unitListingMode: null,
                listingType: "UNKNOWN" as const,
                displayName: null,
                coverImage: null,
                images: [],
                unitId: null,
                unitName: null,
                parentLocation: null,
              };
              return <div
                key={`${req.source ?? "SCHEDULE"}:${req.id}`}
                className="flex flex-col justify-between space-y-4 border border-line bg-white p-5 shadow-2xs"
              >
                <div className="space-y-3">
                  <button
                    type="button"
                    disabled={!summary.images.length}
                    onClick={() => setGallery({
                      images: summary.images.map((image, index) => ({ id: `${req.id}-image-${index}`, image, alt: summary.unitName ?? summary.propertyName })),
                      index: 0,
                    })}
                    className="relative block aspect-[16/7] w-full overflow-hidden bg-surface disabled:cursor-default"
                    aria-label={t("openListingPhotos")}
                  >
                    {summary.coverImage ? (
                      <Image src={summary.coverImage} alt={req.propertyName} fill sizes="(max-width: 768px) 100vw, 600px" className="object-cover" />
                    ) : <span className="flex h-full items-center justify-center text-xs text-faint">{t("noListingPhoto")}</span>}
                  </button>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-bold text-ink">{req.propertyName}</h3>
                      <p className="truncate text-xs font-medium text-brand-blue">{tTypes(summary.listingType)}</p>
                      {summary.listingType === "UNIT" && <p className="truncate text-xs text-body">{summary.propertyName} · {summary.parentLocation}</p>}
                      <p className="mt-1 truncate text-xs text-body">{t("requestedBy", { name: req.requesterName })}</p>
                    </div>
                    <StatusBadge
                      label={req.status}
                      tone={VIEWING_TONE[req.status]}
                    />
                  </div>
                  {req.status === "Passed" && <p className="text-xs text-faint">{t("passedDescription")}</p>}

                  <div className="flex flex-wrap gap-4 border-y border-line py-2.5 text-xs text-body">
                    <span className="inline-flex items-center gap-1.5 font-ibm font-semibold text-ink">
                      <Calendar aria-hidden="true" className="size-3.5 text-faint" />
                      {req.preferredDate}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-ibm font-semibold text-ink">
                      <Clock aria-hidden="true" className="size-3.5 text-faint" />
                      {req.preferredTime}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-3 text-xs text-body">
                    <span className="inline-flex items-center gap-1">
                      <Phone aria-hidden="true" className="size-3.5 text-faint" />
                      {req.requesterPhone}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Mail aria-hidden="true" className="size-3.5 text-faint" />
                      {req.requesterEmail}
                    </span>
                  </div>

                  {req.note && (
                    <p className="border-l-2 border-line pl-3 text-xs leading-relaxed text-body">
                      {SEED_VIEWING_IDS.has(req.id)
                        ? tSeed(`${req.id}.note`)
                        : req.note}
                    </p>
                  )}

                  {req.rejectionReason && (
                    <p className="border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                      <strong>{t("rejectionReasonLabel")}</strong>{" "}
                      {req.rejectionReason}
                    </p>
                  )}
                </div>

                {req.status !== "Rejected" && req.status !== "Confirmed" && (
                  <div className="flex flex-wrap gap-2 border-t border-line pt-3">
                    <Button
                        type="button"
                        size="sm"
                        onClick={() => {
                          void saveDecision(req, req.source === "PUBLIC_REQUEST" ? "ACCEPT" : "CONFIRM")
                            .then(() => toast.success(t("toastConfirmed", { name: req.requesterName })))
                            .catch(() => toast.error(t("toastFailed")));
                        }}
                        disabled={decisionMutation.isPending}
                        className="cursor-pointer rounded-none bg-emerald-700 text-xs text-white hover:bg-emerald-800"
                      >
                        <Check aria-hidden="true" className="size-3.5" />
                        {t("confirm")}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => openReschedule(req)}
                      disabled={decisionMutation.isPending}
                      className="cursor-pointer rounded-none text-xs"
                    >
                      {t("reschedule")}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        rejectForm.reset({ reason: "" });
                        setRejectTarget(req);
                      }}
                      disabled={decisionMutation.isPending}
                      className="cursor-pointer rounded-none border-rose-200 text-xs text-rose-700 hover:bg-rose-50"
                    >
                      <X aria-hidden="true" className="size-3.5" />
                      {t("decline")}
                    </Button>
                  </div>
                )}
              </div>
            })}
          </div>

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            totalItems={totalItems}
            itemsPerPage={ITEMS_PER_PAGE}
            itemLabel={t("paginationLabel")}
            onPageChange={(nextPage) => {
              setCurrentPage(nextPage);
              containerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </>
      )}

      {gallery && <PropertyGalleryLightbox images={gallery.images} activeIndex={gallery.index} onSelectIndex={(index) => setGallery((current) => current ? { ...current, index } : current)} onClose={() => setGallery(null)} />}

      {/* Reschedule Modal */}
      <ModalDialog
        open={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title={t("rescheduleModalTitle")}
        description={
          rescheduleTarget
            ? t("rescheduleModalDesc", {
                name: rescheduleTarget.requesterName,
                property: rescheduleTarget.propertyName,
              })
            : undefined
        }
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setRescheduleTarget(null)}
              className="cursor-pointer rounded-none"
            >
              {t("cancel")}
            </Button>
            <Button
              type="submit"
              form="reschedule-viewing-form"
              disabled={decisionMutation.isPending}
              className="cursor-pointer rounded-none"
            >
              {t("saveNewTime")}
            </Button>
          </>
        }
      >
        <form
          id="reschedule-viewing-form"
          noValidate
          onSubmit={rescheduleForm.handleSubmit(async (vals) => {
            if (!rescheduleTarget) return;
            try {
              await saveDecision(rescheduleTarget, rescheduleTarget.source === "PUBLIC_REQUEST" ? "PROPOSE" : "RESCHEDULE", { date: vals.preferredDate, time: vals.preferredTime });
              toast.success(t("toastRescheduled"));
              setRescheduleTarget(null);
            } catch {
              toast.error(t("toastFailed"));
            }
          })}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <Field>
            <FieldLabel htmlFor="reschedule-date">
              {t("newDateLabel")} <span className="text-rose-600">*</span>
            </FieldLabel>
            <Input
              id="reschedule-date"
              type="date"
              className="h-10 rounded-none"
              {...rescheduleForm.register("preferredDate", {
                required: t("chooseDateError"),
              })}
            />
            <FieldError>
              {rescheduleForm.formState.errors.preferredDate?.message}
            </FieldError>
          </Field>
          <Field>
            <FieldLabel htmlFor="reschedule-time">
              {t("newTimeLabel")} <span className="text-rose-600">*</span>
            </FieldLabel>
            <Input
              id="reschedule-time"
              type="time"
              className="h-10 rounded-none"
              {...rescheduleForm.register("preferredTime", {
                required: t("chooseTimeError"),
              })}
            />
            <FieldError>
              {rescheduleForm.formState.errors.preferredTime?.message}
            </FieldError>
          </Field>
        </form>
      </ModalDialog>

      {/* Reject Viewing Modal */}
      <ModalDialog
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        variant="alert"
        title={t("declineModalTitle")}
        description={
          rejectTarget
            ? t("declineModalDesc", { name: rejectTarget.requesterName })
            : undefined
        }
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setRejectTarget(null)}
              className="cursor-pointer rounded-none"
            >
              {t("cancel")}
            </Button>
            <Button
              type="submit"
              form="reject-viewing-form"
              disabled={decisionMutation.isPending}
              variant="destructive"
              className="cursor-pointer rounded-none"
            >
              {t("confirmDecline")}
            </Button>
          </>
        }
      >
        <form
          id="reject-viewing-form"
          noValidate
          onSubmit={rejectForm.handleSubmit(async (vals) => {
            if (!rejectTarget) return;
            try {
              await saveDecision(rejectTarget, rejectTarget.source === "PUBLIC_REQUEST" ? "DECLINE" : "REJECT", { reason: vals.reason.trim() });
              toast.success(t("toastDeclined"));
              setRejectTarget(null);
            } catch {
              toast.error(t("toastFailed"));
            }
          })}
          className="space-y-2"
        >
          <Field>
            <FieldLabel htmlFor="viewing-reject-reason">
              {t("reasonLabel")} <span className="text-rose-600">*</span>
            </FieldLabel>
            <textarea
              id="viewing-reject-reason"
              rows={3}
              placeholder={t("reasonPlaceholder")}
              className="w-full rounded-none border border-input bg-white p-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
              {...rejectForm.register("reason", {
                validate: (v) => v.trim().length >= 5 || t("reasonError"),
              })}
            />
            <FieldError>{rejectForm.formState.errors.reason?.message}</FieldError>
          </Field>
        </form>
      </ModalDialog>
    </div>
  );
}
