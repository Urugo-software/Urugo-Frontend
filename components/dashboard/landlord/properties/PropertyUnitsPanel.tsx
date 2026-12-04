"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import {
  CheckCircle2,
  Eye,
  Layers,
  PauseCircle,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import type { PropertyStatus, PropertyUnitDto, UnitListingMode } from "@/api/landlord-properties.api";
import type { LandlordServiceMode } from "@/types/landlord";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  useCreateLandlordPropertyUnit,
  useRemoveLandlordPropertyUnit,
  useUpdateLandlordPropertyUnit,
  useUpdateLandlordPropertyUnitAvailability,
} from "@/hooks/query/landlord-properties.hooks";
import { uploadPendingPropertyPhotos } from "@/services/landlord-properties.service";
import { formatRwf } from "@/utils/format";
import {
  existingPhotosToGalleryItems,
  type PropertyGalleryItem,
} from "@/utils/property-gallery";
import {
  PROPERTY_IMAGE_ERROR_KEYS,
  validatePropertyImageBatch,
} from "@/utils/property-image-validation";
import { PropertyGalleryField } from "./PropertyGalleryField";
import {
  canPublishUnit,
  getMissingUnitTerms,
  getUnitPublicationBlockers,
} from "@/utils/property-unit-publication";

interface UnitFormState {
  displayName: string;
  unitType: string;
  floor: string;
  monthlyRent: string;
  securityDeposit: string;
  initialPaymentMonths: string;
  availableFrom: string;
  bedrooms: string;
  bathrooms: string;
  description: string;
  highlights: string[];
  amenities: string[];
  photos: PropertyGalleryItem[];
  defaultOverrideFields: string[];
}

const SIMILAR_DEFAULT_FIELDS = ["unitType", "bedrooms", "bathrooms", "monthlyRent", "amenities", "description", "highlights"] as const;

const UNIT_AMENITIES = [
  "Balcony",
  "Parking",
  "WiFi",
  "Water Tank",
  "Furnished",
  "Solar Heater",
  "Air Conditioning",
];

function emptyUnitForm(defaults: UnitBuildingDefaults, isSimilar: boolean): UnitFormState {
  return {
    displayName: "",
    unitType: isSimilar ? defaults.unitType ?? "" : "",
    floor: "",
    monthlyRent: isSimilar && defaults.monthlyRent !== null ? String(defaults.monthlyRent) : "",
    securityDeposit: "0",
    initialPaymentMonths: "1",
    availableFrom: localDateInputValue(),
    bedrooms: isSimilar && defaults.bedrooms !== null ? String(defaults.bedrooms) : "",
    bathrooms: isSimilar && defaults.bathrooms !== null ? String(defaults.bathrooms) : "",
    description: isSimilar ? defaults.description ?? "" : "",
    highlights: isSimilar ? defaults.highlights : [],
    amenities: isSimilar ? defaults.amenities : [],
    photos: [],
    defaultOverrideFields: isSimilar ? [] : [...SIMILAR_DEFAULT_FIELDS],
  };
}

function localDateInputValue(): string {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
}

function unitToForm(unit: PropertyUnitDto): UnitFormState {
  return {
    displayName: unit.displayName ?? "",
    unitType: unit.unitType ?? "",
    floor: unit.floor ?? "",
    monthlyRent: unit.monthlyRent !== null && unit.monthlyRent !== undefined ? String(unit.monthlyRent) : "",
    securityDeposit: unit.securityDeposit !== null && unit.securityDeposit !== undefined ? String(unit.securityDeposit) : "0",
    initialPaymentMonths: unit.initialPaymentMonths !== null && unit.initialPaymentMonths !== undefined ? String(unit.initialPaymentMonths) : "1",
    availableFrom: unit.availableFrom ? unit.availableFrom.slice(0, 10) : "",
    bedrooms: unit.bedrooms !== null && unit.bedrooms !== undefined ? String(unit.bedrooms) : "0",
    bathrooms: unit.bathrooms !== null && unit.bathrooms !== undefined ? String(unit.bathrooms) : "0",
    description: unit.description ?? "",
    highlights: unit.highlights ?? [],
    amenities: unit.amenities ?? [],
    photos: existingPhotosToGalleryItems(unit.photos ?? []),
    defaultOverrideFields: unit.defaultOverrideFields ?? [...SIMILAR_DEFAULT_FIELDS],
  };
}

interface UnitBuildingDefaults {
  unitType: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  monthlyRent: number | null;
  amenities: string[];
  description: string | null;
  highlights: string[];
}

export function PropertyUnitsPanel({
  propertyId,
  serviceMode,
  parent,
  unitListingMode,
  parentStatus,
  parentIsActive,
  parentPhotoCount,
  units,
  isPending,
  isError,
}: {
  propertyId: string;
  serviceMode: LandlordServiceMode;
  parent: { title: string; address: string; city: string; district: string; defaults: UnitBuildingDefaults };
  unitListingMode: UnitListingMode | null;
  parentStatus: PropertyStatus;
  parentIsActive: boolean;
  parentPhotoCount: number;
  units: PropertyUnitDto[];
  isPending: boolean;
  isError: boolean;
}) {
  const createUnit = useCreateLandlordPropertyUnit();
  const updateUnit = useUpdateLandlordPropertyUnit();
  const updateAvailability = useUpdateLandlordPropertyUnitAvailability();
  const removeUnit = useRemoveLandlordPropertyUnit();
  const tGallery = useTranslations("landlord.properties.gallery");
  const tUnits = useTranslations("landlord.properties.units");

  const [editingUnit, setEditingUnit] = useState<PropertyUnitDto | null>(null);
  const [creating, setCreating] = useState(false);
  const [viewingUnit, setViewingUnit] = useState<PropertyUnitDto | null>(null);
  const [deletingUnit, setDeletingUnit] = useState<PropertyUnitDto | null>(null);
  const [form, setForm] = useState<UnitFormState>(() => emptyUnitForm(parent.defaults, unitListingMode === "SIMILAR"));
  const [galleryError, setGalleryError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showPublicPreview, setShowPublicPreview] = useState(false);

  function openCreate() {
    setEditingUnit(null);
    setForm(emptyUnitForm(parent.defaults, unitListingMode === "SIMILAR"));
    setGalleryError(null);
    setCreating(true);
  }

  function openEdit(unit: PropertyUnitDto) {
    setCreating(false);
    setEditingUnit(unit);
    setForm(unitToForm(unit));
    setGalleryError(null);
  }

  function closeForm() {
    setCreating(false);
    setEditingUnit(null);
    setGalleryError(null);
    setShowPublicPreview(false);
  }

  function setUnitField<K extends keyof UnitFormState>(field: K, value: UnitFormState[K]) {
    setForm((current) => ({
      ...current,
      [field]: value,
      ...(unitListingMode === "SIMILAR" && SIMILAR_DEFAULT_FIELDS.includes(field as (typeof SIMILAR_DEFAULT_FIELDS)[number])
        ? { defaultOverrideFields: [...new Set([...current.defaultOverrideFields, String(field)])] }
        : {}),
    }));
  }

  function setUseBuildingDefault(field: (typeof SIMILAR_DEFAULT_FIELDS)[number], useDefault: boolean) {
    setForm((current) => {
      const nextOverrides = useDefault
        ? current.defaultOverrideFields.filter((item) => item !== field)
        : [...new Set([...current.defaultOverrideFields, field])];
      if (!useDefault) return { ...current, defaultOverrideFields: nextOverrides };
      const value = parent.defaults[field];
      const formValue = field === "bedrooms" || field === "bathrooms" || field === "monthlyRent"
        ? value === null ? "" : String(value)
        : value ?? (field === "amenities" || field === "highlights" ? [] : "");
      return { ...current, [field]: formValue, defaultOverrideFields: nextOverrides };
    });
  }

  async function handleSaveUnit() {
    if (!form.displayName.trim()) {
      toast.error("Unit display name is required.");
      return;
    }
    setGalleryError(null);

    const managesUnitPhotos = unitListingMode === "DIFFERENT";
    const pendingFiles = (managesUnitPhotos ? form.photos : []).flatMap((item) =>
      item.file ? [item.file] : [],
    );
    const photoError = validatePropertyImageBatch(
      pendingFiles,
      managesUnitPhotos ? form.photos.length : 0,
    );
    if (photoError) {
      setGalleryError(tGallery(PROPERTY_IMAGE_ERROR_KEYS[photoError]));
      return;
    }
    if (managesUnitPhotos && form.photos.length === 0) {
      setGalleryError(tUnits("unitPhotoRequired"));
      return;
    }

    setIsUploading(true);
    try {
      // Upload selected photos first; unit writes send URL strings only.
      const prepared = managesUnitPhotos
        ? await uploadPendingPropertyPhotos(form.photos)
        : { items: form.photos, photos: [], mediaTokens: [] };
      if (prepared.items !== form.photos) {
        setForm((current) => ({ ...current, photos: prepared.items }));
      }

      const payload: Record<string, unknown> = {
        displayName: form.displayName.trim(),
        unitType: form.unitType.trim() || null,
        floor: form.floor.trim() || null,
        monthlyRent: form.monthlyRent.trim() ? Number(form.monthlyRent) : null,
        securityDeposit: form.securityDeposit.trim() ? Number(form.securityDeposit) : null,
        initialPaymentMonths: form.initialPaymentMonths.trim() ? Number(form.initialPaymentMonths) : null,
        availableFrom: form.availableFrom.trim() || null,
        bedrooms: form.bedrooms.trim() ? Number(form.bedrooms) : null,
        bathrooms: form.bathrooms.trim() ? Number(form.bathrooms) : null,
        description: form.description.trim() || null,
        highlights: form.highlights.map((item) => item.trim()).filter(Boolean),
        amenities: form.amenities,
        ...(managesUnitPhotos ? { photos: prepared.photos } : {}),
        ...(managesUnitPhotos && prepared.mediaTokens.length > 0
          ? { property_media: prepared.mediaTokens }
          : {}),
        ...(unitListingMode === "SIMILAR" ? { defaultOverrideFields: form.defaultOverrideFields } : {}),
      };

      if (editingUnit) {
        await updateUnit.mutateAsync({ propertyId, unitId: editingUnit.id, input: payload });
        toast.success(`"${form.displayName.trim()}" updated.`);
      } else {
        await createUnit.mutateAsync({ propertyId, input: payload });
        toast.success(`"${form.displayName.trim()}" added.`);
      }
      closeForm();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save unit.");
    } finally {
      setIsUploading(false);
    }
  }

  async function handleTogglePublish(unit: PropertyUnitDto) {
    try {
      await updateAvailability.mutateAsync({
        propertyId,
        unitId: unit.id,
        input: { isPublished: !unit.isPublished },
      });
      toast.success(unit.isPublished ? "Unit unpublished." : "Unit published.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update unit publication.");
    }
  }

  async function handleToggleActive(unit: PropertyUnitDto) {
    try {
      await updateAvailability.mutateAsync({
        propertyId,
        unitId: unit.id,
        input: { isActive: !unit.isActive },
      });
      toast.success(unit.isActive ? "Unit deactivated." : "Unit activated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update unit status.");
    }
  }

  const formOpen = creating || Boolean(editingUnit);
  const saving = isUploading || createUnit.isPending || updateUnit.isPending;

  return (
    <section className="space-y-4 border border-line bg-white p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <div>
          <h3 className="text-sm font-bold text-ink">Building Units ({units.length})</h3>
          <p className="text-xs text-body">
            Manage unit rental terms, photos, and independent publication status.
          </p>
        </div>
        <Button
          type="button"
          onClick={openCreate}
          className="cursor-pointer rounded-none text-xs"
        >
          <Plus aria-hidden="true" className="size-4" />
          <span>Add Unit</span>
        </Button>
      </div>

      {isPending ? (
        <p className="text-sm text-body" role="status">Loading units…</p>
      ) : isError ? (
        <p role="alert" className="text-sm text-rose-700">Could not load units.</p>
      ) : units.length === 0 ? (
        <p className="border border-dashed border-line bg-surface/40 p-4 text-sm text-body">
          No units added yet. Click <strong>Add Unit</strong> to create the first rentable unit in this building.
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {units.map((unit) => {
            const hasReservingLease = (unit.leases?.length ?? 0) > 0;
            const missingTerms = getMissingUnitTerms(unit);
            const publicationBlockers = unitListingMode
              ? getUnitPublicationBlockers(unit, {
                  listingMode: unitListingMode,
                  parentStatus,
                  parentIsActive,
                  parentPhotoCount,
                })
              : ["parentInactive"];
            const publicationContext = unitListingMode ? {
              listingMode: unitListingMode,
              parentStatus,
              parentIsActive,
              parentPhotoCount,
            } : null;
            const canPublish = publicationContext ? canPublishUnit(unit, publicationContext) : false;
            const nonTermBlockers = publicationBlockers.filter((reason) => reason !== "incompleteTerms");
            return (
              <li key={unit.id} className="space-y-3 py-4 first:pt-1 last:pb-1">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-ink">
                        {unit.displayName ?? "Unnamed Unit"}
                      </span>
                      <StatusBadge
                        tone={unit.isPublished ? "success" : "neutral"}
                        label={unit.isPublished ? "Published" : "Unpublished"}
                      />
                      {!unit.isActive && <StatusBadge tone="warning" label="Inactive" />}
                      {hasReservingLease && <StatusBadge tone="info" label="Reserved / Leased" />}
                    </div>
                    <p className="text-xs text-body">
                      {typeof unit.monthlyRent === "number" ? `${formatRwf(unit.monthlyRent)} / mo` : "Rent not set"}
                      {" · "}
                      {unit.bedrooms ?? "—"} bd / {unit.bathrooms ?? "—"} ba
                      {unit.floor ? ` · Floor ${unit.floor}` : ""}
                      {unit.availableFrom ? ` · Available ${unit.availableFrom.slice(0, 10)}` : ""}
                    </p>
                    {!unit.isPublished && publicationBlockers.length > 0 && (
                      <p className="text-xs text-amber-700">
                        {missingTerms.length > 0 && tUnits("completeTermsToPublish", { fields: missingTerms.map((field) => tUnits(`requiredFields.${field}`)).join(", ") })}
                        {nonTermBlockers.length > 0 && ` ${tUnits("publicationBlocked", { reasons: nonTermBlockers.map((reason) => tUnits(`publicationReasons.${reason}`)).join(" ") })}`}
                      </p>
                    )}
                    {unit.isPublished && publicationBlockers.length > 0 && (
                      <p className="text-xs text-amber-700">{tUnits("publishedButHidden", { reasons: publicationBlockers.map((reason) => tUnits(`publicationReasons.${reason}`)).join(" ") })}</p>
                    )}
                    {unit.isPublished && unit.availableFrom && unit.availableFrom.slice(0, 10) > localDateInputValue() && (
                      <p className="text-xs text-sky-700">{tUnits("scheduledVisibility", { date: unit.availableFrom.slice(0, 10) })}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {serviceMode === "managed" && (
                      <Link
                        href={`/landlord/tenancies?property=${encodeURIComponent(propertyId)}&unit=${encodeURIComponent(unit.id)}`}
                        className="inline-flex h-8 items-center gap-1.5 border border-line px-2 text-xs font-semibold text-ink hover:bg-surface"
                      >
                        <Layers aria-hidden="true" className="size-3.5" />
                        <span>{tUnits("manageLease")}</span>
                      </Link>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setViewingUnit(unit)}
                      className="cursor-pointer rounded-none text-xs"
                    >
                      <Eye aria-hidden="true" className="size-3.5" />
                      <span>Details</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openEdit(unit)}
                      className="cursor-pointer rounded-none text-xs"
                    >
                      <Pencil aria-hidden="true" className="size-3.5" />
                      <span>Edit</span>
                    </Button>
                    {unit.isActive && (unit.isPublished || canPublish) && (
                      <Button
                        type="button"
                        variant={unit.isPublished ? "outline" : "default"}
                        size="sm"
                        disabled={updateAvailability.isPending}
                        onClick={() => void handleTogglePublish(unit)}
                        className="cursor-pointer rounded-none text-xs"
                      >
                        {unit.isPublished ? (
                          <>
                            <PauseCircle aria-hidden="true" className="size-3.5" />
                            <span>Unpublish</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 aria-hidden="true" className="size-3.5" />
                            <span>Publish</span>
                          </>
                        )}
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={updateAvailability.isPending}
                      onClick={() => void handleToggleActive(unit)}
                      className="cursor-pointer rounded-none text-xs"
                    >
                      {unit.isActive ? "Deactivate" : "Activate"}
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => setDeletingUnit(unit)}
                      className="cursor-pointer rounded-none text-xs"
                    >
                      <Trash2 aria-hidden="true" className="size-3.5" />
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Create / Edit Unit Modal */}
      <ModalDialog
        open={formOpen}
        onClose={closeForm}
        maxWidthClassName="max-w-4xl"
        title={editingUnit ? `Edit ${editingUnit.displayName ?? "Unit"}` : "Add Unit"}
        description={
          editingUnit
            ? "Saving changes to published rental terms will unpublish the unit. Review the updated details, then publish it again when ready."
            : "Add a rentable unit and its rental terms to this building."
        }
        footer={
          <>
            <Button type="button" variant="outline" onClick={closeForm} className="rounded-none">
              Cancel
            </Button>
            <Button type="button" disabled={saving} onClick={() => void handleSaveUnit()} className="rounded-none">
              {saving ? "Saving…" : editingUnit ? "Save Changes" : "Create Unit"}
            </Button>
          </>
        }
      >
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="unit-name">Unit Display Name *</FieldLabel>
              <Input
                id="unit-name"
                value={form.displayName}
                onChange={(e) => setForm((f) => ({ ...f, displayName: e.target.value }))}
                placeholder="e.g., Apt 2B"
                className="rounded-none"
              />
            </Field>
            <Field className="sm:col-span-2">
              <FieldLabel>Unit highlights (up to 10)</FieldLabel>
              {unitListingMode === "SIMILAR" && <DefaultValueToggle label={tUnits("useBuildingDefault")} checked={!form.defaultOverrideFields.includes("highlights")} onChange={(checked) => setUseBuildingDefault("highlights", checked)} />}
              <div className="space-y-2">
                {form.highlights.map((highlight, index) => (
                  <div key={`${index}-${highlight}`} className="flex gap-2">
                    <Input maxLength={120} value={highlight} onChange={(event) => setUnitField("highlights", form.highlights.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} className="rounded-none" />
                    <Button type="button" variant="outline" onClick={() => setUnitField("highlights", form.highlights.filter((_, itemIndex) => itemIndex !== index))}>Remove</Button>
                  </div>
                ))}
                {form.highlights.length < 10 && <AddUnitHighlight onAdd={(value) => setUnitField("highlights", [...form.highlights, value])} />}
              </div>
            </Field>
            <Field>
              <FieldLabel htmlFor="unit-type">Unit Type</FieldLabel>
              {unitListingMode === "SIMILAR" && <DefaultValueToggle label={tUnits("useBuildingDefault")} checked={!form.defaultOverrideFields.includes("unitType")} onChange={(checked) => setUseBuildingDefault("unitType", checked)} />}
              <Input
                id="unit-type"
                value={form.unitType}
                onChange={(e) => setUnitField("unitType", e.target.value)}
                placeholder="e.g., 2BR Apartment"
                className="rounded-none"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="unit-floor">Floor</FieldLabel>
              <Input
                id="unit-floor"
                value={form.floor}
                onChange={(e) => setForm((f) => ({ ...f, floor: e.target.value }))}
                placeholder="e.g., 2"
                className="rounded-none"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="unit-rent">Monthly Rent (RWF)</FieldLabel>
              {unitListingMode === "SIMILAR" && <DefaultValueToggle label={tUnits("useBuildingDefault")} checked={!form.defaultOverrideFields.includes("monthlyRent")} onChange={(checked) => setUseBuildingDefault("monthlyRent", checked)} />}
              <Input
                id="unit-rent"
                type="number"
                min={1}
                value={form.monthlyRent}
                onChange={(e) => setUnitField("monthlyRent", e.target.value)}
                placeholder="e.g., 250000"
                className="rounded-none"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="unit-deposit">Security Deposit (RWF)</FieldLabel>
              <Input
                id="unit-deposit"
                type="number"
                min={0}
                value={form.securityDeposit}
                onChange={(e) => setForm((f) => ({ ...f, securityDeposit: e.target.value }))}
                className="rounded-none"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="unit-months">Initial Payment (months)</FieldLabel>
              <Input
                id="unit-months"
                type="number"
                min={1}
                value={form.initialPaymentMonths}
                onChange={(e) => setForm((f) => ({ ...f, initialPaymentMonths: e.target.value }))}
                className="rounded-none"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="unit-available">Available From</FieldLabel>
              <Input
                id="unit-available"
                type="date"
                value={form.availableFrom}
                onChange={(e) => setForm((f) => ({ ...f, availableFrom: e.target.value }))}
                className="rounded-none"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="unit-bedrooms">Bedrooms</FieldLabel>
              {unitListingMode === "SIMILAR" && <DefaultValueToggle label={tUnits("useBuildingDefault")} checked={!form.defaultOverrideFields.includes("bedrooms")} onChange={(checked) => setUseBuildingDefault("bedrooms", checked)} />}
              <Input
                id="unit-bedrooms"
                type="number"
                min={0}
                value={form.bedrooms}
                onChange={(e) => setUnitField("bedrooms", e.target.value)}
                className="rounded-none"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="unit-bathrooms">Bathrooms</FieldLabel>
              {unitListingMode === "SIMILAR" && <DefaultValueToggle label={tUnits("useBuildingDefault")} checked={!form.defaultOverrideFields.includes("bathrooms")} onChange={(checked) => setUseBuildingDefault("bathrooms", checked)} />}
              <Input
                id="unit-bathrooms"
                type="number"
                min={0}
                value={form.bathrooms}
                onChange={(e) => setUnitField("bathrooms", e.target.value)}
                className="rounded-none"
              />
            </Field>
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="unit-desc">Description</FieldLabel>
              {unitListingMode === "SIMILAR" && <DefaultValueToggle label={tUnits("useBuildingDefault")} checked={!form.defaultOverrideFields.includes("description")} onChange={(checked) => setUseBuildingDefault("description", checked)} />}
              <textarea
                id="unit-desc"
                rows={2}
                value={form.description}
                onChange={(e) => setUnitField("description", e.target.value)}
                className="w-full rounded-none border border-input bg-white p-2.5 text-sm"
              />
            </Field>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-medium text-ink">Unit Amenities</p>
            {unitListingMode === "SIMILAR" && <DefaultValueToggle label={tUnits("useBuildingDefault")} checked={!form.defaultOverrideFields.includes("amenities")} onChange={(checked) => setUseBuildingDefault("amenities", checked)} />}
            <div className="flex flex-wrap gap-1.5">
              {UNIT_AMENITIES.map((item) => {
                const active = form.amenities.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setUnitField("amenities", active ? form.amenities.filter((a) => a !== item) : [...form.amenities, item])
                    }
                    className={`border px-2.5 py-1 text-xs ${active ? "border-brand-blue bg-brand-tint text-brand-blue" : "border-line bg-white text-body"}`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {unitListingMode === "DIFFERENT" ? (
            <>
              <PropertyGalleryField
                images={form.photos}
                onChange={(photos) => setForm((f) => ({ ...f, photos }))}
                error={galleryError}
                onError={setGalleryError}
                disabled={isUploading}
              />
              <p className="text-xs text-body">{tUnits("unitPhotoRequired")}</p>
            </>
          ) : (
            <p className="text-xs text-body">{tUnits("sharedBuildingImagesNote")}</p>
          )}
          {unitListingMode === "DIFFERENT" && (
            <section className="space-y-2 border-t border-line pt-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-ink">{tUnits("previewHeading")}</h3>
                  <p className="mt-1 text-xs text-body">{tUnits("previewNote")}</p>
                </div>
                <Button type="button" variant="outline" onClick={() => setShowPublicPreview(true)} className="rounded-none">
                  <Eye aria-hidden="true" className="size-4" />
                  {tUnits("openFullPreview")}
                </Button>
              </div>
            </section>
          )}
        </div>
      </ModalDialog>

      <ModalDialog
        open={showPublicPreview && unitListingMode === "DIFFERENT"}
        onClose={() => setShowPublicPreview(false)}
        title={tUnits("previewHeading")}
        description={tUnits("previewOnlyNotice")}
        maxWidthClassName="max-w-7xl"
        footer={<Button type="button" variant="outline" onClick={() => setShowPublicPreview(false)} className="rounded-none">{tUnits("closePreview")}</Button>}
      >
        <article className="mx-auto max-w-6xl space-y-7">
          <div className="grid gap-2 sm:h-[420px] sm:grid-cols-[2fr_1fr] sm:grid-rows-2">
            {form.photos.slice(0, 5).map((photo, index) => (
              <div key={`${photo.id ?? photo.url}-${index}`} className={`relative min-h-44 overflow-hidden bg-surface ${index === 0 ? "sm:row-span-2" : ""}`}>
                <Image src={photo.url || "/assets/home/im1.webp"} alt={form.displayName || tUnits("previewHeading")} fill unoptimized sizes="(max-width: 640px) 100vw, 50vw" className="object-cover" />
              </div>
            ))}
            {form.photos.length === 0 && <div className="flex min-h-64 items-center justify-center bg-surface text-sm text-faint sm:row-span-2">{tUnits("previewPhotosPlaceholder")}</div>}
          </div>
          <div className="grid gap-8 md:grid-cols-[1.6fr_1fr]">
            <div className="space-y-6">
              <div>
                <p className="text-sm text-body">{[parent.address, parent.district, parent.city].filter(Boolean).join(", ")}</p>
                <h2 className="mt-2 text-2xl font-extrabold text-ink sm:text-3xl">{form.displayName.trim() || form.unitType.trim() || parent.title}</h2>
                <p className="mt-3 text-sm text-body">{form.unitType || tUnits("previewUnitType")} · {Number(form.bedrooms) || 0} {tUnits("previewBedrooms")} · {Number(form.bathrooms) || 0} {tUnits("previewBathrooms")}{form.floor ? ` · ${tUnits("previewFloor")} ${form.floor}` : ""}</p>
              </div>
              {form.description.trim() && <section className="border-t border-line pt-5"><h3 className="mb-2 font-bold text-ink">{tUnits("previewDescription")}</h3><p className="whitespace-pre-wrap text-sm leading-6 text-body">{form.description}</p></section>}
              {form.highlights.filter(Boolean).length > 0 && <section className="border-t border-line pt-5"><h3 className="mb-3 font-bold text-ink">{tUnits("previewHighlights")}</h3><ul className="grid gap-2 sm:grid-cols-2">{form.highlights.filter(Boolean).map((highlight, index) => <li key={`${index}-${highlight}`} className="border border-line px-3 py-2 text-sm text-body">{highlight}</li>)}</ul></section>}
              {form.amenities.length > 0 && <section className="border-t border-line pt-5"><h3 className="mb-3 font-bold text-ink">{tUnits("previewAmenities")}</h3><div className="flex flex-wrap gap-2">{form.amenities.map((amenity) => <span key={amenity} className="border border-line px-3 py-2 text-sm text-body">{amenity}</span>)}</div></section>}
            </div>
            <aside className="h-fit space-y-4 border border-line p-5 shadow-sm">
              <p className="text-xl font-bold text-brand">{form.monthlyRent && Number(form.monthlyRent) > 0 ? formatRwf(Number(form.monthlyRent)) : tUnits("rentPlaceholder")} <span className="text-sm font-normal text-faint">/ {tUnits("perMonth")}</span></p>
              <dl className="space-y-2 border-t border-line pt-4 text-sm text-body">
                <div className="flex justify-between gap-3"><dt>{tUnits("previewDeposit")}</dt><dd>{formatRwf(Number(form.securityDeposit) || 0)}</dd></div>
                <div className="flex justify-between gap-3"><dt>{tUnits("previewInitialPaymentMonths")}</dt><dd>{form.initialPaymentMonths}</dd></div>
                <div className="flex justify-between gap-3"><dt>{tUnits("previewAvailableFrom")}</dt><dd>{form.availableFrom || "—"}</dd></div>
              </dl>
              <div className="space-y-2 border-t border-line pt-4"><p className="font-semibold text-ink">{tUnits("previewContact")}</p><div className="w-full border border-line bg-surface px-4 py-2 text-center text-sm text-faint">{tUnits("previewInquiryAction")}</div><div className="w-full border border-line bg-surface px-4 py-2 text-center text-sm text-faint">{tUnits("previewViewingAction")}</div></div>
            </aside>
          </div>
        </article>
      </ModalDialog>

      {/* Unit Details Modal */}
      <ModalDialog
        open={Boolean(viewingUnit)}
        onClose={() => setViewingUnit(null)}
        title={viewingUnit?.displayName ?? "Unit Details"}
        description="Current rental terms, photos, and publication status."
        footer={
          <Button type="button" variant="outline" onClick={() => setViewingUnit(null)} className="rounded-none">
            Close
          </Button>
        }
      >
        {viewingUnit && (
          <div className="space-y-3 text-xs text-body">
            {viewingUnit.photos.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {viewingUnit.photos.map((url) => (
                  <div key={url} className="relative h-20 border border-line bg-surface">
                    <Image src={url} alt={viewingUnit.displayName ?? "Unit"} fill className="object-cover" />
                  </div>
                ))}
              </div>
            )}
            <div className="grid grid-cols-2 gap-2 border border-line bg-surface/40 p-3">
              <div><strong>Monthly Rent:</strong> {typeof viewingUnit.monthlyRent === "number" ? formatRwf(viewingUnit.monthlyRent) : "—"}</div>
              <div><strong>Security Deposit:</strong> {typeof viewingUnit.securityDeposit === "number" ? formatRwf(viewingUnit.securityDeposit) : "—"}</div>
              <div><strong>Initial Months:</strong> {viewingUnit.initialPaymentMonths ?? "—"}</div>
              <div><strong>Available From:</strong> {viewingUnit.availableFrom ? viewingUnit.availableFrom.slice(0, 10) : "—"}</div>
              <div><strong>Bedrooms:</strong> {viewingUnit.bedrooms ?? "—"}</div>
              <div><strong>Bathrooms:</strong> {viewingUnit.bathrooms ?? "—"}</div>
              <div><strong>Type:</strong> {viewingUnit.unitType ?? "—"}</div>
              <div><strong>Floor:</strong> {viewingUnit.floor ?? "—"}</div>
            </div>
            {viewingUnit.description && <p>{viewingUnit.description}</p>}
          </div>
        )}
      </ModalDialog>

      {/* Delete Unit Confirmation */}
      <ModalDialog
        open={Boolean(deletingUnit)}
        onClose={() => setDeletingUnit(null)}
        variant="alert"
        title="Remove unit?"
        description={`Remove "${deletingUnit?.displayName ?? "this unit"}"? Historical leases, inquiries, and viewing records are preserved. Removal is blocked if a pending, active, or grace-period lease exists.`}
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setDeletingUnit(null)} className="rounded-none">
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={removeUnit.isPending}
              onClick={() => {
                if (!deletingUnit) return;
                void (async () => {
                  try {
                    await removeUnit.mutateAsync({ propertyId, unitId: deletingUnit.id });
                    toast.success(`"${deletingUnit.displayName ?? "Unit"}" removed.`);
                    setDeletingUnit(null);
                  } catch (error) {
                    toast.error(error instanceof Error ? error.message : "Could not remove unit.");
                  }
                })();
              }}
              className="rounded-none"
            >
              Confirm Remove
            </Button>
          </>
        }
      >
        <p className="text-xs text-body">
          If you only want to hide this unit temporarily, use <strong>Unpublish</strong> or <strong>Deactivate</strong> instead.
        </p>
      </ModalDialog>
    </section>
  );
}

function DefaultValueToggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="mt-1 flex items-center gap-1.5 text-xs font-normal text-body">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
  );
}

function AddUnitHighlight({ onAdd }: { onAdd: (value: string) => void }) {
  const [value, setValue] = useState("");
  return <div className="flex gap-2"><Input maxLength={120} value={value} onChange={(event) => setValue(event.target.value)} className="rounded-none" /><Button type="button" variant="outline" disabled={!value.trim()} onClick={() => { onAdd(value.trim()); setValue(""); }}>Add highlight</Button></div>;
}
