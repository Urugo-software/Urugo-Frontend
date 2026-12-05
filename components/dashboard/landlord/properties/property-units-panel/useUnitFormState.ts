import { useState } from "react";
import type { PropertyUnitDto, UnitListingMode } from "@/api/landlord-properties.api";
import {
  SIMILAR_DEFAULT_FIELDS,
  type SimilarDefaultField,
  type UnitBuildingDefaults,
  type UnitFormState,
} from "./types";
import { emptyUnitForm, unitToForm } from "./unit-form-model";

export function useUnitFormState(
  defaults: UnitBuildingDefaults,
  unitListingMode: UnitListingMode | null,
) {
  const [editingUnit, setEditingUnit] = useState<PropertyUnitDto | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<UnitFormState>(() =>
    emptyUnitForm(defaults, unitListingMode === "SIMILAR"),
  );
  const [galleryError, setGalleryError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showPublicPreview, setShowPublicPreview] = useState(false);

  function openCreate() {
    setEditingUnit(null);
    setForm(emptyUnitForm(defaults, unitListingMode === "SIMILAR"));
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

  function setUnitField<K extends keyof UnitFormState>(
    field: K,
    value: UnitFormState[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
      ...(unitListingMode === "SIMILAR" &&
      SIMILAR_DEFAULT_FIELDS.includes(
        field as (typeof SIMILAR_DEFAULT_FIELDS)[number],
      )
        ? {
            defaultOverrideFields: [
              ...new Set([...current.defaultOverrideFields, String(field)]),
            ],
          }
        : {}),
    }));
  }

  function setUseBuildingDefault(
    field: SimilarDefaultField,
    useDefault: boolean,
  ) {
    setForm((current) => {
      const nextOverrides = useDefault
        ? current.defaultOverrideFields.filter((item) => item !== field)
        : [...new Set([...current.defaultOverrideFields, field])];
      if (!useDefault) {
        return { ...current, defaultOverrideFields: nextOverrides };
      }
      const value = defaults[field];
      const formValue =
        field === "bedrooms" || field === "bathrooms" || field === "monthlyRent"
          ? value === null
            ? ""
            : String(value)
          : value ?? (field === "amenities" || field === "highlights" ? [] : "");
      return { ...current, [field]: formValue, defaultOverrideFields: nextOverrides };
    });
  }

  return {
    editingUnit,
    creating,
    form,
    setForm,
    galleryError,
    setGalleryError,
    isUploading,
    setIsUploading,
    showPublicPreview,
    setShowPublicPreview,
    openCreate,
    openEdit,
    closeForm,
    setUnitField,
    setUseBuildingDefault,
  };
}
