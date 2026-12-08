import { AlertTriangle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { getPlaceholderDisplayLabel } from "@/utils/agreement-utils";

export interface PlaceholderWarningState {
  action: "update" | "delete";
  articleNumber: number;
  articleTitle: string;
  placeholders: string[];
}

interface PlaceholderWarningModalProps {
  warning: PlaceholderWarningState | null;
  onApprove: () => void;
  onDecline: () => void;
}

export function PlaceholderWarningModal({
  warning,
  onApprove,
  onDecline,
}: PlaceholderWarningModalProps) {
  const t = useTranslations("landlord.agreements.editor.placeholderWarning");
  const locale = useLocale() === "rw" ? "rw" : "en";

  if (!warning) return null;

  const isDelete = warning.action === "delete";
  const articleLabel =
    warning.articleTitle.trim() ||
    t("untitledArticle", { number: warning.articleNumber });

  return (
    <ModalDialog
      open
      onClose={onDecline}
      variant="alert"
      maxWidthClassName="max-w-lg"
      title={isDelete ? t("deleteTitle") : t("updateTitle")}
      description={
        isDelete
          ? t("deleteDescription", {
              number: warning.articleNumber,
              title: articleLabel,
            })
          : t("updateDescription", {
              number: warning.articleNumber,
              title: articleLabel,
            })
      }
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onDecline}
            className="h-8.5 cursor-pointer rounded-none border-line px-4 text-xs"
          >
            {t("decline")}
          </Button>
          <Button
            type="button"
            onClick={onApprove}
            className={`h-8.5 cursor-pointer rounded-none px-4 text-xs font-semibold text-white ${
              isDelete
                ? "bg-red-600 hover:bg-red-700"
                : "bg-ink hover:bg-black"
            }`}
          >
            {isDelete ? t("approveDelete") : t("approveUpdate")}
          </Button>
        </>
      }
    >
      <div className="space-y-3 text-[12.5px]">
        <div className="flex items-start gap-2 border border-amber-300 bg-amber-50/70 p-3 text-amber-950">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-700" />
          <p className="leading-relaxed">
            {isDelete ? t("deleteBody") : t("updateBody")}
          </p>
        </div>

        <div className="space-y-1.5">
          <span className="block text-[11.5px] font-semibold uppercase tracking-wider text-faint">
            {t("affectedFieldsLabel")}
          </span>
          <ul className="space-y-1.5 border border-line bg-surface/20 p-3">
            {warning.placeholders.map((token) => (
              <li
                key={token}
                className="flex flex-wrap items-center justify-between gap-2 text-[12.5px]"
              >
                <span className="font-medium text-ink">
                  {getPlaceholderDisplayLabel(token, locale)}
                </span>
                <code className="bg-surface px-1.5 py-0.5 font-mono text-[11.5px] text-faint">
                  {`{{${token}}}`}
                </code>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </ModalDialog>
  );
}
