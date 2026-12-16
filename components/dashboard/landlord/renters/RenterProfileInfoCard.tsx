import { Calendar, Home, Mail, MapPin, Phone, ShieldAlert, ShieldCheck, UserCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized } from "@/i18n/formatting";
import type { LandlordRenterView } from "@/types/landlord-renter";
import { formatRenterLocation } from "@/utils/renter-profile";
import { RenterProfileField } from "./RenterProfileField";

const linkClass = "underline-offset-2 transition-colors hover:text-brand hover:underline";

function registrationTone(status: LandlordRenterView["registrationStatus"]): StatusTone {
  if (status === "ACTIVATED") return "success";
  return status === "CANCELLED" || status === "EXPIRED" ? "neutral" : "warning";
}

export function RenterProfileInfoCard({ renter }: { renter: LandlordRenterView }) {
  const t = useTranslations("landlord.renters.detail.profile");
  const tList = useTranslations("landlord.renters.list");
  const locale = useLocale() as AppLocale;
  const missing = <span className="text-body">{t("notProvided")}</span>;
  const connectedSince = renter.associatedAt ? formatDateLocalized(renter.associatedAt, locale) : null;

  return (
    <section className="space-y-4 border border-line bg-white p-5 shadow-2xs sm:p-6">
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("heading")}</h2>
        <p className="mt-1 text-sm font-semibold text-ink">{t("subtitle")}</p>
      </div>
      <dl className="grid grid-cols-1 gap-x-6 gap-y-4 border-t border-line pt-4 sm:grid-cols-2 lg:grid-cols-3">
        <RenterProfileField icon={Mail} label={t("emailLabel")}>
          {renter.email ? <a href={`mailto:${renter.email}`} className={`break-all ${linkClass}`}>{renter.email}</a> : missing}
          <span className={`mt-1 flex items-center gap-1 text-xs font-semibold ${renter.emailVerified ? "text-success" : "text-amber-700"}`}>
            {renter.emailVerified ? <ShieldCheck aria-hidden="true" className="size-3.5" /> : <ShieldAlert aria-hidden="true" className="size-3.5" />}
            {renter.emailVerified ? t("verified") : t("unverified")}
          </span>
        </RenterProfileField>
        <RenterProfileField icon={Phone} label={t("phoneLabel")}>
          {renter.phone ? <a href={`tel:${renter.phone}`} className={`font-ibm ${linkClass}`}>{renter.phone}</a> : missing}
        </RenterProfileField>
        <RenterProfileField icon={UserCheck} label={t("accountStatusLabel")}>
          <StatusBadge label={tList(`registrationStatus.${renter.registrationStatus}`)} tone={registrationTone(renter.registrationStatus)} />
        </RenterProfileField>
        <RenterProfileField icon={MapPin} label={t("locationLabel")}>
          {formatRenterLocation(renter) ?? missing}
        </RenterProfileField>
        <RenterProfileField icon={Home} label={t("addressLabel")}>
          {renter.address ?? missing}
        </RenterProfileField>
        <RenterProfileField icon={Calendar} label={t("memberSinceLabel")}>
          <div>{renter.createdAt ? formatDateLocalized(renter.createdAt, locale) : "—"}</div>
          {connectedSince && <p className="text-xs font-normal text-body">{t("connectedSince", { date: connectedSince })}</p>}
        </RenterProfileField>
      </dl>
    </section>
  );
}
