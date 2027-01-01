"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useAdminPublicContent,
  useAdminPublicFaqs,
  useCreatePublicFaq,
  useDeletePublicFaq,
  useUpdatePublicAnnouncement,
  useUpdatePublicFaq,
  useUpdateSupportContacts,
} from "@/hooks/query/useAdminPublicContent";
import { useAuthSession } from "@/hooks/query/useAuthSession";
import type {
  ApiPublicFaq,
  FaqLocale,
  UpdateAnnouncementPayload,
  UpdateSupportContactsPayload,
} from "@/lib/api/admin-public-content.api";
import { hasSessionPermission } from "@/utils/admin-permissions";
import { AdminQueryState } from "../shared/AdminQueryState";
import { AdminShellSection } from "../shared/AdminShellSection";
import { PublicAnnouncementSection } from "./PublicAnnouncementSection";
import { PublicFaqsSection } from "./PublicFaqsSection";
import { SupportContactsSection } from "./SupportContactsSection";
import type { FaqFormValues } from "./types";
import {
  PUBLIC_CONTENT_LIMITS,
  normalizeFaqAudience,
  validateBilingualFaqForm,
} from "./validation";

function extractApiError(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }
  return fallback;
}

export function AdminPublicContentView() {
  const t = useTranslations("admin.publicContent");
  const tActions = useTranslations("common.actions");
  const tCommon = useTranslations("admin.common");

  const session = useAuthSession();
  const canView = hasSessionPermission(session.data, "settings.view");
  const canManage = hasSessionPermission(session.data, "settings.manage");

  const contentQuery = useAdminPublicContent(canView);
  const faqsQuery = useAdminPublicFaqs(undefined, canView);

  const updateAnnouncement = useUpdatePublicAnnouncement();
  const updateContacts = useUpdateSupportContacts();
  const createFaq = useCreatePublicFaq();
  const updateFaq = useUpdatePublicFaq();
  const deleteFaq = useDeletePublicFaq();

  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [activeFaqLocale, setActiveFaqLocale] = useState<FaqLocale>("en");
  const [faqModalError, setFaqModalError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const faqForm = useForm<FaqFormValues>({
    defaultValues: {
      audience: "HOME_SEEKER",
      displayOrder: 0,
      isPublished: false,
      enQuestion: "",
      enAnswer: "",
      rwQuestion: "",
      rwAnswer: "",
    },
  });

  const watchedEnQ = useWatch({ control: faqForm.control, name: "enQuestion" }) ?? "";
  const watchedEnA = useWatch({ control: faqForm.control, name: "enAnswer" }) ?? "";
  const watchedRwQ = useWatch({ control: faqForm.control, name: "rwQuestion" }) ?? "";
  const watchedRwA = useWatch({ control: faqForm.control, name: "rwAnswer" }) ?? "";
  const enComplete = Boolean(watchedEnQ.trim() && watchedEnA.trim());
  const rwComplete = Boolean(watchedRwQ.trim() && watchedRwA.trim());

  const openAddFaq = () => {
    setEditingFaqId(null);
    setActiveFaqLocale("en");
    setFaqModalError(null);
    faqForm.reset({
      audience: "HOME_SEEKER",
      displayOrder: 0,
      isPublished: false,
      enQuestion: "",
      enAnswer: "",
      rwQuestion: "",
      rwAnswer: "",
    });
    setFaqModalOpen(true);
  };

  const openEditFaq = (faq: ApiPublicFaq) => {
    setEditingFaqId(faq.id);
    setActiveFaqLocale("en");
    setFaqModalError(null);
    faqForm.reset({
      audience: normalizeFaqAudience(faq.audience) ?? "HOME_SEEKER",
      displayOrder: faq.displayOrder ?? 0,
      isPublished: Boolean(faq.isPublished),
      enQuestion: faq.translations?.en?.question ?? "",
      enAnswer: faq.translations?.en?.answer ?? "",
      rwQuestion: faq.translations?.rw?.question ?? "",
      rwAnswer: faq.translations?.rw?.answer ?? "",
    });
    setFaqModalOpen(true);
  };

  const handleSaveAnnouncement = async (
    payload: UpdateAnnouncementPayload,
  ): Promise<boolean> => {
    setFeedback(null);
    try {
      await updateAnnouncement.mutateAsync(payload);
      const msg = t("announcementSavedToast");
      setFeedback({ kind: "success", text: msg });
      toast.success(msg);
      return true;
    } catch (error) {
      const msg = extractApiError(error, tCommon("actionFailed"));
      setFeedback({ kind: "error", text: msg });
      toast.error(msg);
      return false;
    }
  };

  const handleSaveContacts = async (
    payload: UpdateSupportContactsPayload,
  ): Promise<boolean> => {
    setFeedback(null);
    try {
      await updateContacts.mutateAsync(payload);
      const msg = t("contactsSavedToast");
      setFeedback({ kind: "success", text: msg });
      toast.success(msg);
      return true;
    } catch (error) {
      const msg = extractApiError(error, tCommon("actionFailed"));
      setFeedback({ kind: "error", text: msg });
      toast.error(msg);
      return false;
    }
  };

  const handleSaveFaq = faqForm.handleSubmit(async (values) => {
    setFeedback(null);
    setFaqModalError(null);

    const validation = validateBilingualFaqForm(values);
    if (!validation.valid) {
      setActiveFaqLocale(validation.tab);
      const msg = t(validation.errorKey, {
        lang: validation.tab.toUpperCase(),
        max:
          validation.errorKey === "faqQuestionMaxLength"
            ? PUBLIC_CONTENT_LIMITS.question
            : PUBLIC_CONTENT_LIMITS.answer,
      });
      setFaqModalError(msg);
      return;
    }

    const displayOrder = Number.isInteger(Number(values.displayOrder))
      ? Math.max(0, Math.min(10_000, Number(values.displayOrder)))
      : 0;

    const payload = {
      audience: values.audience,
      displayOrder,
      isPublished: values.isPublished,
      translations: {
        en: validation.en,
        rw: validation.rw,
      },
    };

    try {
      if (editingFaqId) {
        await updateFaq.mutateAsync({ id: editingFaqId, payload });
        const msg = t("faqUpdatedToast");
        setFeedback({ kind: "success", text: msg });
        toast.success(msg);
      } else {
        await createFaq.mutateAsync(payload);
        const msg = t("faqCreatedToast");
        setFeedback({ kind: "success", text: msg });
        toast.success(msg);
      }
      setFaqModalOpen(false);
      setEditingFaqId(null);
    } catch (error) {
      const msg = extractApiError(error, tCommon("actionFailed"));
      setFaqModalError(msg);
      toast.error(msg);
    }
  });

  const handleDeleteFaq = async (id: string) => {
    setFeedback(null);
    setDeletingId(id);
    try {
      await deleteFaq.mutateAsync(id);
      const msg = t("faqDeletedToast");
      setFeedback({ kind: "success", text: msg });
      toast.success(msg);
    } catch (error) {
      const msg = extractApiError(error, tCommon("actionFailed"));
      setFeedback({ kind: "error", text: msg });
      toast.error(msg);
    } finally {
      setDeletingId(null);
    }
  };

  const isLoading =
    session.isLoading ||
    (canView && (contentQuery.isLoading || faqsQuery.isLoading));
  const isError =
    canView && (contentQuery.isError || faqsQuery.isError);
  const content = contentQuery.data;
  const faqs = faqsQuery.data ?? [];
  const isFaqSaving = createFaq.isPending || updateFaq.isPending;

  if (!session.isLoading && !canView) {
    return (
      <AdminShellSection title={t("title")} description={t("description")}>
        <div className="border border-line bg-white p-6 text-xs text-body">
          {t("noViewPermission")}
        </div>
      </AdminShellSection>
    );
  }

  return (
    <AdminShellSection title={t("title")} description={t("description")}>
      {isLoading || isError || !content ? (
        <AdminQueryState
          isLoading={isLoading}
          isError={isError}
          loadingLabel={t("loading")}
          onRetry={() => {
            void contentQuery.refetch();
            void faqsQuery.refetch();
          }}
        />
      ) : (
        <div className="space-y-5">
          {!canManage ? (
            <p className="border border-line bg-surface/40 px-4 py-2.5 text-xs text-body">
              {t("readOnlyNotice")}
            </p>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="border border-line bg-white px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-body">
                {t("summaryBannerLabel")}
              </p>
              <p
                className={`mt-1 text-[13px] font-bold ${
                  content.announcement.enabled
                    ? "text-emerald-700"
                    : "text-body"
                }`}
              >
                {content.announcement.enabled
                  ? t("statusActive")
                  : t("statusInactive")}
              </p>
            </div>
            <div className="border border-line bg-white px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-body">
                {t("summaryFaqsLabel")}
              </p>
              <p className="mt-1 text-[13px] font-bold tabular-nums text-ink">
                {faqs.length}
              </p>
            </div>
          </div>

          {feedback ? (
            <p
              role={feedback.kind === "error" ? "alert" : "status"}
              className={`text-xs font-semibold ${
                feedback.kind === "success"
                  ? "text-emerald-700"
                  : "text-rose-700"
              }`}
            >
              {feedback.text}
            </p>
          ) : null}

          <PublicAnnouncementSection
            data={content.announcement}
            canManage={canManage}
            isSaving={updateAnnouncement.isPending}
            onSave={handleSaveAnnouncement}
          />

          <section className="flex flex-wrap items-center justify-between gap-4 border border-line bg-white p-5">
            <div className="space-y-1">
              <h3 className="text-[13px] font-bold text-ink">
                {t("featuredTitle")}
              </h3>
              <p className="text-xs text-body">{t("featuredLinkDesc")}</p>
            </div>
            <Link
              href="/admin/property-gallery"
              className="inline-flex h-9 items-center gap-1.5 border border-ink bg-white px-4 text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
            >
              {t("openPropertyGallery")}
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          </section>

          <PublicFaqsSection
            faqs={faqs}
            canManage={canManage}
            deletingId={deletingId}
            onAdd={openAddFaq}
            onEdit={openEditFaq}
            onRemove={handleDeleteFaq}
          />

          <SupportContactsSection
            data={content.supportContacts}
            canManage={canManage}
            isSaving={updateContacts.isPending}
            onSave={handleSaveContacts}
          />
        </div>
      )}

      <ModalDialog
        open={faqModalOpen}
        onClose={() => {
          if (isFaqSaving) return;
          setFaqModalOpen(false);
          setEditingFaqId(null);
          setFaqModalError(null);
        }}
        title={editingFaqId ? t("editFaq") : t("addFaq")}
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              disabled={isFaqSaving}
              onClick={() => {
                setFaqModalOpen(false);
                setEditingFaqId(null);
                setFaqModalError(null);
              }}
              className="h-9 rounded-none border-line bg-white text-xs font-semibold text-ink hover:bg-surface"
            >
              {tActions("cancel")}
            </Button>
            <Button
              type="submit"
              form="public-faq-form"
              disabled={isFaqSaving}
              className="h-9 rounded-none border border-ink bg-white px-4 text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-white disabled:opacity-50"
            >
              {isFaqSaving
                ? t("saving")
                : editingFaqId
                  ? tActions("saveChanges")
                  : tActions("add")}
            </Button>
          </>
        }
      >
        <form
          id="public-faq-form"
          onSubmit={handleSaveFaq}
          className="space-y-4"
        >
          {faqModalError ? (
            <p
              role="alert"
              className="border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
            >
              {faqModalError}
            </p>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="faq-audience"
                className="block text-xs font-semibold text-ink"
              >
                {t("audienceLabel")}
              </label>
              <select
                id="faq-audience"
                disabled={isFaqSaving}
                {...faqForm.register("audience")}
                className="mt-1 h-9 w-full rounded-none border border-line bg-white px-3 text-[13px]"
              >
                <option value="ALL">{t("audienceTargetAll")}</option>
                <option value="HOME_SEEKER">{t("audienceHomeSeeker")}</option>
                <option value="LANDLORD">{t("audienceLandlord")}</option>
                <option value="RENTER">{t("audienceRenter")}</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="faq-display-order"
                className="block text-xs font-semibold text-ink"
              >
                {t("faqDisplayOrderLabel")}
              </label>
              <Input
                id="faq-display-order"
                type="number"
                min={0}
                max={10000}
                disabled={isFaqSaving}
                {...faqForm.register("displayOrder", { valueAsNumber: true })}
                className="mt-1 h-9 rounded-none border-line bg-white text-[13px]"
              />
            </div>
          </div>

          <p className="text-[11px] text-body">{t("audienceAllHint")}</p>

          <label className="flex cursor-pointer items-center gap-2 border border-line bg-surface/30 px-3 py-2 text-xs font-semibold text-ink">
            <input
              type="checkbox"
              disabled={isFaqSaving}
              {...faqForm.register("isPublished")}
              className="size-4 accent-ink"
            />
            <span>{t("faqPublishedLabel")}</span>
          </label>

          <div className="space-y-3 border-t border-line pt-3">
            <div role="tablist" className="flex items-center gap-4 border-b border-line">
              {(["en", "rw"] as const).map((locale) => {
                const active = activeFaqLocale === locale;
                const complete = locale === "en" ? enComplete : rwComplete;
                return (
                  <button
                    key={locale}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveFaqLocale(locale)}
                    className={`cursor-pointer border-b-2 pb-2 text-xs font-semibold transition-colors ${
                      active
                        ? "border-ink text-ink"
                        : "border-transparent text-body hover:text-ink"
                    }`}
                  >
                    {locale === "en" ? t("faqTabEn") : t("faqTabRw")}{" "}
                    <span
                      className={
                        complete ? "text-emerald-700" : "text-amber-700"
                      }
                    >
                      ({complete ? t("faqLangComplete") : t("faqLangIncomplete")})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className={activeFaqLocale === "en" ? "space-y-3" : "hidden"}>
              <div>
                <label
                  htmlFor="faq-en-question"
                  className="block text-xs font-semibold text-ink"
                >
                  {t("questionLabel")} (EN)
                </label>
                <Input
                  id="faq-en-question"
                  maxLength={PUBLIC_CONTENT_LIMITS.question}
                  disabled={isFaqSaving}
                  {...faqForm.register("enQuestion")}
                  className="mt-1 h-9 rounded-none border-line bg-white text-[13px]"
                />
              </div>
              <div>
                <label
                  htmlFor="faq-en-answer"
                  className="block text-xs font-semibold text-ink"
                >
                  {t("answerLabel")} (EN)
                </label>
                <textarea
                  id="faq-en-answer"
                  rows={3}
                  maxLength={PUBLIC_CONTENT_LIMITS.answer}
                  disabled={isFaqSaving}
                  {...faqForm.register("enAnswer")}
                  className="mt-1 w-full rounded-none border border-line bg-white p-2.5 text-[13px]"
                />
              </div>
            </div>

            <div className={activeFaqLocale === "rw" ? "space-y-3" : "hidden"}>
              <div>
                <label
                  htmlFor="faq-rw-question"
                  className="block text-xs font-semibold text-ink"
                >
                  {t("questionLabel")} (RW)
                </label>
                <Input
                  id="faq-rw-question"
                  maxLength={PUBLIC_CONTENT_LIMITS.question}
                  disabled={isFaqSaving}
                  {...faqForm.register("rwQuestion")}
                  className="mt-1 h-9 rounded-none border-line bg-white text-[13px]"
                />
              </div>
              <div>
                <label
                  htmlFor="faq-rw-answer"
                  className="block text-xs font-semibold text-ink"
                >
                  {t("answerLabel")} (RW)
                </label>
                <textarea
                  id="faq-rw-answer"
                  rows={3}
                  maxLength={PUBLIC_CONTENT_LIMITS.answer}
                  disabled={isFaqSaving}
                  {...faqForm.register("rwAnswer")}
                  className="mt-1 w-full rounded-none border border-line bg-white p-2.5 text-[13px]"
                />
              </div>
            </div>
          </div>
        </form>
      </ModalDialog>
    </AdminShellSection>
  );
}
