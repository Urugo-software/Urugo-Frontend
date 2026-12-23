"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";
import {
  cancelRegistrationRequest,
  listPendingLandlordRenterInvitationsRequest,
} from "@/lib/api/registration.api";
import { landlordRenterKeys } from "@/services/landlord-renters.service";
import { PendingRegistrationRow } from "./PendingRegistrationRow";

export function PendingRegistrationBanner() {
  const pathname = usePathname();
  const t = useTranslations("landlord.renters.pendingBanner");
  const queryClient = useQueryClient();
  const isLandlordRoute = pathname.startsWith("/landlord");
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const pendingQuery = useQuery({
    queryKey: ["landlord-pending-invitations"],
    queryFn: async () => (await listPendingLandlordRenterInvitationsRequest()).data.data.invitations,
    enabled: isLandlordRoute,
    staleTime: 15_000,
    refetchOnWindowFocus: true,
  });

  if (!isLandlordRoute) return null;
  const items = pendingQuery.data ?? [];
  if (items.length === 0) return null;

  const extraCount = items.length - 1;
  const visibleItems = expanded ? items : [items[0]];

  const handleConfirmCancel = async (requestId: string) => {
    if (isCancelling) return;
    setIsCancelling(true);
    try {
      await cancelRegistrationRequest(requestId);
      setConfirmCancelId(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["landlord-pending-invitations"] }),
        queryClient.invalidateQueries({ queryKey: landlordRenterKeys.all }),
      ]);
      toast.success(t("cancelledToast"));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("cancelFailed"));
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div role="status" className="w-full space-y-2 border-b border-amber-300 bg-amber-50 px-4 py-2.5 text-amber-950 sm:px-8 print:hidden">
      {visibleItems.map((item, idx) => (
        <PendingRegistrationRow
          key={item.requestId}
          item={item}
          isConfirmingCancel={confirmCancelId === item.requestId}
          isCancelling={isCancelling && confirmCancelId === item.requestId}
          onRequestCancel={() => setConfirmCancelId(item.requestId)}
          onKeep={() => setConfirmCancelId(null)}
          onConfirmCancel={() => void handleConfirmCancel(item.requestId)}
          extraToggle={
            idx === 0 && extraCount > 0 ? (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="shrink-0 cursor-pointer border border-amber-400 bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900 hover:bg-amber-200"
              >
                {expanded ? t("hideExtra") : t("moreCount", { count: extraCount })}
              </button>
            ) : undefined
          }
        />
      ))}
    </div>
  );
}
