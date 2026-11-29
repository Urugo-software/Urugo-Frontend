import { useTranslations } from "next-intl";
import type {
  ContactVisibilitySettings,
  LandlordProfileSettings,
} from "@/types/landlord";
import { InquiryContactMethods } from "./InquiryContactMethods";

interface InquiryPageHeaderProps {
  contactVisibility: ContactVisibilitySettings;
  profile: LandlordProfileSettings;
}

export function InquiryPageHeader({
  contactVisibility,
  profile,
}: InquiryPageHeaderProps) {
  const t = useTranslations("landlord.inquiries");

  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {t("title")}
        </h2>
        <p className="mt-1 text-sm md:text-[15px] text-body">
          {t("subtitle")}
        </p>
      </div>
      <InquiryContactMethods
        visibility={contactVisibility}
        profile={profile}
        labels={{
          settings: t("contactVisibilityLabel"),
          phone: t("channelPhone"),
          whatsapp: t("channelWhatsApp"),
          email: t("channelEmail"),
          platformOnly: t("platformOnly"),
        }}
      />
    </div>
  );
}
