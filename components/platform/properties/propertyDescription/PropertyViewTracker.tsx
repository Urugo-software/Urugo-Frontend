"use client";

import { useEffect, useRef } from "react";
import {
  recordPublicPropertyView,
  recordPublicUnitView,
} from "@/lib/api/property.api";

interface PropertyViewTrackerProps {
  propertyId: string;
  listingType?: "STANDALONE_PROPERTY" | "SIMILAR_BUILDING" | "UNIT";
  unitId?: string | null;
}

export function PropertyViewTracker({
  propertyId,
  listingType,
  unitId,
}: PropertyViewTrackerProps) {
  const sentKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const targetKey =
      listingType === "UNIT" && unitId
        ? `UNIT:${unitId}`
        : `PROPERTY:${propertyId}`;
    if (!propertyId || sentKeyRef.current === targetKey) return;
    sentKeyRef.current = targetKey;

    if (listingType === "UNIT" && unitId) {
      void recordPublicUnitView(unitId);
    } else {
      void recordPublicPropertyView(propertyId);
    }
  }, [listingType, propertyId, unitId]);

  return null;
}
