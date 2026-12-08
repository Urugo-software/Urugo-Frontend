import Link from "next/link";
import { Mail } from "lucide-react";
import { useTranslations } from "next-intl";

interface InvitationLinkNoticeProps {
  mode: "invalid" | "resent";
}

export function InvitationLinkNotice({ mode }: InvitationLinkNoticeProps) {
  const t = useTranslations("auth.invitationActivation");
  const isResent = mode === "resent";

  return (
    <div className="space-y-5">
      <div
        role={isResent ? "status" : undefined}
        className={`flex items-start gap-3 border p-4 text-xs leading-relaxed ${
          isResent
            ? "border-emerald-200 bg-emerald-50/70 text-emerald-950"
            : "border-line bg-surface/60 text-body"
        }`}
      >
        <Mail aria-hidden="true" className={`mt-0.5 size-4 shrink-0 ${isResent ? "text-emerald-700" : "text-brand-blue"}`} />
        <p>{isResent ? t("resentNotice") : t("missingLink")}</p>
      </div>

      <Link
        href="/auth/sign-in"
        className="flex h-10 w-full items-center justify-center border border-line bg-white text-sm font-semibold text-ink transition-colors hover:bg-surface"
      >
        {t("backToSignIn")}
      </Link>
    </div>
  );
}
