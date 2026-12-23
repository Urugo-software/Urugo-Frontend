import { useRef, useState } from "react";
import { useLandlordPropertyGroups } from "@/hooks/query/landlord-properties.hooks";
import { useLandlordWorkspace } from "@/store/landlord-workspace.store";
import type { LandlordPropertyItem } from "@/types/landlord";
import { CreateGroupDialog } from "./CreateGroupDialog";
import { PropertyAmenitiesField } from "./PropertyAmenitiesField";
import { PropertyBasicFields } from "./PropertyBasicFields";
import { PropertyCostResponsibilitiesField } from "./PropertyCostResponsibilitiesField";
import { PropertyFormActions } from "./PropertyFormActions";
import { PropertyGallerySection } from "./PropertyGallerySection";
import { PropertyPreviewDialog } from "./PropertyPreviewDialog";
import { PropertyPreviewSection } from "./PropertyPreviewSection";
import { PropertyStructureField } from "./PropertyStructureField";
import { UnitInventoryFields } from "./UnitInventoryFields";
import { usePropertyForm } from "./usePropertyForm";
import { usePropertySubmit } from "./usePropertySubmit";

export function PropertyForm({ property }: { property?: LandlordPropertyItem }) {
  const serviceMode = useLandlordWorkspace((state) => state.serviceMode);
  const groupsQuery = useLandlordPropertyGroups("", serviceMode === "managed");
  const groups = groupsQuery.data?.groups ?? [];
  const [creatingGroup, setCreatingGroup] = useState(false);
  const [galleryError, setGalleryError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const pendingDraftsRef = useRef({ amenity: "", expenseName: "" });

  const {
    form,
    watchedForm,
    isMultiUnit,
    isDifferentBuilding,
    isSimilarBuilding,
    initialListingStatus,
  } = usePropertyForm(property);
  const { submit } = usePropertySubmit({
    property, form, initialListingStatus, serviceMode,
    groups, groupsLoading: groupsQuery.isLoading, groupsError: groupsQuery.isError,
    setGalleryError, setIsUploading, pendingDraftsRef,
  });

  return (
    <>
      <form
        noValidate
        onSubmit={form.handleSubmit(submit)}
        className="w-full max-w-3xl space-y-6 border border-line bg-white p-5 shadow-2xs sm:p-6"
      >
        {!property && serviceMode === "managed" && (
          <PropertyStructureField
            isMultiUnit={isMultiUnit}
            onSelect={(hasUnits) => {
              form.setValue("hasUnits", hasUnits, { shouldDirty: true });
              if (hasUnits) form.setValue("type", "APARTMENT");
              else if (form.getValues("type") === "APARTMENT") {
                form.setValue("type", "HOUSE");
              }
            }}
          />
        )}

        {isMultiUnit && (
          <UnitInventoryFields form={form} locked={Boolean(property?.unitListingMode)} />
        )}

        <PropertyBasicFields
          form={form}
          isMultiUnit={isMultiUnit}
          isDifferentBuilding={isDifferentBuilding}
          isSimilarBuilding={isSimilarBuilding}
          serviceMode={serviceMode}
          groups={groups}
          onCreateGroup={() => setCreatingGroup(true)}
        />

        <PropertyPreviewSection
          isDifferentBuilding={isDifferentBuilding}
          isSimilarBuilding={isSimilarBuilding}
          onOpen={() => setIsPreviewOpen(true)}
        />
        <PropertyPreviewDialog
          open={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
          values={watchedForm}
          isMultiUnit={isMultiUnit}
          isDifferentBuilding={isDifferentBuilding}
        />

        {!isDifferentBuilding && <PropertyAmenitiesField form={form} onDraftChange={(d) => { pendingDraftsRef.current.amenity = d; }} />}
        {!isDifferentBuilding && <PropertyCostResponsibilitiesField form={form} onDraftChange={(d) => { pendingDraftsRef.current.expenseName = d; }} />}

        <PropertyGallerySection
          form={form}
          isSimilarBuilding={isSimilarBuilding}
          isDifferentBuilding={isDifferentBuilding}
          galleryError={galleryError}
          isUploading={isUploading}
          onGalleryError={setGalleryError}
        />

        <PropertyFormActions
          property={property}
          isSubmitting={form.formState.isSubmitting}
          isUploading={isUploading}
        />
      </form>

      {creatingGroup && (
        <CreateGroupDialog form={form} onClose={() => setCreatingGroup(false)} />
      )}
    </>
  );
}
