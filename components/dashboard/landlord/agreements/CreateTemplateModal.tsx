import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useCreateAgreementTemplate } from "@/hooks/query/agreement-templates.hooks";
import type { AgreementLanguage } from "@/types/agreement.types";
import { generateConditionalStandardArticles } from "@/utils/agreement-utils";
import { extractApiErrorMessage } from "@/utils/rental-debt";

interface CreateTemplateModalProps {
  open: boolean;
  onClose: () => void;
}

export function CreateTemplateModal({ open, onClose }: CreateTemplateModalProps) {
  const router = useRouter();
  const t = useTranslations("landlord.agreements.templates.createModal");
  const createTemplate = useCreateAgreementTemplate();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [language, setLanguage] = useState<AgreementLanguage>("en");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrorMsg(null);
    const trimmed = name.trim();
    if (trimmed.length < 3) {
      setErrorMsg(t("nameError"));
      return;
    }
    try {
      const created = await createTemplate.mutateAsync({
        name: trimmed,
        description: description.trim() || undefined,
        language,
        articles: generateConditionalStandardArticles(language, {}),
      });
      toast.success(t("toastCreated"));
      setName("");
      setDescription("");
      onClose();
      router.push(`/landlord/agreements/templates/${encodeURIComponent(created.id)}/edit`);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t("createFailed")));
    }
  }

  return (
    <ModalDialog open={open} onClose={onClose} title={t("title")} description={t("description")} maxWidthClassName="max-w-lg">
      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4 text-xs">
        <Field>
          <FieldLabel htmlFor="tpl-name">{t("nameLabel")}</FieldLabel>
          <Input id="tpl-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={t("namePlaceholder")} className="h-10 rounded-none border-line" />
        </Field>
        <Field>
          <FieldLabel htmlFor="tpl-desc">{t("descLabel")}</FieldLabel>
          <textarea id="tpl-desc" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder={t("descPlaceholder")} className="w-full border border-line bg-white p-2.5 text-xs text-ink" />
        </Field>
        <Field>
          <FieldLabel>{t("languageLabel")}</FieldLabel>
          <div className="grid grid-cols-2 gap-2">
            {(["en", "rw"] as AgreementLanguage[]).map((lang) => (
              <button
                key={lang}
                type="button"
                aria-pressed={language === lang}
                onClick={() => setLanguage(lang)}
                className={`h-9 cursor-pointer border text-xs font-semibold transition-colors ${
                  language === lang ? "border-ink bg-ink text-white" : "border-line bg-white text-body hover:border-ink/40"
                }`}
              >
                {lang === "en" ? "English" : "Kinyarwanda"}
              </button>
            ))}
          </div>
        </Field>
        {errorMsg && <FieldError>{errorMsg}</FieldError>}
        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button type="button" variant="outline" onClick={onClose} className="rounded-none">{t("cancel")}</Button>
          <Button type="submit" disabled={createTemplate.isPending} className="rounded-none bg-ink text-white hover:bg-black">
            {createTemplate.isPending ? t("creating") : t("submit")}
          </Button>
        </div>
      </form>
    </ModalDialog>
  );
}
