"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import { Controller, useForm, useWatch } from "react-hook-form";
import toast from "react-hot-toast";
import { ArrowLeft, Building2, Home, Eye } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useLandlordProperties } from "@/store/landlord-properties.store";
import { useLandlordWorkspace } from "@/store/landlord-workspace.store";
import type { LandlordPropertyItem, ListingStatus } from "@/types/landlord";
import { uploadPendingPropertyPhotos } from "@/services/landlord-properties.service";
import {
  listingStatusToAvailabilityStatus,
  toPropertyWritePayload,
} from "@/mappers/landlord-property.mapper";
import {
  useCreateLandlordProperty,
  useLandlordPropertyGroups,
  useLandlordPropertyDetail,
  useUpdateLandlordProperty,
  useUpdateLandlordPropertyStatus,
} from "@/hooks/query/landlord-properties.hooks";
import {
  existingPhotosToGalleryItems,
  type PropertyGalleryItem,
} from "@/utils/property-gallery";
import {
  PROPERTY_IMAGE_ERROR_KEYS,
  validatePropertyImageBatch,
} from "@/utils/property-image-validation";
import {
  normalizeRwandaDistrict,
  RWANDA_DISTRICTS,
} from "@/utils/rwanda-districts";
import { GroupDialog } from "./GroupDialog";
import { PropertyGalleryField } from "./PropertyGalleryField";
import { ModalDialog } from "@/components/shared/ModalDialog";

interface PropertyFields {
  name: string;
  address: string;
  city: string;
  province: string;
  district: string;
  sector: string;
  type: LandlordPropertyItem["type"];
  expectedRent: string;
  securityDeposit: string;
  bedrooms: string;
  bathrooms: string;
  availableFrom: string;
  description: string;
  amenities: string[];
  listingStatus: ListingStatus;
  hasUnits: boolean;
  unitListingMode: "SIMILAR" | "DIFFERENT" | "";
  declaredUnitCount: string;
  highlights: string[];
  groupId: string;
  gallery: PropertyGalleryItem[];
}

const AMENITY_OPTIONS = [
  { value: "Parking", key: "parking" },
  { value: "WiFi", key: "wifi" },
  { value: "24/7 Security", key: "security247" },
  { value: "Water Tank", key: "waterTank" },
  { value: "Garden", key: "garden" },
  { value: "Furnished", key: "furnished" },
  { value: "Solar Heater", key: "solarHeater" },
  { value: "Gated Compound", key: "gatedCompound" },
] as const;

const SELECT_STYLE =
  "h-10 w-full rounded-none border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50";

const STRUCTURE_OPTIONS = [
  {
    hasUnits: false,
    titleKey: "standaloneTitle",
    descriptionKey: "standaloneDesc",
    icon: Home,
  },
  {
    hasUnits: true,
    titleKey: "multiUnitTitle",
    descriptionKey: "multiUnitDesc",
    icon: Building2,
  },
] as const;

function AddHighlightRow({
  onAdd,
  label,
}: {
  onAdd: (value: string) => void;
  label: string;
}) {
  const [value, setValue] = useState("");
  return (
    <div className="flex items-center gap-2">
      <Input
        value={value}
        maxLength={120}
        className="h-10 rounded-none"
        onChange={(event) => setValue(event.target.value)}
      />
      <Button
        type="button"
        variant="outline"
        disabled={!value.trim()}
        onClick={() => {
          onAdd(value.trim());
          setValue("");
        }}
      >
        {label}
      </Button>
    </div>
  );
}

function PropertyForm({ property }: { property?: LandlordPropertyItem }) {
  const t = useTranslations("landlord.properties.form");
  const tTypes = useTranslations("landlord.properties.types");
  const tStatuses = useTranslations("landlord.properties.statuses");
  const tAmenities = useTranslations("landlord.properties.amenities");
  const tGallery = useTranslations("landlord.properties.gallery");
  const router = useRouter();
  const serviceMode = useLandlordWorkspace((s) => s.serviceMode);
  const saveProperty = useLandlordProperties((state) => state.saveProperty);
  const groupsQuery = useLandlordPropertyGroups("", serviceMode === "managed");
  const groups = groupsQuery.data?.groups ?? [];
  const [creatingGroup, setCreatingGroup] = useState(false);
  const [galleryError, setGalleryError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const createPropertyMutation = useCreateLandlordProperty();
  const updatePropertyMutation = useUpdateLandlordProperty();
  const updateStatusMutation = useUpdateLandlordPropertyStatus();

  const initialGallery = existingPhotosToGalleryItems(
    property?.gallery && property.gallery.length > 0
      ? property.gallery
      : property?.image
        ? [property.image]
        : [],
  );

  const {
    register,
    control,
    getValues,
    setError,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PropertyFields>({
    defaultValues: {
      name: property?.name ?? "",
      address:
        property?.address ?? property?.location?.split(",")[0]?.trim() ?? "",
      city: property?.city?.trim() || "Kigali",
      province: property?.province?.trim() || "Kigali City",
      district: normalizeRwandaDistrict(property?.district),
      sector: property?.sector ?? "",
      type: property?.type ?? "HOUSE",
      groupId: property?.groupId ?? "",
      hasUnits: property?.hasUnits ?? false,
      unitListingMode: property?.unitListingMode ?? "",
      declaredUnitCount: property?.declaredUnitCount?.toString() ?? "",
      highlights: property?.highlights ?? [],
      expectedRent:
        (
          property?.expectedMonthlyRentRwf ?? property?.monthlyRevenueRwf
        )?.toString() ?? "",
      securityDeposit: property?.securityDepositRwf?.toString() ?? "",
      bedrooms: property?.bedrooms?.toString() ?? "",
      bathrooms: property?.bathrooms?.toString() ?? "",
      availableFrom: property?.availableFrom ?? "",
      description: property?.description ?? "",
      amenities: property?.amenities ?? [],
      listingStatus: property?.listingStatus ?? "Published",
      gallery: initialGallery,
    },
  });

  const watchedHasUnits = useWatch({ control, name: "hasUnits" });
  const watchedForm = useWatch({ control });
  const isMultiUnit = property ? property.hasUnits : watchedHasUnits;
  const isDifferentBuilding =
    isMultiUnit && watchedForm.unitListingMode === "DIFFERENT";
  const isSimilarBuilding =
    isMultiUnit && watchedForm.unitListingMode === "SIMILAR";

  // Track the initial listingStatus from the property DTO to preserve original backend status
  const initialListingStatus = useMemo(
    () => property?.listingStatus ?? "Published",
    [property],
  );

  function parseOptionalNumber(raw: string): number | undefined {
    const trimmed = raw.trim();
    if (!trimmed) return undefined;
    const num = Number(trimmed);
    return Number.isFinite(num) ? num : undefined;
  }

  async function submit(values: PropertyFields) {
    const isNew = !property?.id;
    const hasUnits = property ? property.hasUnits : values.hasUnits;
    const amenityFlags = {
      hasParking: values.amenities.includes("Parking"),
      hasWifi: values.amenities.includes("WiFi"),
      securityIncluded: values.amenities.includes("24/7 Security"),
    };
    const initialAmenityFlags = {
      hasParking: property?.amenities?.includes("Parking") ?? false,
      hasWifi: property?.amenities?.includes("WiFi") ?? false,
      securityIncluded: property?.amenities?.includes("24/7 Security") ?? false,
    };
    setGalleryError(null);

      if (hasUnits && (!values.unitListingMode || !/^\d+$/.test(values.declaredUnitCount) || Number(values.declaredUnitCount) < 1)) {
        setError("declaredUnitCount", { message: t("unitInventoryRequired") }, { shouldFocus: true });
        return;
      }

    if (
      hasUnits &&
      (!values.unitListingMode ||
        !/^\d+$/.test(values.declaredUnitCount) ||
        Number(values.declaredUnitCount) < 1)
    ) {
      setError(
        "declaredUnitCount",
        { message: t("unitInventoryRequired") },
        { shouldFocus: true },
      );
      return;
    }

    if (
      serviceMode === "managed" &&
      values.groupId &&
      (groupsQuery.isLoading ||
        groupsQuery.isError ||
        !groups.some((group) => group.id === values.groupId))
    ) {
      setError(
        "groupId",
        { message: t("groupUnavailableError") },
        { shouldFocus: true },
      );
      return;
    }

    const pendingFiles = values.gallery.flatMap((item) =>
      item.file ? [item.file] : [],
    );
    const photoError = validatePropertyImageBatch(
      pendingFiles,
      values.gallery.length,
    );
    if (photoError) {
      setGalleryError(tGallery(PROPERTY_IMAGE_ERROR_KEYS[photoError]));
      return;
    }
    // New properties require a cover image. Existing zero-photo records remain
    // editable when the user is changing unrelated details.
    if (isNew && !isDifferentBuilding && values.gallery.length === 0) {
      setGalleryError(tGallery("photosRequired"));
      return;
    }
    if (isSimilarBuilding && values.gallery.length < 5) {
      setGalleryError(tGallery("similarBuildingImagesRequired"));
      return;
    }
    if (isDifferentBuilding && values.gallery.length > 1) {
      setGalleryError(tGallery("differentBuildingCoverLimit"));
      return;
    }

    setIsUploading(true);
    try {
      // Upload selected files once, before the property JSON. Existing and
      // already-uploaded URLs keep their place and tokens.
      const prepared = await uploadPendingPropertyPhotos(values.gallery);
      if (prepared.items !== values.gallery) {
        setValue("gallery", prepared.items, { shouldDirty: true });
      }

      const writeItem: Partial<LandlordPropertyItem> = {
        name: values.name.trim(),
        type: values.type,
        bedrooms: hasUnits
          ? isSimilarBuilding
            ? parseOptionalNumber(values.bedrooms)
            : undefined
          : (parseOptionalNumber(values.bedrooms) ?? 0),
        bathrooms: hasUnits
          ? isSimilarBuilding
            ? parseOptionalNumber(values.bathrooms)
            : undefined
          : (parseOptionalNumber(values.bathrooms) ?? 0),
        expectedMonthlyRentRwf: hasUnits
          ? isSimilarBuilding
            ? parseOptionalNumber(values.expectedRent)
            : undefined
          : parseOptionalNumber(values.expectedRent),
        securityDepositRwf: hasUnits
          ? undefined
          : parseOptionalNumber(values.securityDeposit),
        availableFrom: hasUnits ? undefined : values.availableFrom || undefined,
        description: isDifferentBuilding
          ? undefined
          : values.description.trim() || undefined,
        amenities: isDifferentBuilding ? [] : values.amenities,
        groupId: serviceMode === "managed" ? values.groupId || null : null,
        hasUnits,
        mode: hasUnits ? "MULTI_UNIT" : "STANDALONE",
        unitListingMode: values.unitListingMode || undefined,
        declaredUnitCount: hasUnits
          ? Number(values.declaredUnitCount)
          : undefined,
        highlights: isDifferentBuilding ? [] : values.highlights,
      };

      const payload = toPropertyWritePayload(
        writeItem,
        {
          address: values.address,
          city: values.city,
          province: values.province,
          district: values.district,
          sector: values.sector,
          mode: hasUnits ? "MULTI_UNIT" : "STANDALONE",
          unitListingMode: hasUnits
            ? (values.unitListingMode as "SIMILAR" | "DIFFERENT")
            : undefined,
          declaredUnitCount: hasUnits
            ? Number(values.declaredUnitCount)
            : undefined,
          photos: prepared.photos,
          mediaTokens: prepared.mediaTokens,
          hasParking:
            isNew || amenityFlags.hasParking !== initialAmenityFlags.hasParking
              ? amenityFlags.hasParking
              : undefined,
          hasWifi:
            isNew || amenityFlags.hasWifi !== initialAmenityFlags.hasWifi
              ? amenityFlags.hasWifi
              : undefined,
          securityIncluded:
            isNew ||
            amenityFlags.securityIncluded !==
              initialAmenityFlags.securityIncluded
              ? amenityFlags.securityIncluded
              : undefined,
        },
        { includeMode: isNew },
      );

      let saved = isNew
        ? await createPropertyMutation.mutateAsync(payload)
        : await updatePropertyMutation.mutateAsync({
            id: property!.id,
            input: payload,
          });

      // Different-building parents are private containers. Their units carry
      // the public publication state independently.
      const shouldApplyAvailability =
        !isDifferentBuilding &&
        (isNew || values.listingStatus !== initialListingStatus);
      const availabilityStatus =
        listingStatusToAvailabilityStatus[values.listingStatus];

      if (shouldApplyAvailability && availabilityStatus) {
        saved = await updateStatusMutation.mutateAsync({
          id: saved.id,
          status: availabilityStatus,
        });
      }

      const localProperty = saveProperty(
        {
          name: saved.name ?? values.name.trim(),
          type: saved.type ?? values.type,
          location:
            saved.location ??
            [values.sector, values.district, values.city]
              .filter((part) => part.trim())
              .join(", "),
          groupId: serviceMode === "managed" ? values.groupId || null : null,
          image: saved.image ?? prepared.photos[0],
          gallery: saved.gallery ?? prepared.photos,
          expectedMonthlyRentRwf: hasUnits
            ? undefined
            : (saved.expectedMonthlyRentRwf ??
              parseOptionalNumber(values.expectedRent)),
          securityDepositRwf:
            saved.securityDepositRwf ??
            parseOptionalNumber(values.securityDeposit),
          bedrooms:
            saved.bedrooms ??
            (hasUnits
              ? undefined
              : (parseOptionalNumber(values.bedrooms) ?? 0)),
          bathrooms:
            saved.bathrooms ??
            (hasUnits
              ? undefined
              : (parseOptionalNumber(values.bathrooms) ?? 0)),
          availableFrom:
            saved.availableFrom ?? (values.availableFrom || undefined),
          description:
            saved.description ?? (values.description.trim() || undefined),
          amenities: saved.amenities ?? values.amenities,
          listingStatus: saved.listingStatus ?? values.listingStatus,
          hasUnits,
          unitListingMode: hasUnits
            ? (values.unitListingMode as "SIMILAR" | "DIFFERENT")
            : null,
          declaredUnitCount: hasUnits ? Number(values.declaredUnitCount) : null,
          highlights: values.highlights,
          address: saved.address ?? values.address.trim(),
          city: saved.city ?? values.city.trim(),
          province: saved.province ?? values.province.trim(),
          district: saved.district ?? values.district,
          sector: saved.sector ?? (values.sector.trim() || undefined),
        },
        saved.id,
        { createIfMissing: true },
      );

      if (!localProperty) {
        setError(
          "groupId",
          { message: t("groupUnavailableError") },
          { shouldFocus: true },
        );
        return;
      }

      const savedStatusLabel = localProperty.listingStatus
        ? tStatuses(localProperty.listingStatus)
        : "";
      toast.success(
        property
          ? t("toastUpdated", { name: localProperty.name })
          : t("toastSaved", {
              name: localProperty.name,
              status: savedStatusLabel,
            }),
      );
      router.push(
        `/landlord/properties/${encodeURIComponent(localProperty.id)}`,
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to save property to backend.",
      );
      // Local state was not updated since API call failed.
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <>
      <form
        noValidate
        onSubmit={handleSubmit(submit)}
        className="w-full max-w-3xl space-y-6 border border-line bg-white p-5 shadow-2xs sm:p-6"
      >
        {!property && serviceMode === "managed" && (
          <FieldSet>
            <FieldLegend className="text-xs font-semibold uppercase tracking-wider text-faint">
              {t("structureLegend")}
            </FieldLegend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {STRUCTURE_OPTIONS.map(
                ({ hasUnits, titleKey, descriptionKey, icon: Icon }) => {
                  const selected = isMultiUnit === hasUnits;
                  return (
                    <button
                      key={titleKey}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setValue("hasUnits", hasUnits, { shouldDirty: true });
                        if (hasUnits) setValue("type", "APARTMENT");
                        else if (getValues("type") === "APARTMENT") {
                          setValue("type", "HOUSE");
                        }
                      }}
                      className={cn(
                        "flex cursor-pointer flex-col items-start gap-1.5 border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue",
                        selected
                          ? "border-brand-blue bg-brand-tint/50"
                          : "border-line bg-white hover:bg-surface/60",
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <Icon
                          aria-hidden="true"
                          className={cn(
                            "size-4",
                            selected ? "text-brand-blue" : "text-faint",
                          )}
                        />
                        <span className="text-sm font-bold text-ink">
                          {t(titleKey)}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-body">
                        {t(descriptionKey)}
                      </p>
                    </button>
                  );
                },
              )}
            </div>
          </FieldSet>
        )}

        {isMultiUnit && (
          <FieldSet className="space-y-4 border-t border-line pt-5">
            <FieldLegend className="text-xs font-semibold uppercase tracking-wider text-faint">
              {t("unitInventoryLegend")}
            </FieldLegend>
            <Field>
              <FieldLabel htmlFor="unit-listing-mode" className="text-sm">
                {t("unitListingModeLabel")} *
              </FieldLabel>
              <select
                id="unit-listing-mode"
                disabled={Boolean(property?.unitListingMode)}
                className={SELECT_STYLE}
                {...register("unitListingMode", {
                  required: t("unitListingModeRequired"),
                })}
              >
                <option value="">{t("unitListingModePlaceholder")}</option>
                <option value="SIMILAR">{t("unitListingModeSimilar")}</option>
                <option value="DIFFERENT">
                  {t("unitListingModeDifferent")}
                </option>
              </select>
              <FieldError>{errors.unitListingMode?.message}</FieldError>
            </Field>
            <Field>
              <FieldLabel htmlFor="declared-unit-count" className="text-sm">
                {t("declaredUnitCountLabel")} *
              </FieldLabel>
              <Input
                id="declared-unit-count"
                type="number"
                min={1}
                step={1}
                className="h-10 rounded-none"
                {...register("declaredUnitCount", {
                  required: t("unitInventoryRequired"),
                  validate: (v) =>
                    (Number.isInteger(Number(v)) && Number(v) >= 1) ||
                    t("unitInventoryRequired"),
                })}
              />
              <FieldError>{errors.declaredUnitCount?.message}</FieldError>
            </Field>
          </FieldSet>
        )}

        <FieldSet className="space-y-4">
          <FieldLegend className="text-xs font-semibold uppercase tracking-wider text-faint">
            {t("basicInfoLegend")}
          </FieldLegend>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="property-name" className="text-sm">
                {isMultiUnit ? t("buildingNameLabel") : t("propertyNameLabel")}{" "}
                <span className="text-rose-600">*</span>
              </FieldLabel>
              <Input
                id="property-name"
                placeholder={
                  isMultiUnit
                    ? t("buildingNamePlaceholder")
                    : t("propertyNamePlaceholder")
                }
                aria-required
                aria-invalid={!!errors.name}
                aria-describedby={errors.name && "property-name-error"}
                className="h-10 rounded-none"
                {...register("name", {
                  validate: (v) => !!v.trim() || t("nameRequired"),
                })}
              />
              <FieldError id="property-name-error">
                {errors.name?.message}
              </FieldError>
            </Field>

            {!isDifferentBuilding && (
              <Controller
                control={control}
                name="highlights"
                render={({ field }) => (
                  <Field className="sm:col-span-2">
                    <FieldLabel className="text-sm">
                      {t("highlightsLabel")}
                    </FieldLabel>
                    <div className="space-y-2">
                      {field.value.map((highlight, index) => (
                        <div
                          key={`${index}-${highlight}`}
                          className="flex items-center gap-2"
                        >
                          <Input
                            value={highlight}
                            maxLength={120}
                            className="h-10 rounded-none"
                            onChange={(event) =>
                              field.onChange(
                                field.value.map((item, itemIndex) =>
                                  itemIndex === index
                                    ? event.target.value
                                    : item,
                                ),
                              )
                            }
                          />
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                              field.onChange(
                                field.value.filter(
                                  (_, itemIndex) => itemIndex !== index,
                                ),
                              )
                            }
                          >
                            {t("removeHighlight")}
                          </Button>
                        </div>
                      ))}
                      {field.value.length < 10 && (
                        <AddHighlightRow
                          onAdd={(value) =>
                            field.onChange([...field.value, value])
                          }
                          label={t("addHighlight")}
                        />
                      )}
                    </div>
                  </Field>
                )}
              />
            )}

            {!isDifferentBuilding && (
              <Field>
                <FieldLabel htmlFor="property-type" className="text-sm">
                  {t("propertyTypeLabel")}{" "}
                  <span className="text-rose-600">*</span>
                </FieldLabel>
                <select
                  id="property-type"
                  className={SELECT_STYLE}
                  {...register("type")}
                >
                  <option value="HOUSE">{tTypes("HOUSE")}</option>
                  <option value="APARTMENT">{tTypes("APARTMENT")}</option>
                  <option value="COMMERCIAL">{tTypes("COMMERCIAL")}</option>
                </select>
              </Field>
            )}

            {!isMultiUnit && (
              <Field>
                <FieldLabel
                  htmlFor="property-listing-status"
                  className="text-sm"
                >
                  {t("listingVisibilityLabel")}
                </FieldLabel>
                <select
                  id="property-listing-status"
                  className={SELECT_STYLE}
                  {...register("listingStatus")}
                >
                  <option value="Published">{t("visibilityPublished")}</option>
                  <option value="Draft">{t("visibilityDraft")}</option>
                </select>
              </Field>
            )}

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
                  validate: (v) => !!v.trim() || t("addressRequired"),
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
                  validate: (v) => !!v.trim() || t("cityRequired"),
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
                  validate: (v) => !!v.trim() || t("provinceRequired"),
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
                  validate: (v) =>
                    !!normalizeRwandaDistrict(v) || t("districtRequired"),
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

            {(!isMultiUnit || isSimilarBuilding) && (
              <Field>
                <FieldLabel htmlFor="property-rent" className="text-sm">
                  {t("monthlyRentLabel")}{" "}
                  {!isSimilarBuilding && (
                    <span className="text-rose-600">*</span>
                  )}
                </FieldLabel>
                <Input
                  id="property-rent"
                  type="number"
                  min={0}
                  step={1000}
                  placeholder={t("monthlyRentPlaceholder")}
                  aria-invalid={!!errors.expectedRent}
                  className="h-10 rounded-none"
                  {...register("expectedRent", {
                    validate: (v) => {
                      if (!v.trim())
                        return isSimilarBuilding || t("monthlyRentRequired");
                      const n = Number(v);
                      return (
                        (Number.isInteger(n) && n > 0) ||
                        t("monthlyRentPositive")
                      );
                    },
                  })}
                />
                <FieldError>{errors.expectedRent?.message}</FieldError>
              </Field>
            )}

            {!isMultiUnit && (
              <Field>
                <FieldLabel htmlFor="property-deposit" className="text-sm">
                  {t("securityDepositLabel")}
                </FieldLabel>
                <Input
                  id="property-deposit"
                  type="number"
                  min={0}
                  step={1000}
                  placeholder={t("securityDepositPlaceholder")}
                  className="h-10 rounded-none"
                  {...register("securityDeposit", {
                    validate: (v) =>
                      !v.trim() || Number(v) >= 0 || t("depositNonNegative"),
                  })}
                />
                <FieldError>{errors.securityDeposit?.message}</FieldError>
              </Field>
            )}

            {!isDifferentBuilding && (
              <Field>
                <FieldLabel htmlFor="property-bedrooms" className="text-sm">
                  {t("bedroomsLabel")}
                </FieldLabel>
                <Input
                  id="property-bedrooms"
                  type="number"
                  min={0}
                  max={20}
                  placeholder={t("bedroomsPlaceholder")}
                  className="h-10 rounded-none"
                  {...register("bedrooms")}
                />
              </Field>
            )}

            {!isDifferentBuilding && (
              <Field>
                <FieldLabel htmlFor="property-bathrooms" className="text-sm">
                  {t("bathroomsLabel")}
                </FieldLabel>
                <Input
                  id="property-bathrooms"
                  type="number"
                  min={0}
                  max={20}
                  placeholder={t("bathroomsPlaceholder")}
                  className="h-10 rounded-none"
                  {...register("bathrooms")}
                />
              </Field>
            )}

            {!isMultiUnit && (
              <Field>
                <FieldLabel htmlFor="property-available" className="text-sm">
                  {t("availableFromLabel")}
                </FieldLabel>
                <Input
                  id="property-available"
                  type="date"
                  className="h-10 rounded-none"
                  {...register("availableFrom")}
                />
              </Field>
            )}

            {serviceMode === "managed" && (
              <Field>
                <FieldLabel htmlFor="property-group" className="text-sm">
                  {t("propertyGroupLabel")}
                </FieldLabel>
                <Controller
                  control={control}
                  name="groupId"
                  render={({ field }) => (
                    <select
                      id="property-group"
                      value={field.value}
                      className={SELECT_STYLE}
                      onChange={(e) => {
                        if (e.target.value === "__new__") {
                          setCreatingGroup(true);
                          return;
                        }
                        field.onChange(e.target.value);
                      }}
                    >
                      <option value="">{t("noGroupOption")}</option>
                      {groups.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                      <option value="__new__">
                        {t("createNewGroupOption")}
                      </option>
                    </select>
                  )}
                />
                <FieldError>{errors.groupId?.message}</FieldError>
              </Field>
            )}

            {!isDifferentBuilding && (
              <Field className="sm:col-span-2">
                <FieldLabel htmlFor="property-description" className="text-sm">
                  {t("descriptionLabel")}
                </FieldLabel>
                <textarea
                  id="property-description"
                  rows={3}
                  placeholder={t("descriptionPlaceholder")}
                  className="w-full rounded-none border border-input bg-white p-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
                  {...register("description")}
                />
              </Field>
            )}
          </div>
        </FieldSet>

        <section
          className="space-y-3 border-t border-line pt-5"
          aria-label={t("livePreview")}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">
              {t("livePreview")}
            </h3>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsPreviewOpen(true)}
              className="rounded-none"
            >
              <Eye aria-hidden="true" className="size-4" />
              {t("openFullPreview")}
            </Button>
          </div>
          <p className="text-sm text-body">
            {isDifferentBuilding
              ? t("differentUnitPreviewNote")
              : t("fullPreviewDescription")}
          </p>
          {isSimilarBuilding && (
            <p className="text-xs text-body">
              {t("similarPreviewEligibilityNote")}
            </p>
          )}
        </section>
        <ModalDialog
          open={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
          title={t("livePreview")}
          description={t("previewOnlyNotice")}
          maxWidthClassName="max-w-7xl"
          footer={
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsPreviewOpen(false)}
              className="rounded-none"
            >
              {t("closePreview")}
            </Button>
          }
        >
          {isDifferentBuilding ? (
            <div className="mx-auto max-w-2xl space-y-3 py-12 text-center">
              <Building2
                className="mx-auto size-10 text-brand"
                aria-hidden="true"
              />
              <h2 className="text-xl font-bold text-ink">
                {watchedForm.name?.trim() || t("propertyNamePlaceholder")}
              </h2>
              <p className="text-sm text-body">
                {t("differentUnitPreviewNote")}
              </p>
            </div>
          ) : (
            <article className="mx-auto max-w-6xl space-y-7">
              <div className="grid gap-2 sm:h-[420px] sm:grid-cols-[2fr_1fr] sm:grid-rows-2">
                {(watchedForm.gallery ?? []).slice(0, 5).map((photo, index) => (
                  <div
                    key={`${photo.url}-${index}`}
                    className={cn(
                      "relative min-h-44 overflow-hidden bg-surface",
                      index === 0 && "sm:row-span-2",
                    )}
                  >
                    <Image
                      src={photo.url || "/assets/home/im1.webp"}
                      alt={watchedForm.name || t("livePreview")}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                ))}
                {(!watchedForm.gallery || watchedForm.gallery.length === 0) && (
                  <div className="flex min-h-64 items-center justify-center bg-surface text-sm text-faint sm:row-span-2">
                    {t("previewPhotosPlaceholder")}
                  </div>
                )}
              </div>
              <div className="grid gap-8 md:grid-cols-[1.6fr_1fr]">
                <div className="space-y-6">
                  <div>
                    <p className="text-sm text-body">
                      {[
                        watchedForm.sector,
                        watchedForm.district,
                        watchedForm.city,
                      ]
                        .filter(Boolean)
                        .join(", ") || t("previewLocation")}
                    </p>
                    <h2 className="mt-2 text-2xl font-extrabold text-ink sm:text-3xl">
                      {watchedForm.name?.trim() || t("propertyNamePlaceholder")}
                    </h2>
                    <p className="mt-3 text-sm text-body">
                      {Number(watchedForm.bedrooms) || 0} {t("previewBedrooms")}{" "}
                      · {Number(watchedForm.bathrooms) || 0}{" "}
                      {t("previewBathrooms")}
                    </p>
                  </div>
                  {watchedForm.description?.trim() && (
                    <section className="border-t border-line pt-5">
                      <h3 className="mb-2 font-bold text-ink">
                        {t("descriptionLabel")}
                      </h3>
                      <p className="whitespace-pre-wrap text-sm leading-6 text-body">
                        {watchedForm.description}
                      </p>
                    </section>
                  )}
                  {(watchedForm.highlights?.length ?? 0) > 0 && (
                    <section className="border-t border-line pt-5">
                      <h3 className="mb-3 font-bold text-ink">
                        {t("highlightsLabel")}
                      </h3>
                      <ul className="grid gap-2 sm:grid-cols-2">
                        {(watchedForm.highlights ?? [])
                          .filter(Boolean)
                          .map((item, index) => (
                            <li
                              key={`${index}-${item}`}
                              className="border border-line px-3 py-2 text-sm text-body"
                            >
                              {item}
                            </li>
                          ))}
                      </ul>
                    </section>
                  )}
                  {(watchedForm.amenities?.length ?? 0) > 0 && (
                    <section className="border-t border-line pt-5">
                      <h3 className="mb-3 font-bold text-ink">
                        {t("amenitiesLegend")}
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {(watchedForm.amenities ?? []).map((item) => (
                          <span
                            key={item}
                            className="border border-line px-3 py-2 text-sm text-body"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </section>
                  )}
                </div>
                <aside className="h-fit space-y-4 border border-line p-5 shadow-sm">
                  <p className="text-xl font-bold text-brand">
                    {isMultiUnit
                      ? t("priceAfterUnitSetup")
                      : `${Number(watchedForm.expectedRent) > 0 ? Number(watchedForm.expectedRent).toLocaleString() : "—"} RWF`}{" "}
                    <span className="text-sm font-normal text-faint">
                      / {t("previewMonth")}
                    </span>
                  </p>
                  <p className="text-sm text-body">
                    {t("previewMoveInCost")}:{" "}
                    {Number(watchedForm.securityDeposit) > 0
                      ? `${Number(watchedForm.securityDeposit).toLocaleString()} RWF`
                      : "—"}
                  </p>
                  <div className="space-y-2 border-t border-line pt-4">
                    <p className="font-semibold text-ink">
                      {t("previewContactLandlord")}
                    </p>
                    <div className="w-full border border-line bg-surface px-4 py-2 text-center text-sm text-faint">
                      {t("previewInquiryAction")}
                    </div>
                    <div className="w-full border border-line bg-surface px-4 py-2 text-center text-sm text-faint">
                      {t("previewViewingAction")}
                    </div>
                  </div>
                </aside>
              </div>
            </article>
          )}
        </ModalDialog>
        {/* Amenities */}
        {!isDifferentBuilding && (
          <FieldSet className="border-t border-line pt-5">
            <FieldLegend className="text-xs font-semibold uppercase tracking-wider text-faint">
              {t("amenitiesLegend")}
            </FieldLegend>
            <Controller
              control={control}
              name="amenities"
              render={({ field }) => (
                <div className="flex flex-wrap gap-2">
                  {AMENITY_OPTIONS.map(({ value: amenity, key }) => {
                    const checked = field.value.includes(amenity);
                    return (
                      <button
                        key={amenity}
                        type="button"
                        aria-pressed={checked}
                        onClick={() =>
                          field.onChange(
                            checked
                              ? field.value.filter((item) => item !== amenity)
                              : [...field.value, amenity],
                          )
                        }
                        className={cn(
                          "cursor-pointer border px-3 py-1.5 text-xs font-semibold transition-colors",
                          checked
                            ? "border-brand-blue bg-brand-tint text-brand-blue"
                            : "border-line bg-white text-body hover:bg-surface hover:text-ink",
                        )}
                      >
                        {tAmenities(key)}
                      </button>
                    );
                  })}
                </div>
              )}
            />
          </FieldSet>
        )}

        {/* Gallery */}
        <div className="border-t border-line pt-5">
          {isSimilarBuilding && (
            <p className="mb-3 text-xs text-body">
              {tGallery("similarBuildingImagesRequired")}
            </p>
          )}
          {isDifferentBuilding && (
            <p className="mb-3 text-xs text-body">
              {tGallery("differentBuildingCoverOptional")}
            </p>
          )}
          <Controller
            control={control}
            name="gallery"
            render={({ field }) => (
              <PropertyGalleryField
                images={field.value}
                onChange={field.onChange}
                error={galleryError}
                onError={setGalleryError}
                disabled={isUploading}
              />
            )}
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line pt-5">
          <Link
            href={
              property
                ? `/landlord/properties/${encodeURIComponent(property.id)}`
                : "/landlord/properties"
            }
            className={cn(
              buttonVariants({ variant: "outline" }),
              "rounded-none",
            )}
          >
            {t("cancel")}
          </Link>
          <Button
            type="submit"
            disabled={isSubmitting || isUploading}
            className="cursor-pointer rounded-none"
          >
            {isSubmitting || isUploading
              ? t("saving")
              : property
                ? t("saveChanges")
                : t("saveProperty")}
          </Button>
        </div>
      </form>

      {creatingGroup && (
        <GroupDialog
          request={{ kind: "create" }}
          returnFocusId="property-group"
          onClose={() => setCreatingGroup(false)}
          onCreated={(group) =>
            setValue("groupId", group.id, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
        />
      )}
    </>
  );
}

export function PropertyDetailsForm({ propertyId }: { propertyId?: string }) {
  const t = useTranslations("landlord.properties.form");
  const storeProperty = useLandlordProperties((state) =>
    state.properties.find((item) => item.id === propertyId),
  );
  // Existing mock/persisted properties stay authoritative in the store, but an
  // edit link to a backend-only property still loads the real DTO.
  const detailQuery = useLandlordPropertyDetail(
    propertyId ?? "",
    Boolean(propertyId) && !storeProperty,
  );
  const property = storeProperty ?? detailQuery.data;
  const isLoading = Boolean(propertyId) && !property && detailQuery.isPending;
  const missing = Boolean(propertyId) && !property && !detailQuery.isPending;

  return (
    <main className="min-h-0 flex-1 overflow-y-auto bg-surface/30">
      <div className="mx-auto w-full max-w-5xl space-y-5 p-4 pb-16 sm:p-8 md:p-10">
        <div className="space-y-2">
          <Link
            href={
              property
                ? `/landlord/properties/${encodeURIComponent(property.id)}`
                : "/landlord/properties"
            }
            className="inline-flex items-center gap-1.5 text-sm font-medium text-body hover:text-ink hover:underline"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            <span>
              {property
                ? t("backToProperty", { name: property.name })
                : t("backToProperties")}
            </span>
          </Link>
          <h2 className="text-2xl font-bold tracking-tight text-ink">
            {missing
              ? t("unavailableTitle")
              : property
                ? t("editTitle")
                : t("addTitle")}
          </h2>
        </div>

        {missing ? (
          <Link
            href="/landlord/properties"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "rounded-none",
            )}
          >
            {t("backToPropertiesBtn")}
          </Link>
        ) : isLoading ? (
          <p role="status" className="text-sm text-body">
            {t("loadingProperty")}
          </p>
        ) : (
          <PropertyForm key={propertyId ?? "new"} property={property} />
        )}
      </div>
    </main>
  );
}
