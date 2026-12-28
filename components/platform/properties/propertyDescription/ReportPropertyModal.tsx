import { useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import { useAuthSession } from "@/hooks/query/useAuthSession";
import { submitPublicPropertyReport } from "@/lib/api/property-report.api";
import {
  getReportUploadLimits,
  mapPropertyReportErrorKey,
  validateReportCategory,
  validateReportDescription,
  validateReportFileSelection,
  type PublicPropertyReportCategory,
} from "@/utils/property-report";
import { ReportPropertyForm } from "./ReportPropertyForm";

interface ReportPropertyModalProps {
  open: boolean;
  onClose: () => void;
  propertyId: string;
  unitId?: string;
  propertyTitle: string;
}

export function ReportPropertyModal({ open, onClose, propertyId, unitId, propertyTitle }: ReportPropertyModalProps) {
  const t = useTranslations("properties.details.leads.report");
  const { data: session } = useAuthSession({ skipAuthRefresh: true, refetchOnWindowFocus: false });
  const isAuthenticated = Boolean(session?.id);
  const limits = getReportUploadLimits(isAuthenticated);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [category, setCategory] = useState<PublicPropertyReportCategory | "">("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleClose = () => {
    if (isSubmitting) return;
    setCategory("");
    setDescription("");
    setFiles([]);
    setFormError(null);
    setSubmitted(false);
    onClose();
  };

  const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (picked.length === 0) return;
    const err = validateReportFileSelection(files, picked, isAuthenticated);
    if (err === "tooManyFiles") return setFormError(t("validationTooManyFiles", { maxFiles: limits.maxFiles }));
    if (err === "invalidFileType") return setFormError(t("validationInvalidFileType"));
    if (err === "fileTooLarge") return setFormError(t("validationFileTooLarge", { maxMb: limits.maxMb }));
    setFormError(null);
    setFiles((prev) => [...prev, ...picked]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validateReportCategory(category)) return setFormError(t("validationCategory"));
    const descErr = validateReportDescription(description);
    if (descErr === "required") return setFormError(t("validationRequired"));
    if (descErr === "tooShort") return setFormError(t("validationTooShort"));
    if (descErr === "tooLong") return setFormError(t("validationTooLong"));

    setIsSubmitting(true);
    setFormError(null);
    try {
      await submitPublicPropertyReport({ propertyId, category, description, unitId, files });
      setSubmitted(true);
    } catch (error) {
      const status = (error as { status?: number; response?: { status?: number } })?.response?.status
        ?? (error as { status?: number })?.status;
      setFormError(t(mapPropertyReportErrorKey(status)));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={handleClose}
      disableClose={isSubmitting}
      title={submitted ? t("successTitle") : t("title")}
      description={submitted ? undefined : t("description", { propertyTitle })}
      footer={
        submitted
          ? <Button type="button" onClick={handleClose} className="rounded-none bg-brand text-xs font-semibold text-white">{t("done")}</Button>
          : <Button type="submit" form="report-property-form" disabled={isSubmitting} className="rounded-none bg-brand text-xs font-semibold text-white">{isSubmitting ? t("submitting") : t("submit")}</Button>
      }
    >
      {submitted ? (
        <div className="space-y-4 text-sm text-body">
          <div className="flex items-start gap-2.5 border border-emerald-200 bg-emerald-50 p-3.5 text-emerald-900">
            <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <p className="leading-relaxed">{t("successBody")}</p>
          </div>
          <p className="text-xs text-faint">{t("privacyNote")}</p>
        </div>
      ) : (
        <ReportPropertyForm category={category} onCategoryChange={setCategory} description={description} onDescriptionChange={setDescription} files={files} onFilesChange={handleFilesChange} onRemoveFile={(idx) => setFiles((prev) => prev.filter((_, i) => i !== idx))} fileInputRef={fileInputRef} limits={limits} formError={formError} onSubmit={handleSubmit} />
      )}
    </ModalDialog>
  );
}
