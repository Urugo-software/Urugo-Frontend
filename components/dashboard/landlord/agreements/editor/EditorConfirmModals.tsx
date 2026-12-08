import { useTranslations } from "next-intl";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import type { AgreementLanguage } from "@/types/agreement.types";

interface EditorConfirmModalsProps {
  pendingLanguage: AgreementLanguage | null;
  pendingNavigation: { targetUrl: string; isBackAction: boolean } | null;
  onCancelLanguageSwitch: () => void;
  onConfirmLanguageSwitch: () => void;
  onCancelNavigateAway: () => void;
  onConfirmNavigateAway: () => void;
}

export function EditorConfirmModals({
  pendingLanguage,
  pendingNavigation,
  onCancelLanguageSwitch,
  onConfirmLanguageSwitch,
  onCancelNavigateAway,
  onConfirmNavigateAway,
}: EditorConfirmModalsProps) {
  const t = useTranslations("landlord.agreements.editor");
  const tLangs = useTranslations("landlord.agreements.languageNames");
  const tCommon = useTranslations("common");
  const pendingLangLabel = tLangs(pendingLanguage === "rw" ? "rw" : "en");

  return (
    <>
      <ModalDialog
        open={pendingLanguage !== null}
        onClose={onCancelLanguageSwitch}
        variant="alert"
        maxWidthClassName="max-w-md"
        title={t("switchLanguageModal.title")}
        description={t("switchLanguageModal.description")}
        footer={
          <>
            <Button type="button" variant="outline" onClick={onCancelLanguageSwitch} className="h-8.5 cursor-pointer rounded-none border-line px-4 text-xs">
              {tCommon("actions.cancel")}
            </Button>
            <Button type="button" onClick={onConfirmLanguageSwitch} className="h-8.5 cursor-pointer rounded-none bg-ink px-4 text-xs font-semibold text-white hover:bg-black">
              {t("switchLanguageModal.confirm", { language: pendingLangLabel })}
            </Button>
          </>
        }
      >
        <p className="text-xs leading-relaxed text-body">
          {t.rich("switchLanguageModal.body", {
            language: pendingLangLabel,
            strong: (chunks) => <strong>{chunks}</strong>,
          })}
        </p>
      </ModalDialog>

      <ModalDialog
        open={pendingNavigation !== null}
        onClose={onCancelNavigateAway}
        variant="alert"
        maxWidthClassName="max-w-md"
        title={t("unsavedModal.title")}
        description={t("unsavedModal.description")}
        footer={
          <>
            <Button type="button" variant="outline" onClick={onCancelNavigateAway} className="h-8.5 cursor-pointer rounded-none border-line px-4 text-xs">
              {t("unsavedModal.stay")}
            </Button>
            <Button type="button" onClick={onConfirmNavigateAway} className="h-8.5 cursor-pointer rounded-none bg-red-600 px-4 text-xs font-semibold text-white hover:bg-red-700">
              {t("unsavedModal.discard")}
            </Button>
          </>
        }
      >
        <p className="text-xs leading-relaxed text-body">{t("unsavedModal.body")}</p>
      </ModalDialog>
    </>
  );
}
