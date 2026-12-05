"use client";

import { useTranslations } from "next-intl";

import { useAdminWorkspace } from "@/store/admin-workspace.store";
import { useLandlordWorkspace } from "@/store/landlord-workspace.store";
import { useRenterWorkspace } from "@/store/renter-workspace.store";
import { getInitials } from "@/utils/renter-helpers";

export interface DashboardPersona {
  initials: string;
  name: string;
  subtitle: string;
}

export function useDashboardPersona(pathname: string): DashboardPersona {
  const tWorkspace = useTranslations("common.workspace");
  const isAdmin = pathname.startsWith("/admin");
  const isLandlord = pathname.startsWith("/landlord");
  const isRenter = pathname.startsWith("/renter");
  const serviceMode = useLandlordWorkspace((s) => s.serviceMode);
  const landlordProfile = useLandlordWorkspace((s) => s.profile);
  const renterProfile = useRenterWorkspace((s) => s.profile);
  const currentAdminName = useAdminWorkspace((s) => s.currentAdminName);

  if (isAdmin) {
    return {
      initials: getInitials(currentAdminName),
      name: currentAdminName,
      subtitle: tWorkspace("adminSubtitle"),
    };
  }

  if (isLandlord) {
    return {
      initials: getInitials(landlordProfile.fullName),
      name: landlordProfile.fullName,
      subtitle:
        serviceMode === "listing_only"
          ? tWorkspace("listingOnlyLandlord")
          : tWorkspace("managedLandlord"),
    };
  }

  if (isRenter) {
    return {
      initials: getInitials(renterProfile.name),
      name: renterProfile.name,
      subtitle: tWorkspace("renterUnitSubtitle", {
        unit: renterProfile.unitNumber,
        property: renterProfile.propertyName,
      }),
    };
  }

  return {
    initials: "YK",
    name: "Yves Kamanzi",
    subtitle: tWorkspace("visitorSubtitle"),
  };
}
