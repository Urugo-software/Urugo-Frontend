import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { useTranslations } from "next-intl";

export function InvitationCompleteCard() {
  const t = useTranslations("auth.invitationActivation");

  return (
    <div className="space-y-5">
      <div
        role="status"
        className="flex items-start gap-3 border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-950"
      >
        <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-emerald-700" />
        <div className="space-y-1">
          <p className="font-medium">{t("activationSuccess")}</p>
          <p className="text-xs leading-relaxed text-emerald-900/90">{t("noTenancyNote")}</p>
        </div>
      </div>

      <Link
        href="/auth/sign-in"
        className="flex h-10 w-full items-center justify-center bg-ink text-sm font-semibold text-white transition-colors hover:bg-black"
      >
        {t("goToLogin")}
      </Link>
    </div>
  );
}
