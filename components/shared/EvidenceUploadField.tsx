import { useRef, useState } from "react";
import { Loader2, Upload } from "lucide-react";
import toast from "react-hot-toast";
import { uploadLandlordDebtEvidence, uploadRenterDebtEvidence } from "@/api/renter-history.api";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { extractApiErrorMessage } from "@/utils/rental-debt";

const MAX_UPLOAD_FILES = 5;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

interface EvidenceUploadFieldProps {
  id: string;
  role: "landlord" | "renter";
  label: string;
  uploadLabel: string;
  uploadingLabel: string;
  uploadErrorLabel?: string;
  batchLimitErrorLabel?: string;
  fileSizeErrorLabel?: string;
  value: string;
  onChange: (nextValue: string) => void;
  error?: string;
}

export function EvidenceUploadField({
  id,
  role,
  label,
  uploadLabel,
  uploadingLabel,
  uploadErrorLabel,
  batchLimitErrorLabel,
  fileSizeErrorLabel,
  value,
  onChange,
  error,
}: EvidenceUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  async function handleFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (selected.length === 0) return;
    if (selected.length > MAX_UPLOAD_FILES) {
      toast.error(batchLimitErrorLabel ?? uploadErrorLabel ?? "");
      return;
    }
    if (selected.some((file) => file.size > MAX_UPLOAD_BYTES)) {
      toast.error(fileSizeErrorLabel ?? uploadErrorLabel ?? "");
      return;
    }

    setIsUploading(true);
    try {
      const uploader = role === "landlord" ? uploadLandlordDebtEvidence : uploadRenterDebtEvidence;
      const urls = await uploader(selected);
      const existing = value
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
      const merged = Array.from(new Set([...existing, ...urls]));
      onChange(merged.join("\n"));
    } catch (err) {
      toast.error(extractApiErrorMessage(err, uploadErrorLabel ?? ""));
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <Field>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex cursor-pointer items-center gap-1.5 border border-line bg-surface px-2.5 py-1 text-[11.5px] font-semibold text-ink transition-colors hover:border-ink disabled:opacity-60"
        >
          {isUploading ? (
            <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
          ) : (
            <Upload aria-hidden="true" className="size-3.5" />
          )}
          <span>{isUploading ? uploadingLabel : uploadLabel}</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,application/pdf"
          className="sr-only"
          onChange={(e) => void handleFiles(e)}
        />
      </div>
      <textarea
        id={id}
        rows={2}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://..."
        className="w-full rounded-none border border-line bg-white p-2.5 font-mono text-xs text-ink"
      />
      {error && <FieldError>{error}</FieldError>}
    </Field>
  );
}
