"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * Single source of truth for the selected renter lease: the `?leaseId=` URL param.
 * Unknown or unavailable ids safely fall back to the first lease.
 */
export function useRenterLeaseParam(leases: ReadonlyArray<{ id: string }>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requestedLeaseId = searchParams.get("leaseId");

  const activeLeaseId =
    requestedLeaseId && leases.some((l) => l.id === requestedLeaseId)
      ? requestedLeaseId
      : (leases[0]?.id ?? null);

  const setLeaseId = useCallback(
    (leaseId: string) => {
      const next = new URLSearchParams(searchParams.toString());
      next.set("leaseId", leaseId);
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  return { activeLeaseId, setLeaseId };
}
