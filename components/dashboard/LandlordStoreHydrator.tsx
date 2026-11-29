"use client";

import { useEffect, useState } from "react";
import { useLandlordProperties } from "@/store/landlord-properties.store";
import { useLandlordWorkspace } from "@/store/landlord-workspace.store";
import { useRenterWorkspace } from "@/store/renter-workspace.store";
import { useAuthSession } from "@/hooks/query/useAuthSession";
import { toLandlordServiceMode } from "@/mappers/landlord-plan.mapper";

export function LandlordStoreHydrator() {
  const [storesHydrated, setStoresHydrated] = useState(false);
  const { data: user } = useAuthSession();
  const selectedPlan = user?.selectedLandlordPlan;

  useEffect(() => {
    let active = true;
    const markStoresHydrated = () => {
      if (active) setStoresHydrated(true);
    };
    void Promise.all([
      useLandlordProperties.persist.rehydrate(),
      useLandlordWorkspace.persist.rehydrate(),
      useRenterWorkspace.persist.rehydrate(),
    ]).then(markStoresHydrated, markStoresHydrated);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!storesHydrated) return;
    const serviceMode = toLandlordServiceMode(selectedPlan);
    if (serviceMode) useLandlordWorkspace.getState().setServiceMode(serviceMode);
  }, [selectedPlan, storesHydrated]);

  return null;
}
