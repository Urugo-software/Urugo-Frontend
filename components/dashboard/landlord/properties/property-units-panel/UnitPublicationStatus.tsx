import { useTranslations } from "next-intl";
import type { PropertyUnitDto } from "@/api/landlord-properties.api";
import { localDateInputValue } from "./unit-form-model";

interface UnitPublicationStatusProps {
  unit: PropertyUnitDto;
  missingTerms: string[];
  nonTermBlockers: string[];
  publicationBlockers: string[];
}

export function UnitPublicationStatus({
  unit,
  missingTerms,
  nonTermBlockers,
  publicationBlockers,
}: UnitPublicationStatusProps) {
  const tUnits = useTranslations("landlord.properties.units");

  return (
    <>
      {!unit.isPublished && publicationBlockers.length > 0 && (
        <p className="text-xs text-amber-700">
          {missingTerms.length > 0 &&
            tUnits("completeTermsToPublish", {
              fields: missingTerms
                .map((field) => tUnits(`requiredFields.${field}`))
                .join(", "),
            })}
          {nonTermBlockers.length > 0 &&
            ` ${tUnits("publicationBlocked", {
              reasons: nonTermBlockers
                .map((reason) => tUnits(`publicationReasons.${reason}`))
                .join(" "),
            })}`}
        </p>
      )}
      {unit.isPublished && publicationBlockers.length > 0 && (
        <p className="text-xs text-amber-700">
          {tUnits("publishedButHidden", {
            reasons: publicationBlockers
              .map((reason) => tUnits(`publicationReasons.${reason}`))
              .join(" "),
          })}
        </p>
      )}
      {unit.isPublished &&
        unit.availableFrom &&
        unit.availableFrom.slice(0, 10) > localDateInputValue() && (
          <p className="text-xs text-sky-700">
            {tUnits("scheduledVisibility", {
              date: unit.availableFrom.slice(0, 10),
            })}
          </p>
        )}
    </>
  );
}
