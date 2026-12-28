import { Paperclip, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  ALLOWED_REPORT_MIME_TYPES,
  REPORT_CATEGORIES,
  REPORT_DESCRIPTION_MAX,
  type PublicPropertyReportCategory,
  type ReportUploadLimits,
} from "@/utils/property-report";

interface ReportPropertyFormProps {
  category: PublicPropertyReportCategory | "";
  onCategoryChange: (value: PublicPropertyReportCategory | "") => void;
  description: string;
  onDescriptionChange: (value: string) => void;
  files: File[];
  onFilesChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveFile: (index: number) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  limits: ReportUploadLimits;
  formError: string | null;
  onSubmit: (e: React.FormEvent) => void;
}

export function ReportPropertyForm({
  category,
  onCategoryChange,
  description,
  onDescriptionChange,
  files,
  onFilesChange,
  onRemoveFile,
  fileInputRef,
  limits,
  formError,
  onSubmit,
}: ReportPropertyFormProps) {
  const t = useTranslations("properties.details.leads.report");

  return (
    <form id="report-property-form" onSubmit={onSubmit} className="space-y-4" noValidate>
      {formError ? <p role="alert" className="border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">{formError}</p> : null}
      <div>
        <label htmlFor="report-category" className="block text-xs font-semibold text-ink">{t("categoryLabel")}</label>
        <select
          id="report-category"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value as PublicPropertyReportCategory | "")}
          className="mt-1.5 h-10 w-full rounded-none border border-line bg-white px-3 text-sm text-ink focus:border-ink focus:outline-none"
        >
          <option value="">{t("categoryPlaceholder")}</option>
          {REPORT_CATEGORIES.map((cat) => <option key={cat} value={cat}>{t(`categories.${cat}`)}</option>)}
        </select>
      </div>
      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="report-description" className="text-xs font-semibold text-ink">{t("descriptionLabel")}</label>
          <span className="text-xs tabular-nums text-faint">{t("charCount", { count: description.length, max: REPORT_DESCRIPTION_MAX })}</span>
        </div>
        <textarea
          id="report-description"
          rows={4}
          maxLength={REPORT_DESCRIPTION_MAX}
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder={t("descriptionPlaceholder")}
          className="mt-1.5 w-full rounded-none border border-line bg-white p-2.5 text-sm text-ink focus:border-ink focus:outline-none"
        />
      </div>
      <div>
        <p className="text-xs font-semibold text-ink">{t("evidenceLabel")}</p>
        <p className="mt-1 text-xs leading-relaxed text-faint">{t("evidenceHint", { maxFiles: limits.maxFiles, maxMb: limits.maxMb })}</p>
        <input ref={fileInputRef} type="file" multiple accept={ALLOWED_REPORT_MIME_TYPES.join(",")} onChange={onFilesChange} className="sr-only" aria-label={t("evidenceLabel")} />
        <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} className="mt-2 h-9 gap-1.5 rounded-none border-line text-xs font-semibold text-ink">
          <Paperclip aria-hidden="true" className="size-3.5" />
          {t("addFiles")}
        </Button>
        {files.length > 0 ? (
          <ul className="mt-2.5 divide-y divide-line border border-line">
            {files.map((file, idx) => (
              <li key={`${file.name}-${idx}`} className="flex items-center justify-between gap-2 px-3 py-2 text-xs text-ink">
                <span className="truncate">{file.name}</span>
                <button type="button" aria-label={t("removeFile", { name: file.name })} onClick={() => onRemoveFile(idx)} className="shrink-0 text-faint hover:text-ink">
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <p className="text-xs text-faint">{t("privacyNote")}</p>
    </form>
  );
}
