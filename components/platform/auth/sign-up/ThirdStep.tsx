"use client";

import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import type { LandlordPlan } from "@/types/auth";

import { AUTH_LABEL_CLASS, AUTH_SECONDARY_BUTTON_CLASS } from "../auth-styles";
import { LandlordPlanSelector } from "./LandlordPlanSelector";

type ThirdStepProps = {
  selectedPlan: LandlordPlan;
  onSelectPlan: (plan: LandlordPlan) => void;
  onCreateAccount: () => void;
  pending: boolean;
  creatingAccount: boolean;
  onBack: () => void;
};

function ThirdStep({
  selectedPlan,
  onSelectPlan,
  onCreateAccount,
  pending,
  creatingAccount,
  onBack,
}: ThirdStepProps) {
  const t = useTranslations("auth.signUp.plan");
  const tActions = useTranslations("common.actions");

  return (
    <>
      <Field>
        <FieldLabel className={AUTH_LABEL_CLASS}>{t("label")}</FieldLabel>
        <FieldDescription className="text-xs text-body">
          {t("description")}
        </FieldDescription>
        <LandlordPlanSelector
          selectedPlan={selectedPlan}
          onSelectPlan={onSelectPlan}
          disabled={pending}
        />
      </Field>

      <Field className="pt-1">
        <Button
          type="button"
          disabled={pending}
          onClick={onCreateAccount}
          className="w-full py-5 rounded-sm"
        >
          {creatingAccount ? t("creatingAccount") : t("createAccount")}
        </Button>
      </Field>

      <Field className="pt-1">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          className={`${AUTH_SECONDARY_BUTTON_CLASS} w-full`}
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span>{tActions("back")}</span>
        </Button>
      </Field>
    </>
  );
}

export default ThirdStep;
