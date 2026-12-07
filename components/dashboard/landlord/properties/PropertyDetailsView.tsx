"use client";

import { DeletePropertyDialog } from "./property-details-view/DeletePropertyDialog";
import { PropertyDetailsHeader } from "./property-details-view/PropertyDetailsHeader";
import {
  PropertyDetailsError,
  PropertyDetailsLoading,
  PropertyDetailsNotFound,
} from "./property-details-view/PropertyDetailsStates";
import { PropertyGalleryPanel } from "./property-details-view/PropertyGalleryPanel";
import { PropertyHighlightsSection } from "./property-details-view/PropertyHighlightsSection";
import { PropertyInfoPanel } from "./property-details-view/PropertyInfoPanel";
import { PropertyInventorySection } from "./property-details-view/PropertyInventorySection";
import { PropertyLeadLinks } from "./property-details-view/PropertyLeadLinks";
import { PropertyLifecyclePanel } from "./property-details-view/PropertyLifecyclePanel";
import { usePropertyDetails } from "./property-details-view/usePropertyDetails";

export function PropertyDetailsView({ propertyId }: { propertyId: string }) {
  const details = usePropertyDetails(propertyId);

  if (details.propertyQuery.isLoading) return <PropertyDetailsLoading />;
  if (details.propertyQuery.isError) {
    return (
      <PropertyDetailsError
        onRetry={() => void details.propertyQuery.refetch()}
      />
    );
  }

  const { property } = details;
  if (!property) return <PropertyDetailsNotFound />;

  const units = details.unitsQuery.data ?? [];

  return (
    <main className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 md:p-10">
      <PropertyDetailsHeader
        property={property}
        group={details.group}
        serviceMode={details.serviceMode}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <div className="overflow-hidden border border-line bg-white shadow-2xs">
            <PropertyGalleryPanel
              propertyName={property.name}
              gallery={details.gallery}
              activeCover={details.activeCover}
              onSelect={details.setSelectedImage}
            />
            <PropertyInfoPanel
              property={property}
              listingStatus={details.listingStatus}
              listingStatusLabel={details.listingStatusLabel}
              rent={details.rent}
            />
          </div>
        </div>

        <aside className="space-y-5">
          <PropertyLifecyclePanel
            property={property}
            listingStatus={details.listingStatus}
            isPending={details.isLifecyclePending}
            onSetStatus={details.setStatus}
            onDelete={() => details.setConfirmDelete(true)}
          />
          <PropertyLeadLinks />
        </aside>
      </div>

      {property.hasUnits && (
        <PropertyInventorySection
          property={property}
          serviceMode={details.serviceMode}
          units={units}
          unitsLoading={details.unitsQuery.isLoading}
          unitsError={details.unitsQuery.isError}
        />
      )}

      {property.highlights && property.highlights.length > 0 && (
        <PropertyHighlightsSection highlights={property.highlights} />
      )}

      <DeletePropertyDialog
        open={details.confirmDelete}
        property={property}
        isPending={details.isLifecyclePending}
        isDeleting={details.removePropertyMutation.isPending}
        onClose={() => details.setConfirmDelete(false)}
        onConfirm={() => void details.handleConfirmDelete()}
      />
    </main>
  );
}
