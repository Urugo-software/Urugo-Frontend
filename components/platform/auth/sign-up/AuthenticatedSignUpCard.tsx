import Link from "next/link";
import { useTranslations } from "next-intl";

import { ActivateLandlordForm } from "@/components/dashboard/renter/settings/ActivateLandlordForm";
import type { AuthUser } from "@/types/auth";
import {
  canActivateLandlord,
  hasLandlordRole,
  resolvePostLoginRoute,
} from "@/utils/workspace-roles";
import { AUTH_CARD_CLASS } from "../auth-styles";
import SignUpFormHeader from "./SignUpFormHeader";

interface AuthenticatedSignUpCardProps {
  user: AuthUser;
}

export function AuthenticatedSignUpCard({ user }: AuthenticatedSignUpCardProps) {
  const t = useTranslations("auth.signUp.authenticated");

  if (canActivateLandlord(user)) {
    return (
      <div className={`${AUTH_CARD_CLASS} space-y-6`}>
        <SignUpFormHeader
          stepLabel={t("badge")}
          title={t("activateTitle")}
          description={t("activateDescription")}
        />
        <ActivateLandlordForm user={user} variant="auth" />
        <p className="text-center text-sm text-body">
          <Link
            href="/renter"
            className="font-semibold text-brand underline-offset-4 hover:text-brand/80 hover:underline"
          >
            {t("backToRenterDashboard")}
          </Link>
        </p>
      </div>
    );
  }

  const alreadyLandlord = hasLandlordRole(user);
  const destination = alreadyLandlord ? "/landlord" : resolvePostLoginRoute(user);

  return (
    <div className={`${AUTH_CARD_CLASS} space-y-5`}>
      <SignUpFormHeader
        stepLabel={t("badge")}
        title={alreadyLandlord ? t("alreadyLandlordTitle") : t("signedInTitle")}
        description={
          alreadyLandlord
            ? t("alreadyLandlordDescription")
            : t("signedInDescription")
        }
      />
      <Link
        href={destination}
        className="inline-flex h-11 w-full items-center justify-center rounded-sm bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand/90"
      >
        {alreadyLandlord ? t("goToLandlordDashboard") : t("goToDashboard")}
      </Link>
    </div>
  );
}
