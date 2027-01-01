"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdminWorkspace } from "@/store/admin-workspace.store";
import type { PublicFaqItem } from "@/types/admin";
import { createSafeId } from "@/utils/format";
import { AdminShellSection } from "../shared/AdminShellSection";
import { PublicAnnouncementSection } from "./PublicAnnouncementSection";
import { PublicFaqsSection, normalizeFaqAudience } from "./PublicFaqsSection";
import { SupportContactsSection } from "./SupportContactsSection";
import type { FaqFormValues, PublicSettingsFormValues } from "./types";

export function AdminPublicContentView() {
  const t = useTranslations("admin.publicContent");
  const tActions = useTranslations("common.actions");
  const tCommon = useTranslations("admin.common");

  const publicContent = useAdminWorkspace((s) => s.publicContent);
  const properties = useAdminWorkspace((s) => s.properties);
  const updatePublicContent = useAdminWorkspace((s) => s.updatePublicContent);

  const [faqsDraft, setFaqsDraft] = useState<PublicFaqItem[] | null>(null);
  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const featuredIds = publicContent.featuredPropertyIds;
  const faqs = faqsDraft ?? publicContent.faqs;

  const verifiedProperties = properties.filter(
    (p) => p.verification === "Verified" && !p.isSuspended,
  );

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<PublicSettingsFormValues>({
    defaultValues: {
      enabled: publicContent.announcement.enabled,
      title: publicContent.announcement.title,
      message: publicContent.announcement.message,
      ctaLabel: publicContent.announcement.ctaLabel,
      ctaHref: publicContent.announcement.ctaHref,
      supportPhone: publicContent.supportPhone,
      supportEmail: publicContent.supportEmail,
      reason: "",
    },
  });

  const faqForm = useForm<FaqFormValues>({
    defaultValues: { audience: "Home Seeker", question: "", answer: "" },
  });

  const watched = watch();
  const hasUnsavedChanges = isDirty || faqsDraft !== null;

  const openAddFaq = () => {
    setEditingFaqId(null);
    faqForm.reset({ audience: "Home Seeker", question: "", answer: "" });
    setFaqModalOpen(true);
  };

  const openEditFaq = (faq: PublicFaqItem) => {
    setEditingFaqId(faq.id);
    faqForm.reset({
      audience: normalizeFaqAudience(faq.audience) ?? "Home Seeker",
      question: faq.question,
      answer: faq.answer,
    });
    setFaqModalOpen(true);
  };

  const handleSaveFaq = faqForm.handleSubmit((values) => {
    if (editingFaqId) {
      setFaqsDraft(
        faqs.map((f) => (f.id === editingFaqId ? { ...f, ...values } : f)),
      );
    } else {
      setFaqsDraft([...faqs, { id: createSafeId("faq"), ...values }]);
    }
    setFeedback(null);
    setFaqModalOpen(false);
    setEditingFaqId(null);
  });

  const handleDiscard = () => {
    reset({
      enabled: publicContent.announcement.enabled,
      title: publicContent.announcement.title,
      message: publicContent.announcement.message,
      ctaLabel: publicContent.announcement.ctaLabel,
      ctaHref: publicContent.announcement.ctaHref,
      supportPhone: publicContent.supportPhone,
      supportEmail: publicContent.supportEmail,
      reason: "",
    });
    setFaqsDraft(null);
    setFeedback(null);
  };

  const onSaveAll = (values: PublicSettingsFormValues) => {
    setFeedback(null);
    try {
      updatePublicContent(
        {
          announcement: {
            enabled: values.enabled,
            title: values.title.trim(),
            message: values.message.trim(),
            ctaLabel: values.ctaLabel.trim(),
            ctaHref: values.ctaHref.trim(),
          },
          featuredPropertyIds: publicContent.featuredPropertyIds,
          faqs,
          supportPhone: values.supportPhone.trim(),
          supportEmail: values.supportEmail.trim(),
        },
        values.reason.trim(),
      );
      reset({
        enabled: values.enabled,
        title: values.title.trim(),
        message: values.message.trim(),
        ctaLabel: values.ctaLabel.trim(),
        ctaHref: values.ctaHref.trim(),
        supportPhone: values.supportPhone.trim(),
        supportEmail: values.supportEmail.trim(),
        reason: "",
      });
      setFaqsDraft(null);
      setFeedback({ kind: "success", text: t("savedToast") });
      toast.success(t("savedToast"));
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : tCommon("actionFailed");
      setFeedback({ kind: "error", text: msg });
      toast.error(msg);
    }
  };

  return (
    <AdminShellSection
      title={t("title")}
      description={t("description")}
      hideBadge={false}
      badgeText={t("localWorkspaceBadge")}
    >
      <div className="space-y-4">
        <p className="text-xs text-amber-800">{t("localWorkspaceNotice")}</p>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="border border-line bg-white px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-body">
              {t("summaryBannerLabel")}
            </p>
            <p
              className={`mt-1 text-[13px] font-bold ${
                watched.enabled ? "text-emerald-700" : "text-body"
              }`}
            >
              {watched.enabled ? t("statusActive") : t("statusInactive")}
            </p>
          </div>
          <div className="border border-line bg-white px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-body">
              {t("summaryFeaturedLabel")}
            </p>
            <p className="mt-1 text-[13px] font-bold tabular-nums text-ink">
              {featuredIds.length} / {verifiedProperties.length}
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
            role="status"
            className={`text-xs font-semibold ${
              feedback.kind === "success" ? "text-emerald-700" : "text-rose-700"
            }`}
          >
            {feedback.text}
          </p>
        ) : null}

        <form onSubmit={handleSubmit(onSaveAll)} className="space-y-5">
          <PublicAnnouncementSection
            register={register}
            errors={errors}
            enabled={watched.enabled}
            title={watched.title}
            message={watched.message}
            ctaLabel={watched.ctaLabel}
            ctaHref={watched.ctaHref}
          />

          <section className="flex flex-wrap items-center justify-between gap-4 border border-line bg-white p-5">
            <div className="space-y-1">
              <h3 className="text-[13px] font-bold text-ink">
                {t("featuredTitle")}
              </h3>
              <p className="text-xs text-body">
                {t("featuredMovedDesc", { count: featuredIds.length })}
              </p>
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
            onAdd={openAddFaq}
            onEdit={openEditFaq}
            onRemove={(id) => {
              setFaqsDraft(faqs.filter((f) => f.id !== id));
              setFeedback(null);
            }}
          />

          <SupportContactsSection
            register={register}
            errors={errors}
            hasUnsavedChanges={hasUnsavedChanges}
            isSaving={isSubmitting}
            onDiscard={handleDiscard}
          />
        </form>
      </div>

      <ModalDialog
        open={faqModalOpen}
        onClose={() => {
          setFaqModalOpen(false);
          setEditingFaqId(null);
        }}
        title={editingFaqId ? t("editFaq") : t("addFaq")}
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setFaqModalOpen(false);
                setEditingFaqId(null);
              }}
              className="h-9 rounded-none border-line text-xs font-semibold"
            >
              {tActions("cancel")}
            </Button>
            <Button
              type="submit"
              form="public-faq-form"
              className="h-9 rounded-none border border-ink bg-white px-4 text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
            >
              {editingFaqId ? tActions("saveChanges") : tActions("add")}
            </Button>
          </>
        }
      >
        <form id="public-faq-form" onSubmit={handleSaveFaq} className="space-y-3">
          <div>
            <label
              htmlFor="faq-audience"
              className="block text-xs font-semibold text-ink"
            >
              {t("audienceLabel")}
            </label>
            <select
              id="faq-audience"
              {...faqForm.register("audience")}
              className="mt-1 h-9 w-full rounded-none border border-line bg-white px-3 text-[13px]"
            >
              <option value="All">{t("audienceTargetAll")}</option>
              <option value="Home Seeker">{t("audienceHomeSeeker")}</option>
              <option value="Landlord">{t("audienceLandlord")}</option>
              <option value="Renter">{t("audienceRenter")}</option>
            </select>
            <p className="mt-1 text-[11px] text-body">
              {t("audienceAllHint")}
            </p>
          </div>
          <div>
            <label
              htmlFor="faq-question"
              className="block text-xs font-semibold text-ink"
            >
              {t("questionLabel")} *
            </label>
            <Input
              id="faq-question"
              {...faqForm.register("question", {
                required: t("questionRequired"),
              })}
              className="mt-1 h-9 rounded-none border-line bg-white text-[13px]"
            />
            {faqForm.formState.errors.question ? (
              <p className="mt-1 text-xs text-rose-700">
                {faqForm.formState.errors.question.message}
              </p>
            ) : null}
          </div>
          <div>
            <label
              htmlFor="faq-answer"
              className="block text-xs font-semibold text-ink"
            >
              {t("answerLabel")} *
            </label>
            <textarea
              id="faq-answer"
              rows={3}
              {...faqForm.register("answer", {
                required: t("answerRequired"),
              })}
              className="mt-1 w-full rounded-none border border-line bg-white p-2.5 text-[13px]"
            />
            {faqForm.formState.errors.answer ? (
              <p className="mt-1 text-xs text-rose-700">
                {faqForm.formState.errors.answer.message}
              </p>
            ) : null}
          </div>
        </form>
      </ModalDialog>
    </AdminShellSection>
  );
}
