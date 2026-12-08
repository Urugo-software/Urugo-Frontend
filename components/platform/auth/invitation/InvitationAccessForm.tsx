import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface InvitationAccessFormProps {
  requestIdInput: string;
  capabilityInput: string;
  onRequestIdChange: (value: string) => void;
  onCapabilityChange: (value: string) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}

export function InvitationAccessForm({
  requestIdInput,
  capabilityInput,
  onRequestIdChange,
  onCapabilityChange,
  onSubmit,
}: InvitationAccessFormProps) {
  const t = useTranslations("auth.invitationActivation");

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block space-y-1.5 text-sm font-medium text-ink">
        {t("requestIdLabel")}
        <Input
          value={requestIdInput}
          onChange={(event) => onRequestIdChange(event.target.value)}
          autoComplete="off"
          placeholder={t("requestIdPlaceholder")}
          className="h-10 rounded-none border-line font-mono text-sm"
          required
        />
      </label>
      <label className="block space-y-1.5 text-sm font-medium text-ink">
        {t("capabilityLabel")}
        <Input
          value={capabilityInput}
          onChange={(event) => onCapabilityChange(event.target.value)}
          autoComplete="off"
          spellCheck={false}
          placeholder={t("capabilityPlaceholder")}
          className="h-10 rounded-none border-line font-mono text-sm"
          required
        />
      </label>
      <p className="text-xs leading-relaxed text-body">{t("secretHandling")}</p>
      <Button type="submit" className="h-10 w-full cursor-pointer rounded-none bg-ink text-white hover:bg-black">
        {t("continue")}
      </Button>
    </form>
  );
}
