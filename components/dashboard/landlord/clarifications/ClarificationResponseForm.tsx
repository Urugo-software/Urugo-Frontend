import { useRef, useState } from "react";
import { Paperclip, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  CLARIFICATION_ALLOWED_MIMES,
  CLARIFICATION_RESPONSE_MAX,
  formatFileSize,
  mapClarificationErrorKey,
  validateClarificationFiles,
  validateClarificationResponse,
} from "@/utils/landlord-clarifications";

interface ClarificationResponseFormProps {
  clarificationId: string;
  isSubmitting: boolean;
  onSubmit: (payload: { clarificationId: string; response: string; files: File[] }) => Promise<void>;
}

export function ClarificationResponseForm({
  clarificationId,
  isSubmitting,
  onSubmit,
}: ClarificationResponseFormProps) {
  const t = useTranslations("landlord.clarifications");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [response, setResponse] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (picked.length === 0) return;
    const err = validateClarificationFiles(files, picked);
    if (err === "tooManyFiles") return setError(t("validationTooManyFiles"));
    if (err === "invalidFileType") return setError(t("validationInvalidFileType"));
    if (err === "fileTooLarge") return setError(t("validationFileTooLarge"));
    setError(null);
    setFiles((prev) => [...prev, ...picked]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const descErr = validateClarificationResponse(response);
    if (descErr === "required") return setError(t("validationRequired"));
    if (descErr === "tooShort") return setError(t("validationTooShort"));
    if (descErr === "tooLong") return setError(t("validationTooLong"));

    setError(null);
    try {
      await onSubmit({ clarificationId, response, files });
      setResponse("");
      setFiles([]);
    } catch (err) {
      const status = (err as { status?: number; response?: { status?: number } })?.response?.status
        ?? (err as { status?: number })?.status;
      setError(t(mapClarificationErrorKey(status)));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 border-t border-line pt-4" noValidate>
      {error ? (
        <p role="alert" className="border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">{error}</p>
      ) : null}
      <div>
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={`clarif-resp-${clarificationId}`} className="text-xs font-semibold text-ink">{t("responseLabel")}</label>
          <span className="text-xs tabular-nums text-faint">{t("charCount", { count: response.length, max: CLARIFICATION_RESPONSE_MAX })}</span>
        </div>
        <textarea
          id={`clarif-resp-${clarificationId}`}
          rows={4}
          maxLength={CLARIFICATION_RESPONSE_MAX}
          value={response}
          onChange={(e) => setResponse(e.target.value)}
          placeholder={t("responsePlaceholder")}
          className="mt-1.5 w-full rounded-none border border-line bg-white p-2.5 text-sm text-ink focus:border-ink focus:outline-none"
        />
      </div>
      <div>
        <p className="text-xs font-semibold text-ink">{t("filesLabel")}</p>
        <p className="mt-1 text-xs leading-relaxed text-body">{t("filesHelper")}</p>
        <p className="mt-0.5 text-xs text-faint">{t("filesLimits")}</p>
        <input ref={fileInputRef} type="file" multiple accept={CLARIFICATION_ALLOWED_MIMES.join(",")} onChange={handleFilesChange} className="sr-only" aria-label={t("filesLabel")} />
        <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} className="mt-2 h-9 gap-1.5 rounded-none border-line text-xs font-semibold text-ink hover:bg-surface hover:text-ink">
          <Paperclip aria-hidden="true" className="size-3.5" />
          {t("addFiles")}
        </Button>
        {files.length > 0 ? (
          <ul className="mt-2.5 divide-y divide-line border border-line">
            {files.map((file, idx) => (
              <li key={`${file.name}-${idx}`} className="flex items-center justify-between gap-2 px-3 py-2 text-xs text-ink">
                <span className="truncate">{file.name} <span className="text-faint">({formatFileSize(file.size)})</span></span>
                <button type="button" aria-label={t("removeFile", { name: file.name })} onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))} className="shrink-0 text-faint hover:text-ink">
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting} className="h-10 rounded-none bg-brand px-5 text-xs font-semibold text-white hover:bg-brand/90 hover:text-white">
          {isSubmitting ? t("submitting") : t("submit")}
        </Button>
      </div>
    </form>
  );
}
