import { useTranslations } from "next-intl";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { normalizeRwandaDistrict, RWANDA_DISTRICTS } from "@/utils/rwanda-districts";
import { SELECT_STYLE } from "./constants";
import type { PropertyForm } from "./types";

export function PropertyLocationFields({ form }: { form: PropertyForm }) {
  const t = useTranslations("landlord.properties.form");
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <>
      <Field className="sm:col-span-2">
        <FieldLabel htmlFor="property-address" className="text-sm">
          {t("addressLabel")} <span className="text-rose-600">*</span>
        </FieldLabel>
        <Input
          id="property-address"
          placeholder={t("addressPlaceholder")}
          aria-required
          aria-invalid={!!errors.address}
          aria-describedby={errors.address && "property-address-error"}
          className="h-10 rounded-none"
          {...register("address", {
            validate: (value) => !!value.trim() || t("addressRequired"),
          })}
        />
        <FieldError id="property-address-error">
          {errors.address?.message}
        </FieldError>
      </Field>

      <Field>
        <FieldLabel htmlFor="property-city" className="text-sm">
          {t("cityLabel")} <span className="text-rose-600">*</span>
        </FieldLabel>
        <Input
          id="property-city"
          placeholder={t("cityPlaceholder")}
          aria-required
          aria-invalid={!!errors.city}
          className="h-10 rounded-none"
          {...register("city", {
            validate: (value) => !!value.trim() || t("cityRequired"),
          })}
        />
        <FieldError>{errors.city?.message}</FieldError>
      </Field>

      <Field>
        <FieldLabel htmlFor="property-province" className="text-sm">
          {t("provinceLabel")} <span className="text-rose-600">*</span>
        </FieldLabel>
        <Input
          id="property-province"
          placeholder={t("provincePlaceholder")}
          aria-required
          aria-invalid={!!errors.province}
          className="h-10 rounded-none"
          {...register("province", {
            validate: (value) => !!value.trim() || t("provinceRequired"),
          })}
        />
        <FieldError>{errors.province?.message}</FieldError>
      </Field>

      <Field>
        <FieldLabel htmlFor="property-district" className="text-sm">
          {t("districtLabel")} <span className="text-rose-600">*</span>
        </FieldLabel>
        <select
          id="property-district"
          aria-required
          aria-invalid={!!errors.district}
          className={SELECT_STYLE}
          {...register("district", {
            validate: (value) =>
              !!normalizeRwandaDistrict(value) || t("districtRequired"),
          })}
        >
          <option value="">{t("districtPlaceholder")}</option>
          {RWANDA_DISTRICTS.map((district) => (
            <option key={district} value={district}>
              {district}
            </option>
          ))}
        </select>
        <FieldError>{errors.district?.message}</FieldError>
      </Field>

      <Field>
        <FieldLabel htmlFor="property-sector" className="text-sm">
          {t("sectorLabel")}
        </FieldLabel>
        <Input
          id="property-sector"
          placeholder={t("sectorPlaceholder")}
          className="h-10 rounded-none"
          {...register("sector")}
        />
      </Field>
    </>
  );
}
