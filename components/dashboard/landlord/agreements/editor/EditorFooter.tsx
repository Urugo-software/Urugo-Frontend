import { ArrowLeft, ArrowRight, Eye, Save, Send } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export type AgreementEditorMode = "agreement" | "template" | "onboarding";

interface Props {
  mode?: AgreementEditorMode;
  onSave: () => void;
  onSendToRenter: () => void;
  onBack?: () => void;
  onNextStep?: () => void;
  onSendForReview?: () => void;
  isSaving?: boolean;
}

export function EditorFooter({
  mode = "agreement",
  onSave,
  onSendToRenter,
  onBack,
  onNextStep,
  onSendForReview,
  isSaving = false,
}: Props) {
  const t = useTranslations("landlord.agreements.editor");

  if (mode === "template") {
    return (
      <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-line bg-white px-4 py-4 sm:px-8 lg:px-12">
        <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
          <Button type="button" disabled={isSaving} onClick={onSave} className="h-10 cursor-pointer gap-2 rounded-none bg-ink px-5 text-xs font-semibold text-white hover:bg-black disabled:opacity-60">
            <Save aria-hidden="true" className="size-3.5" />
            <span>{isSaving ? t("savingTemplate") : t("saveTemplate")}</span>
          </Button>
        </motion.div>
      </div>
    );
  }

  if (mode === "onboarding") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-white pt-6">
        {onBack ? (
          <motion.div whileHover={{ x: -2 }} whileTap={{ scale: 0.98 }}>
            <Button type="button" variant="outline" onClick={onBack} className="group h-10 cursor-pointer gap-2 rounded-none border-line px-4 text-xs font-semibold text-ink hover:border-ink hover:bg-surface">
              <ArrowLeft aria-hidden="true" className="size-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
              <span>{t("backStep")}</span>
            </Button>
          </motion.div>
        ) : <span />}

        <div className="flex flex-wrap items-center gap-2.5">
          {onSendForReview && (
            <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
              <Button type="button" variant="outline" onClick={onSendForReview} className="h-10 cursor-pointer gap-2 rounded-none border-line px-4 text-xs font-semibold text-ink hover:border-ink hover:bg-surface">
                <Eye aria-hidden="true" className="size-3.5" />
                <span>{t("sendForReview")}</span>
              </Button>
            </motion.div>
          )}
          <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
            <Button type="button" onClick={onNextStep ?? onSave} className="group h-10 cursor-pointer gap-2 rounded-none bg-ink px-5 text-xs font-semibold text-white hover:bg-black">
              <span>{t("nextStep")}</span>
              <ArrowRight aria-hidden="true" className="size-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </Button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-line bg-white px-4 py-4 sm:px-8 lg:px-16">
      <Button type="button" variant="outline" onClick={onSave} className="h-9 cursor-pointer rounded-none border-line px-4 text-[12.5px] font-medium">
        <Save className="mr-1 size-3.5" />
        <span>{t("saveChanges")}</span>
      </Button>
      <Button type="button" onClick={onSendToRenter} className="h-9 cursor-pointer rounded-none bg-ink px-5 text-[12.5px] font-semibold text-white hover:bg-black">
        <Send className="mr-1.5 size-3.5" />
        <span>{t("sendToRenter")}</span>
      </Button>
    </div>
  );
}
