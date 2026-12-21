"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { LandlordPlanSelector } from "@/components/platform/auth/sign-up/LandlordPlanSelector";
import { Button } from "@/components/ui/button";
import { useActivateLandlordRole } from "@/hooks/mutate/useActivateLandlordRole";
import type { AuthUser, LandlordPlan } from "@/types/auth";
import { buildLandlordActivationPayload, parseLandlordActivationError } from "@/utils/landlord-activation";

interface ActivateLandlordFormProps {
  user: AuthUser;
  variant?: "settings" | "auth";
}

export function ActivateLandlordForm({ user, variant = "settings" }: ActivateLandlordFormProps) {
  const t = useTranslations("renter.settings.landlordActivation");
  const tPlan = useTranslations("auth.signUp.plan");
  const activateMutation = useActivateLandlordRole();

  const [selectedPlan, setSelectedPlan] = useState<LandlordPlan>("LISTING_ONLY");
  const [needsPhone, setNeedsPhone] = useState<boolean>(() => !user.phoneNumber?.trim());
  const [needsNationalId, setNeedsNationalId] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [nationalId, setNationalId] = useState("");
  const [missingHint, setMissingHint] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isSquare = variant === "settings";
  const boxRadius = isSquare ? "" : "rounded-sm";
  const inputClass = `h-10 w-full ${isSquare ? "rounded-none" : "rounded-sm"} border border-line bg-white px-3 text-sm text-ink placeholder:text-faint focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:opacity-60`;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (activateMutation.isPending) return;
    setErrorMessage(null);

    const built = buildLandlordActivationPayload({ selectedPlan, needsPhone, phoneNumber, needsNationalId, nationalId });
    if (!built.ok) {
      setErrorMessage(t(`validation.${built.error}`));
      return;
    }

    try {
      await activateMutation.mutateAsync(built.payload);
    } catch (cause) {
      const parsed = parseLandlordActivationError(cause);
      if (parsed.kind === "missingFields") {
        if (parsed.missingFields.includes("phoneNumber")) setNeedsPhone(true);
        if (parsed.missingFields.includes("nationalId")) setNeedsNationalId(true);
        setMissingHint(true);
        return;
      }
      if (parsed.kind === "rateLimited") {
        setErrorMessage(
          parsed.retryAfterSeconds
            ? t("errors.rateLimitedWait", { seconds: parsed.retryAfterSeconds })
            : t("errors.rateLimited"),
        );
        return;
      }
      setErrorMessage("message" in parsed && parsed.message ? parsed.message : t("errors.generic"));
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-5" aria-busy={activateMutation.isPending}>
      <p className={`border border-line bg-surface px-3.5 py-2.5 text-sm leading-relaxed text-body ${boxRadius}`}>
        {t("reusesAccountNote", { email: user.email })}
      </p>
      <div className="space-y-2">
        <p className="text-[13px] font-semibold uppercase tracking-wider text-faint">{tPlan("label")}</p>
        <p className="text-sm text-body">{tPlan("description")}</p>
        <LandlordPlanSelector selectedPlan={selectedPlan} onSelectPlan={setSelectedPlan} disabled={activateMutation.isPending} shape={isSquare ? "square" : "rounded"} />
      </div>
      {missingHint && (
        <p role="status" className={`border border-brand/30 bg-brand-tint/60 px-3.5 py-2.5 text-sm leading-relaxed text-brand-deep ${boxRadius}`}>
          {t("missingFieldsHint")}
        </p>
      )}
      {needsPhone && (
        <div className="space-y-1.5">
          <label htmlFor="activate-landlord-phone" className="block text-[13px] font-semibold uppercase tracking-wider text-faint">{t("phoneLabel")}</label>
          <input id="activate-landlord-phone" type="tel" autoComplete="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder={t("phonePlaceholder")} disabled={activateMutation.isPending} className={inputClass} />
        </div>
      )}
      {needsNationalId && (
        <div className="space-y-1.5">
          <label htmlFor="activate-landlord-nid" className="block text-[13px] font-semibold uppercase tracking-wider text-faint">{t("nationalIdLabel")}</label>
          <input id="activate-landlord-nid" type="text" inputMode="numeric" autoComplete="off" value={nationalId} onChange={(e) => setNationalId(e.target.value)} placeholder={t("nationalIdPlaceholder")} disabled={activateMutation.isPending} className={inputClass} />
        </div>
      )}
      {errorMessage && (
        <p role="alert" className={`border border-destructive/25 bg-destructive/5 px-3.5 py-2.5 text-sm leading-relaxed text-destructive ${boxRadius}`}>
          {errorMessage}
        </p>
      )}
      <Button type="submit" disabled={activateMutation.isPending} className={isSquare ? "rounded-none bg-brand px-5 text-white hover:bg-brand/90" : "w-full rounded-sm py-5"}>
        {activateMutation.isPending && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
        <span>{activateMutation.isPending ? t("submitting") : t("submit")}</span>
      </Button>
    </form>
  );
}
