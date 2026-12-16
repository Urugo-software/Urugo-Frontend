import { Mail, Phone } from "lucide-react";
import { useTranslations } from "next-intl";

interface RenterContactLineProps {
  email: string | null;
  phone: string;
}

const linkClass = "transition-colors hover:text-ink hover:underline";

export function RenterContactLine({ email, phone }: RenterContactLineProps) {
  const t = useTranslations("landlord.renters.detail");

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-body">
      <span className="inline-flex items-center gap-1.5">
        <Mail aria-hidden="true" className="size-4 shrink-0 text-faint" />
        {email ? <a href={`mailto:${email}`} className={`break-all ${linkClass}`}>{email}</a> : <span>{t("noEmail")}</span>}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Phone aria-hidden="true" className="size-4 shrink-0 text-faint" />
        {phone ? <a href={`tel:${phone}`} className={linkClass}>{phone}</a> : <span>{t("noPhone")}</span>}
      </span>
    </div>
  );
}
