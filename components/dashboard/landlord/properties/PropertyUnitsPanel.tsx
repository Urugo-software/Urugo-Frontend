"use client";

import Image from "next/image";
import { useState } from "react";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import {
  CheckCircle2,
  Eye,
  PauseCircle,
  Pencil,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import type { PropertyUnitDto } from "@/api/landlord-properties.api";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import PropertyListingCard from "@/components/platform/properties/PropertyListingCard";
import {
  useCreateLandlordPropertyUnit,
  useRemoveLandlordPropertyUnit,
  useSubmitLandlordPropertyUnitReview,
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
}

const UNIT_AMENITIES = [
  "Balcony",
  "Parking",
  "WiFi",
  "Water Tank",
  "Furnished",
  "Solar Heater",
  "Air Conditioning",
];

function emptyUnitForm(): UnitFormState {
  return {
    displayName: "",
    unitType: "",
    floor: "",
    monthlyRent: "",
    securityDeposit: "0",
    initialPaymentMonths: "1",
    availableFrom: "",
    bedrooms: "1",
    bathrooms: "1",
    description: "",
    highlights: [],
    amenities: [],
    photos: [],
  };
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
  };
}

function hasCompleteUnitTerms(unit: PropertyUnitDto): boolean {
  return Boolean(
    unit.displayName?.trim() &&
      typeof unit.monthlyRent === "number" &&
      unit.monthlyRent > 0 &&
      typeof unit.securityDeposit === "number" &&
      unit.securityDeposit >= 0 &&
      typeof unit.initialPaymentMonths === "number" &&
      unit.initialPaymentMonths >= 1 &&
      unit.availableFrom &&
      typeof unit.bedrooms === "number" &&
      unit.bedrooms >= 0 &&
      typeof unit.bathrooms === "number" &&
      unit.bathrooms >= 0,
  );
}

function getReviewState(unit: PropertyUnitDto): {
  label: string;
  tone: StatusTone;
  rejectionReason?: string | null;
  canSubmit: boolean;
  isCurrentApproved: boolean;
} {
  const currentReviews = (unit.termsReviews ?? []).filter(
    (r) => r.termsRevision === unit.termsRevision,
  );
  const latest = currentReviews[0];
  const isCurrentApproved =
    unit.approvedTermsRevision === unit.termsRevision &&
    unit.approvedTermsReviewAttempt !== null &&
    unit.approvedTermsReviewAttempt !== undefined;

  if (isCurrentApproved) {
    return {
      label: `Approved (Rev ${unit.termsRevision})`,
      tone: "success",
      canSubmit: false,
      isCurrentApproved: true,
    };
  }
  if (latest?.decision === "PENDING") {
    return {
      label: `Pending Review (Rev ${unit.termsRevision})`,
      tone: "warning",
      canSubmit: false,
      isCurrentApproved: false,
    };
  }
  if (latest?.decision === "REJECTED") {
    return {
      label: `Rejected (Rev ${unit.termsRevision})`,
      tone: "danger",
      rejectionReason: latest.decisionReason,
      canSubmit: unit.isActive && hasCompleteUnitTerms(unit),
      isCurrentApproved: false,
    };
  }
  return {
    label: `Draft (Rev ${unit.termsRevision})`,
    tone: "neutral",
    canSubmit: unit.isActive && hasCompleteUnitTerms(unit),
    isCurrentApproved: false,
  };
}

export function PropertyUnitsPanel({
  propertyId,
  parent,
  unitListingMode,
  units,
  isPending,
  isError,
}: {
  propertyId: string;
  parent: { title: string; address: string; city: string; district: string };
  unitListingMode: "SIMILAR" | "DIFFERENT" | null;
  units: PropertyUnitDto[];
  isPending: boolean;
  isError: boolean;
}) {
  const createUnit = useCreateLandlordPropertyUnit();
  const updateUnit = useUpdateLandlordPropertyUnit();
  const updateAvailability = useUpdateLandlordPropertyUnitAvailability();
  const removeUnit = useRemoveLandlordPropertyUnit();
  const submitReview = useSubmitLandlordPropertyUnitReview();
  const tGallery = useTranslations("landlord.properties.gallery");
  const tUnits = useTranslations("landlord.properties.units");

  const [editingUnit, setEditingUnit] = useState<PropertyUnitDto | null>(null);
  const [creating, setCreating] = useState(false);
  const [viewingUnit, setViewingUnit] = useState<PropertyUnitDto | null>(null);
  const [deletingUnit, setDeletingUnit] = useState<PropertyUnitDto | null>(null);
  const [form, setForm] = useState<UnitFormState>(emptyUnitForm());
  const [galleryError, setGalleryError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  function openCreate() {
    setEditingUnit(null);
    setForm(emptyUnitForm());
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
  }

  async function handleSaveUnit() {
    if (!form.displayName.trim()) {
      toast.error("Unit display name is required.");
      return;
    }
    setGalleryError(null);

    const pendingFiles = form.photos.flatMap((item) =>
      item.file ? [item.file] : [],
    );
    const photoError = validatePropertyImageBatch(
      pendingFiles,
      form.photos.length,
    );
    if (photoError) {
      setGalleryError(tGallery(PROPERTY_IMAGE_ERROR_KEYS[photoError]));
      return;
    }

    setIsUploading(true);
    try {
      // Upload selected photos first; unit writes send URL strings only.
      const prepared = await uploadPendingPropertyPhotos(form.photos);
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
        photos: prepared.photos,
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

  async function handleSubmitReview(unit: PropertyUnitDto) {
    try {
      await submitReview.mutateAsync({ propertyId, unitId: unit.id });
      toast.success(`"${unit.displayName ?? "Unit"}" submitted for review.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not submit unit for review.");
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
            Manage unit rental terms, photos, review submissions, and publication status.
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
            const review = getReviewState(unit);
            const hasReservingLease = (unit.leases?.length ?? 0) > 0;
            const complete = hasCompleteUnitTerms(unit);
            return (
              <li key={unit.id} className="space-y-3 py-4 first:pt-1 last:pb-1">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-ink">
                        {unit.displayName ?? "Unnamed Unit"}
                      </span>
                      <StatusBadge tone={review.tone} label={review.label} />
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
                    {!complete && (
                      <p className="text-xs text-amber-700">
                        Complete rent, deposit, initial payment months, availability date, bedrooms, and bathrooms to submit for review.
                      </p>
                    )}
                    {review.rejectionReason && (
                      <p className="border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs text-rose-800">
                        <strong>Rejection reason:</strong> {review.rejectionReason}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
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
                    {review.canSubmit && (
                      <Button
                        type="button"
                        size="sm"
                        disabled={submitReview.isPending}
                        onClick={() => void handleSubmitReview(unit)}
                        className="cursor-pointer rounded-none text-xs"
                      >
                        <Send aria-hidden="true" className="size-3.5" />
                        <span>Submit for Review</span>
                      </Button>
                    )}
                    {review.isCurrentApproved && unit.isActive && (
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
        title={editingUnit ? `Edit ${editingUnit.displayName ?? "Unit"}` : "Add Unit"}
        description={
          editingUnit
            ? "Updating rental terms increments the terms revision and requires a new review before publishing."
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
        <div className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
              <div className="space-y-2">
                {form.highlights.map((highlight, index) => (
                  <div key={`${index}-${highlight}`} className="flex gap-2">
                    <Input maxLength={120} value={highlight} onChange={(event) => setForm((current) => ({ ...current, highlights: current.highlights.map((item, itemIndex) => itemIndex === index ? event.target.value : item) }))} className="rounded-none" />
                    <Button type="button" variant="outline" onClick={() => setForm((current) => ({ ...current, highlights: current.highlights.filter((_, itemIndex) => itemIndex !== index) }))}>Remove</Button>
                  </div>
                ))}
                {form.highlights.length < 10 && <AddUnitHighlight onAdd={(value) => setForm((current) => ({ ...current, highlights: [...current.highlights, value] }))} />}
              </div>
            </Field>
            <Field>
              <FieldLabel htmlFor="unit-type">Unit Type</FieldLabel>
              <Input
                id="unit-type"
                value={form.unitType}
                onChange={(e) => setForm((f) => ({ ...f, unitType: e.target.value }))}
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
              <Input
                id="unit-rent"
                type="number"
                min={1}
                value={form.monthlyRent}
                onChange={(e) => setForm((f) => ({ ...f, monthlyRent: e.target.value }))}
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
              <Input
                id="unit-bedrooms"
                type="number"
                min={0}
                value={form.bedrooms}
                onChange={(e) => setForm((f) => ({ ...f, bedrooms: e.target.value }))}
                className="rounded-none"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="unit-bathrooms">Bathrooms</FieldLabel>
              <Input
                id="unit-bathrooms"
                type="number"
                min={0}
                value={form.bathrooms}
                onChange={(e) => setForm((f) => ({ ...f, bathrooms: e.target.value }))}
                className="rounded-none"
              />
            </Field>
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="unit-desc">Description</FieldLabel>
              <textarea
                id="unit-desc"
                rows={2}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className="w-full rounded-none border border-input bg-white p-2.5 text-sm"
              />
            </Field>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-medium text-ink">Unit Amenities</p>
            <div className="flex flex-wrap gap-1.5">
              {UNIT_AMENITIES.map((item) => {
                const active = form.amenities.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        amenities: active ? f.amenities.filter((a) => a !== item) : [...f.amenities, item],
                      }))
                    }
                    className={`border px-2.5 py-1 text-xs ${active ? "border-brand-blue bg-brand-tint text-brand-blue" : "border-line bg-white text-body"}`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <PropertyGalleryField
            images={form.photos}
            onChange={(photos) => setForm((f) => ({ ...f, photos }))}
            error={galleryError}
            onError={setGalleryError}
            disabled={isUploading}
          />
          {unitListingMode === "DIFFERENT" && (
            <section className="space-y-2 border-t border-line pt-4">
              <h3 className="text-sm font-semibold text-ink">{tUnits("previewHeading")}</h3>
              <PropertyListingCard
                id="unit-preview"
                image={form.photos[0]?.url || "/assets/home/im1.webp"}
                headline={form.displayName.trim() || form.unitType.trim() || parent.title}
                ownerName={parent.title}
                price={form.monthlyRent && Number(form.monthlyRent) > 0 ? formatRwf(Number(form.monthlyRent)) : tUnits("rentPlaceholder")}
                currency="RWF"
                period={tUnits("perMonth")}
                location={[parent.address, parent.district, parent.city].filter(Boolean).join(", ")}
                beds={Number(form.bedrooms) || 0}
                baths={Number(form.bathrooms) || 0}
                parking={form.amenities.includes("Parking")}
                isVerified={false}
                availabilityStatus="Available"
              />
              <p className="text-xs text-body">{tUnits("previewNote")}</p>
            </section>
          )}
        </div>
      </ModalDialog>

      {/* Unit Details Modal */}
      <ModalDialog
        open={Boolean(viewingUnit)}
        onClose={() => setViewingUnit(null)}
        title={viewingUnit?.displayName ?? "Unit Details"}
        description={`Revision ${viewingUnit?.termsRevision ?? 1}`}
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
            {(viewingUnit.termsReviews?.length ?? 0) > 0 && (
              <div className="space-y-1.5">
                <p className="font-semibold text-ink">Recent Review History</p>
                <ul className="divide-y divide-line border border-line">
                  {viewingUnit.termsReviews!.map((r) => (
                    <li key={r.id} className="flex flex-col gap-0.5 p-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-ink">Rev {r.termsRevision} · Attempt {r.attempt}</span>
                        <span>{r.decision}</span>
                      </div>
                      {r.decisionReason && <span className="text-rose-700">Reason: {r.decisionReason}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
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

function AddUnitHighlight({ onAdd }: { onAdd: (value: string) => void }) {
  const [value, setValue] = useState("");
  return <div className="flex gap-2"><Input maxLength={120} value={value} onChange={(event) => setValue(event.target.value)} className="rounded-none" /><Button type="button" variant="outline" disabled={!value.trim()} onClick={() => { onAdd(value.trim()); setValue(""); }}>Add highlight</Button></div>;
}
